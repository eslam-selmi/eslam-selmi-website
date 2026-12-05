import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CASES, ORDER, SRC, TOKENS } from "./Market";
import type { CaseRes, Q, Src } from "./Market";
import "./market-world.css";
import { sfx, isMuted, setMuted } from "./sfx";
import envUrl from "@/assets/learn/mw/env.hdr?url";
import flD from "@/assets/learn/mw/floor_Diffuse.jpg";
import flN from "@/assets/learn/mw/floor_nor_gl.jpg";
import flR from "@/assets/learn/mw/floor_Rough.jpg";

/** سوق المعلومات as a rendered 3D hall. Walk to stalls, stand on a question pad
 *  to buy evidence, carry it to a verdict pad, then watch the case file open.
 *  Scoring and learning goal are the repo's; combo is feedback only. */

const FONT_D = '700 56px "Thmanyah Serif Display", serif';
const FONT_B = '600 44px "IBM Plex Sans Arabic", "Plex", sans-serif';
const SHORT: Record<Src, string> = {
  perf: "المهارة",
  logs: "السجلات",
  tools: "الأدوات",
  incent: "الحوافز",
  proc: "الإجراءات",
};
const KIND_COL = { key: 0x2dd4c8, hint: 0xf1c24f, noise: 0xff7a7a } as const;
const TIME0 = 150;
const HOLD_BUY = 0.65;
const HOLD_PAD = 1.1;

type Doc = { id: string; src: Src; q: Q };
type Pad = {
  kind: "q" | "v";
  pos: THREE.Vector3;
  r: number;
  ring: THREE.Mesh;
  src: Src;
  qi: number;
  q?: Q;
  sign?: THREE.Mesh;
  term?: THREE.Group;
  used: boolean;
  slab?: THREE.Mesh;
  padMesh?: THREE.Mesh;
  mat?: THREE.MeshStandardMaterial;
};

const M2 = (color: number, rough = 0.6, met = 0.05) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: met });
function themeLight() {
  try {
    return localStorage.getItem("c5-landing-theme") === "light";
  } catch {
    return false;
  }
}
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function textTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.direction = "rtl";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function signTex(title: string, sub: string, accent = "#2dd4c8", pips = 0, dim = false) {
  return textTex(1024, 512, (ctx) => {
    ctx.fillStyle = dim ? "#0b1530" : "#0d1c3a";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = dim ? "#25365e" : accent;
    ctx.fillRect(0, 0, 1024, 14);
    ctx.fillStyle = dim ? "#6b7896" : "#edf1f8";
    ctx.font = FONT_B;
    ctx.font = '600 50px "IBM Plex Sans Arabic","Plex",sans-serif';
    const ls = wrap(ctx, title, 880);
    const y0 = 200 - (ls.length - 1) * 34;
    ls.forEach((l, i) => ctx.fillText(l, 512, y0 + i * 68));
    if (sub) {
      ctx.fillStyle = "#94a1ba";
      ctx.font = '500 34px "IBM Plex Sans Arabic","Plex",sans-serif';
      ctx.fillText(sub, 512, 440);
    }
    for (let i = 0; i < pips; i++) {
      ctx.fillStyle = dim ? "#25365e" : accent;
      ctx.beginPath();
      ctx.arc(512 + (i - (pips - 1) / 2) * 50, 470, 15, 0, 7);
      ctx.fill();
    }
  });
}
function bigTex(t1: string, t2: string, color = "#edf1f8") {
  return textTex(1024, 512, (ctx) => {
    ctx.fillStyle = "#0c1a36";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = "#2dd4c8";
    ctx.fillRect(0, 498, 1024, 14);
    ctx.fillStyle = color;
    ctx.font = FONT_D;
    let fs = 150;
    do {
      ctx.font = `700 ${fs}px "Thmanyah Serif Display",serif`;
      fs -= 6;
    } while (ctx.measureText(t1).width > 900 && fs > 60);
    ctx.fillText(t1, 512, 190);
    ctx.fillStyle = "#c3cde3";
    ctx.font = '500 56px "IBM Plex Sans Arabic","Plex",sans-serif';
    ctx.fillText(t2, 512, 350);
  });
}
function slabTex(label: string, hint: string, state: "idle" | "locked" | "right" | "wrong") {
  const bg =
    state === "right"
      ? "#0e5d57"
      : state === "wrong"
        ? "#5a1f26"
        : state === "locked"
          ? "#0d1a36"
          : "#0f2347";
  const fg = state === "locked" ? "#8f9dc0" : "#edf1f8";
  return textTex(768, 640, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 640);
    ctx.fillStyle =
      state === "right"
        ? "#2dd4c8"
        : state === "wrong"
          ? "#ff7a7a"
          : state === "locked"
            ? "#25365e"
            : "#2dd4c8";
    ctx.fillRect(0, 0, 768, 16);
    ctx.fillStyle = fg;
    ctx.font = '700 66px "Thmanyah Serif Display",serif';
    const ls = wrap(ctx, label, 660);
    const y0 = 250 - (ls.length - 1) * 42;
    ls.forEach((l, i) => ctx.fillText(l, 384, y0 + i * 84));
    ctx.fillStyle = state === "locked" ? "#6b7aa0" : "#aab6d0";
    ctx.font = '500 36px "IBM Plex Sans Arabic","Plex",sans-serif';
    const hs = wrap(ctx, hint, 660);
    hs.slice(0, 3).forEach((l, i) => ctx.fillText(l, 384, 470 + i * 48));
  });
}


/** natural relaxed arms from the Rocketbox T pose: aim each bone along a world direction */
function relaxArms(root: THREE.Object3D) {
  const aim = (bone: THREE.Object3D | undefined, child: THREE.Object3D | undefined, dir: THREE.Vector3) => {
    if (!bone || !child || !bone.parent) return;
    root.updateMatrixWorld(true);
    const a = bone.getWorldPosition(new THREE.Vector3());
    const cur = child.getWorldPosition(new THREE.Vector3()).sub(a).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize());
    const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));
  };
  const g = (n: string) => root.getObjectByName(n);
  for (const [sd, k] of [["L", 1], ["R", -1]] as const) {
    aim(g(`Bip01_${sd}_UpperArm`), g(`Bip01_${sd}_Forearm`), new THREE.Vector3(k * 0.1, -1, 0.04));
    aim(g(`Bip01_${sd}_Forearm`), g(`Bip01_${sd}_Hand`), new THREE.Vector3(k * 0.06, -1, 0.3));
    aim(g(`Bip01_${sd}_Hand`), g(`Bip01_${sd}_Finger2`), new THREE.Vector3(k * 0.03, -1, 0.22));
    for (const f of ["1", "2", "3", "4"])
      for (const j of ["", "1", "2"]) {
        const b = g(`Bip01_${sd}_Finger${f}${j}`);
        if (b) b.rotateZ(j === "" ? 0.18 : 0.35);
      }
  }
  root.updateMatrixWorld(true);
}
export default function MarketWorld({
  ci,
  who = "suit",
  onDone,
  lastCase,
}: {
  ci: number;
  who?: "suit" | "gulf";
  onDone: (r: CaseRes) => void;
  lastCase: boolean;
}) {
  const c = CASES[ci];
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);
  const [tokens, setTokens] = useState(TOKENS);
  const [time, setTime] = useState(TIME0);
  const [combo, setCombo] = useState(0);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [toast, setToast] = useState<Doc | null>(null);
  const [mutedUi, setMutedUi] = useState(isMuted());
  const [msg, setMsg] = useState("");
  const [phase, setPhase] = useState<"load" | "play" | "rec" | "reveal">("load");
  const [bag, setBag] = useState(false);
  const [result, setResult] = useState<CaseRes | null>(null);
  const [shown, setShown] = useState(0);
  const [step, setStep] = useState(0);
  const api = useRef<{ done: () => void } | null>(null);
  const touch = useMemo(
    () => typeof window !== "undefined" && window.matchMedia?.("(pointer:coarse)").matches,
    [],
  );
  const joy = useRef({ x: 0, y: 0, on: false });
  const [stick, setStick] = useState({ x: 0, y: 0, on: false });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dead = false;
    let raf = 0;
    const cleanups: (() => void)[] = [];
    (async () => {
      try {
        await Promise.all([
          document.fonts.load(FONT_D),
          document.fonts.load('600 44px "IBM Plex Sans Arabic"'),
          document.fonts.load('500 34px "IBM Plex Sans Arabic"'),
        ]);
      } catch {
        /* ignore */
      }
      if (dead) return;
      const small = window.innerWidth < 760;
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = themeLight() ? 1.25 : 0.95;
      el.appendChild(renderer.domElement);
      renderer.domElement.className = "mw-cv";
      const scene = new THREE.Scene();
      const LT = themeLight();
      scene.background = new THREE.Color(LT ? 0xdde6f4 : 0x0b1a38);
      scene.fog = new THREE.Fog(LT ? 0xdde6f4 : 0x0b1a38, 26, 60);
      const cam = new THREE.PerspectiveCamera(small ? 55 : 46, 1, 0.1, 80);
      let composer: EffectComposer | null = null;
      let post: { bk: BokehPass; grade: ShaderPass } | null = null;
      const fit = () => {
        const w = el.clientWidth,
          h = el.clientHeight;
        renderer.setSize(w, h, false);
        composer?.setSize(w, h);
        cam.aspect = w / h;
        cam.fov = w / h < 0.8 ? 62 : 46;
        cam.updateProjectionMatrix();
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      cleanups.push(() => ro.disconnect());

      // image based lighting for PBR materials
      {
        const pm = new THREE.PMREMGenerator(renderer);
        const envRT = pm.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.28;
        cleanups.push(() => {
          envRT.dispose();
          pm.dispose();
        });
      }
      // Poly Haven CC0 HDRI ("Ballroom", Sergej Majboroda) replaces the fallback when loaded
      let disposed = false;
      cleanups.push(() => {
        disposed = true;
      });
      new RGBELoader().load(envUrl, (hdr) => {
        if (disposed) return;
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        const pm2 = new THREE.PMREMGenerator(renderer);
        const rt = pm2.fromEquirectangular(hdr);
        scene.environment = rt.texture;
        scene.environmentIntensity = 0.45;
        hdr.dispose();
        pm2.dispose();
      });
      // lights
      scene.add(
        new THREE.HemisphereLight(
          themeLight() ? 0xf0f4fb : 0x8aa4d8,
          themeLight() ? 0x9aa8c4 : 0x16244a,
          themeLight() ? 1.2 : 0.75,
        ),
      );
      const sun = new THREE.DirectionalLight(0xfff1dc, 1.5);
      sun.position.set(-6, 14, 8);
      sun.castShadow = true;
      sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
      const sc = sun.shadow.camera;
      sc.left = -20;
      sc.right = 20;
      sc.top = 18;
      sc.bottom = -18;
      sc.near = 1;
      sc.far = 40;
      sun.shadow.bias = -0.0004;
      scene.add(sun);

      // floor
      const tl = new THREE.TextureLoader();
      const fT = (u: string, srgb: boolean) => {
        const t = tl.load(u);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(10, 8);
        t.anisotropy = 8;
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        return t;
      };
      const floorMat = new THREE.MeshStandardMaterial({
        map: fT(flD, true),
        roughnessMap: small ? null : fT(flR, false),
        normalMap: small ? null : fT(flN, false),
        color: themeLight() ? 0xdfe8f8 : 0x6f8fcf,
        roughness: 0.9,
        metalness: 0.0,
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);
      const codePlants: THREE.Group[] = [];
      // set dressing: back wall with panels, ceiling beams with shadowed spots, plants, rugs
      {
        const wallM = M2(0x142a52, 0.8, 0.05);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(46, 9, 0.4), wallM);
        wall.position.set(0, 4.5, -17.5);
        wall.receiveShadow = true;
        scene.add(wall);
        for (let i = -4; i <= 4; i++) {
          const pn = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.2, 0.15), M2(0x1b3669, 0.6, 0.1));
          pn.position.set(i * 4.6, 3.6, -17.25);
          pn.receiveShadow = true;
          scene.add(pn);
          const ln = new THREE.Mesh(
            new THREE.BoxGeometry(3.6, 0.07, 0.2),
            new THREE.MeshBasicMaterial({ color: 0x2dd4c8 }),
          );
          ln.position.set(i * 4.6, 6.4, -17.2);
          scene.add(ln);
        }
        // baseboard + timber ceiling beams
        const bb = new THREE.Mesh(new THREE.BoxGeometry(46, 0.5, 0.5), M2(0x0d1a36, 0.4, 0.3));
        bb.position.set(0, 0.25, -17.2);
        scene.add(bb);
        for (let z = -14; z <= 12; z += 6.5) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(40, 0.35, 0.5), M2(0x0c1730, 0.5, 0.3));
          beam.position.set(0, 8.2, z);
          scene.add(beam);
        }
        // two real shadowed spotlights over the dais and the arc
        for (const [sx, sz] of [
          [-6, -2],
          [6, -2],
        ] as const) {
          const sp = new THREE.SpotLight(0xfff0d8, small ? 60 : 110, 30, 0.6, 0.55, 1.4);
          sp.position.set(sx, 8, sz);
          sp.target.position.set(sx * 0.4, 0, sz + 4);
          sp.castShadow = !small;
          sp.shadow.mapSize.set(1024, 1024);
          sp.shadow.bias = -0.0005;
          scene.add(sp, sp.target);
        }
        // plants in planters
        const potM = M2(0x2b3d66, 0.4, 0.2);
        const leafM = M2(0x1f7a6a, 0.55, 0.0);
        const leaf2 = M2(0x2dd4c8, 0.5, 0.0);
        const plant = (x: number, z: number, sc = 1) => {
          const g = new THREE.Group();
          codePlants.push(g);
          const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.8, 24), potM);
          pot.position.y = 0.4;
          pot.castShadow = true;
          g.add(pot);
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * Math.PI * 2;
            const lf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), i % 3 ? leafM : leaf2);
            lf.scale.set(0.35, 1.6 + (i % 4) * 0.25, 0.14);
            lf.position.set(Math.cos(a) * 0.2, 1.35 + (i % 4) * 0.12, Math.sin(a) * 0.2);
            lf.rotation.set(Math.sin(a) * 0.55, a, -Math.cos(a) * 0.55);
            lf.castShadow = true;
            g.add(lf);
          }
          g.position.set(x, 0, z);
          g.scale.setScalar(sc);
          scene.add(g);
        };
        [
          [-23, -15],
          [23, -15],
          [-22.5, 12],
          [22.5, 5],
          [-4.8, -10],
          [4.8, -10],
          [-22.5, 3],
          [-3.8, 12.5],
        ].forEach(([x, z]) => plant(x, z, 1.2));
      }
      // dust
      const N = small ? 120 : 260;
      const dpos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        dpos[i * 3] = (Math.random() - 0.5) * 34;
        dpos[i * 3 + 1] = Math.random() * 8;
        dpos[i * 3 + 2] = Math.random() * 28 - 14;
      }
      const dg = new THREE.BufferGeometry();
      dg.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
      const dust = new THREE.Points(
        dg,
        new THREE.PointsMaterial({
          color: 0xbfeee9,
          size: 0.06,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        }),
      );
      scene.add(dust);

      // ===== big open-plan office: departments, real props, no kiosks =====
      const pads: Pad[] = [];
      const obst: { x: number; z: number; r: number }[] = [];
      const STAFF_SPOTS: [number, number, number][] = [
        [-18.2, -3.8, Math.PI / 2],
        [-13.5, -15.6, 0],
        [13.6, -15.8, 0],
        [21.3, -3.2, -Math.PI / 2],
      ];
      {
        const mat = (c: number, r = 0.6, m = 0.05) =>
          new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
        const WOOD = mat(0x9a7650, 0.55),
          DESK = mat(0xd9d2c3, 0.5),
          DARK = mat(0x1d2433, 0.5, 0.3),
          GREY = mat(0x8794a8, 0.45, 0.45),
          CAB = mat(0x6f7f95, 0.4, 0.5),
          SEAT = mat(0x24354f, 0.8),
          WHITE = mat(0xf3f5f8, 0.5);
        const glassM = new THREE.MeshStandardMaterial({
          color: 0x9fd8e8,
          roughness: 0.1,
          metalness: 0.2,
          transparent: true,
          opacity: 0.16,
        });
        const box = (
          w: number,
          h: number,
          d: number,
          m: THREE.Material,
          x: number,
          y: number,
          z: number,
          parent: THREE.Object3D = scene,
        ) => {
          const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
          o.position.set(x, y, z);
          o.castShadow = o.receiveShadow = true;
          parent.add(o);
          return o;
        };
        const screenTex = textTex(512, 320, (ctx) => {
          ctx.fillStyle = "#e9eef7";
          ctx.fillRect(0, 0, 512, 320);
          ctx.fillStyle = "#1d3a6b";
          ctx.fillRect(0, 0, 512, 34);
          for (let i = 0; i < 6; i++) {
            ctx.fillStyle = i % 2 ? "#2dd4c8" : "#27508f";
            ctx.fillRect(40 + i * 70, 280 - (40 + ((i * 53) % 150)), 46, 40 + ((i * 53) % 150));
          }
          ctx.fillStyle = "#b9c4d8";
          for (let i = 0; i < 4; i++) ctx.fillRect(30, 60 + i * 16, 200 - i * 20, 6);
        });
        const place = (ry: number, x: number, z: number, fn: (g: THREE.Group) => void) => {
          const g = new THREE.Group();
          g.position.set(x, 0, z);
          g.rotation.y = ry;
          fn(g);
          scene.add(g);
          return g;
        };
        const chair = (ry: number, x: number, z: number) =>
          place(ry, x, z, (g) => {
            box(0.55, 0.08, 0.55, SEAT, 0, 0.5, 0, g);
            box(0.55, 0.62, 0.08, SEAT, 0, 0.86, -0.27, g);
            box(0.06, 0.45, 0.06, DARK, 0, 0.25, 0, g);
            box(0.55, 0.05, 0.05, DARK, 0, 0.04, 0, g);
            box(0.05, 0.05, 0.55, DARK, 0, 0.04, 0, g);
          });
        const desk = (ry: number, x: number, z: number, mon = true, w = 1.7, top: THREE.Material = DESK) => {
          obst.push({ x, z, r: 0.9 });
          return place(ry, x, z, (g) => {
            box(w, 0.06, 0.85, top, 0, 0.74, 0, g);
            box(0.05, 0.72, 0.8, GREY, -w / 2 + 0.05, 0.36, 0, g);
            box(0.05, 0.72, 0.8, GREY, w / 2 - 0.05, 0.36, 0, g);
            box(w - 0.1, 0.4, 0.03, GREY, 0, 0.55, -0.38, g);
            if (mon) {
              box(0.12, 0.28, 0.1, DARK, 0, 0.92, -0.18, g);
              box(0.62, 0.38, 0.04, DARK, 0, 1.2, -0.2, g);
              const sc = new THREE.Mesh(
                new THREE.PlaneGeometry(0.56, 0.32),
                new THREE.MeshBasicMaterial({ map: screenTex }),
              );
              sc.position.set(0, 1.2, -0.175);
              g.add(sc);
              box(0.4, 0.02, 0.14, DARK, 0.1, 0.78, 0.2, g);
              box(0.2, 0.34, 0.4, DARK, w / 2 - 0.22, 0.95, -0.15, g);
            }
          });
        };
        const cabinet = (ry: number, x: number, z: number) =>
          place(ry, x, z, (g) => {
            box(0.85, 1.35, 0.6, CAB, 0, 0.675, 0, g);
            for (let i = 0; i < 3; i++) {
              box(0.78, 0.38, 0.02, mat(0x7b8ba1, 0.4, 0.4), 0, 0.25 + i * 0.43, 0.31, g);
              box(0.3, 0.04, 0.04, DARK, 0, 0.3 + i * 0.43, 0.34, g);
            }
          });
        const partition = (x: number, z: number, len: number, ry: number, h = 2.7) =>
          place(ry, x, z, (g) => {
            box(len, h, 0.05, glassM, 0, h / 2, 0, g).castShadow = false;
            box(len, 0.06, 0.08, DARK, 0, h, 0, g);
            box(len, 0.06, 0.08, DARK, 0, 0.03, 0, g);
            box(0.07, h, 0.08, DARK, -len / 2, h / 2, 0, g);
            box(0.07, h, 0.08, DARK, len / 2, h / 2, 0, g);
          });
        const rug = (x: number, z: number, w: number, d: number, c: number) => {
          const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c, 0.95));
          r.rotation.x = -Math.PI / 2;
          r.position.set(x, 0.015, z);
          r.receiveShadow = true;
          scene.add(r);
        };
        const dept = (x: number, y: number, z: number, ry: number, label: string) => {
          const t = new THREE.Mesh(
            new THREE.PlaneGeometry(2.6, 0.5),
            new THREE.MeshBasicMaterial({
              map: textTex(1024, 200, (ctx) => {
                ctx.fillStyle = "#e9eef7";
                ctx.fillRect(0, 0, 1024, 200);
                ctx.fillStyle = "#2dd4c8";
                ctx.fillRect(0, 0, 18, 200);
                ctx.fillStyle = "#0d1c3a";
                ctx.font = '700 84px "IBM Plex Sans Arabic","Plex",sans-serif';
                ctx.fillText(label, 520, 128);
              }),
            }),
          );
          t.position.set(x, y, z);
          t.rotation.y = ry;
          scene.add(t);
        };
        // rugs mark departments
        rug(-14.5, -3.8, 8, 6.5, 0x2a3f66);
        rug(0, -13.5, 11, 5.5, 0x3a4a63);
        rug(14, -12.8, 11, 5.5, 0x2c4a58);
        rug(18.5, -3, 8, 8, 0x2a3f66);
        rug(-14, -12.8, 10, 5.5, 0x4a3f55);
        // --- manager office (الإجراءات), back left, glass partitions
        partition(-19.5, -13, 8.6, Math.PI / 2);
        partition(-8.7, -13, 8.6, Math.PI / 2);
        partition(-14, -9, 5.8, 0);
        desk(0, -13.5, -14.4, true, 2.1, WOOD);
        chair(0, -13.5, -13.2);
        chair(Math.PI, -15.2, -10.9);
        chair(Math.PI, -11.8, -10.9);
        // --- records room (السجلات والبيانات), back center
        for (let i = 0; i < 6; i++) cabinet(0, -3.2 + i * 1.3, -16.3);
        cabinet(Math.PI / 2, -4.6, -14.2);
        cabinet(-Math.PI / 2, 4.6, -14.2);
        obst.push({ x: 0, z: -16.3, r: 4.5 });
        // --- IT / systems (أدوات العمل), back right
        desk(0, 11.5, -14.8);
        desk(0, 14.2, -14.8);
        desk(0, 16.9, -14.8);
        chair(0, 11.5, -13.6);
        chair(0.3, 14.2, -13.6);
        chair(-0.2, 16.9, -13.6);
        for (let i = 0; i < 2; i++) {
          const rk = box(0.8, 2.1, 0.8, DARK, 20.3 + i * 0.9, 1.05, -15.4);
          for (let k = 0; k < 6; k++) box(0.7, 0.03, 0.02, mat(0x2dd4c8, 0.4), 20.3 + i * 0.9, 0.5 + k * 0.28, -15.0, scene);
          obst.push({ x: rk.position.x, z: -15.4, r: 0.7 });
        }
        // --- interview corner (الأداء والمهارة), west
        partition(-21.8, -3.8, 7, Math.PI / 2);
        desk(Math.PI / 2, -16.9, -3.8, false, 1.6, WOOD);
        chair(-Math.PI / 2, -16, -3.8);
        // --- meeting room (الحوافز), east, with whiteboard
        const wb = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, 1.9),
          new THREE.MeshBasicMaterial({
            map: textTex(1024, 570, (ctx) => {
              ctx.fillStyle = "#f6f8fb";
              ctx.fillRect(0, 0, 1024, 570);
              ctx.strokeStyle = "#27508f";
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.moveTo(90, 470);
              ctx.lineTo(300, 360);
              ctx.lineTo(500, 400);
              ctx.lineTo(720, 220);
              ctx.lineTo(930, 120);
              ctx.stroke();
              ctx.strokeStyle = "#1fb7ad";
              ctx.strokeRect(80, 60, 220, 90);
              ctx.strokeRect(380, 60, 220, 90);
              ctx.beginPath();
              ctx.moveTo(300, 105);
              ctx.lineTo(380, 105);
              ctx.stroke();
              ctx.fillStyle = "#0d1c3a";
              ctx.font = '700 54px "IBM Plex Sans Arabic","Plex",sans-serif';
              ctx.fillText("المكافأة", 190, 125);
              ctx.fillText("الأداء", 490, 125);
            }),
          }),
        );
        wb.position.set(23.3, 1.75, -3);
        wb.rotation.y = -Math.PI / 2;
        scene.add(wb);
        box(0.06, 2.0, 3.6, DARK, 23.34, 1.75, -3);
        partition(14.3, -3, 8, Math.PI / 2);
        const mt = box(1.4, 0.07, 3.6, WOOD, 19, 0.76, -3);
        box(0.12, 0.74, 3, GREY, 19, 0.37, -3);
        obst.push({ x: 19, z: -3, r: 1.8 });
        for (let i = 0; i < 4; i++) {
          chair(Math.PI / 2, 17.8, -4.5 + i * 1.0);
          chair(-Math.PI / 2, 20.2, -4.5 + i * 1.0);
        }
        void mt;
        // --- open plan work area in the middle, clear aisle at x = 0
        for (const x of [-9.5, -6, 6, 9.5])
          for (const z of [-6.5, -2.5, 1.5]) {
            desk(0, x, z);
            chair(Math.PI + (x > 0 ? 0.2 : -0.2), x, z + 1.15);
            if ((x + z) % 2) desk(Math.PI, x, z - 1.5);
          }
        // reception front left and a lounge front right
        desk(0, -19, 9, false, 3.2, WOOD);
        obst.push({ x: -19, z: 9, r: 1.8 });
        rug(19.5, 9.5, 7, 5, 0x3a3f66);
        // department signs mounted on the partitions
        dept(-14, 2.3, -9.04, 0, "الإجراءات والصلاحيات");
        dept(0, 2.4, -17.2, 0, "السجلات والبيانات");
        dept(14, 2.4, -17.2, 0, "أدوات العمل");
        dept(-21.74, 2.3, -3.8, Math.PI / 2, "الأداء والمهارة");
        dept(14.24, 2.3, -3, -Math.PI / 2, "الحوافز");
        // zone lights
        for (const [lx, lz] of [
          [-14, -10],
          [0, -12],
          [14, -11],
          [-16, -3.8],
          [17, -3],
        ] as const) {
          const l = new THREE.PointLight(0xfff3dc, small ? 10 : 18, 13, 1.5);
          l.position.set(lx, 3.2, lz);
          scene.add(l);
        }
        // interaction spots: flat floor rings, two per department
        const SPOTS: Record<Src, [number, number][]> = {
          perf: [
            [-14, -5],
            [-14, -2.6],
          ],
          logs: [
            [-1.4, -13],
            [1.4, -13],
          ],
          tools: [
            [11.5, -11.8],
            [16.5, -11.8],
          ],
          incent: [
            [15.8, -4.6],
            [15.8, -1.4],
          ],
          proc: [
            [-15.6, -12],
            [-11.4, -12],
          ],
        };
        ORDER.forEach((s) => {
          c.q[s].forEach((q, qi) => {
            const [px, pz] = SPOTS[s][qi] ?? SPOTS[s][0];
            const p = new THREE.Vector3(px, 0, pz);
            const pm = new THREE.Mesh(
              new THREE.CircleGeometry(0.85, 40),
              new THREE.MeshStandardMaterial({ color: 0x143a52, roughness: 0.6 }),
            );
            pm.rotation.x = -Math.PI / 2;
            pm.position.set(px, 0.03, pz);
            pm.receiveShadow = true;
            scene.add(pm);
            const ring = new THREE.Mesh(
              new THREE.RingGeometry(0.82, 0.94, 48),
              new THREE.MeshBasicMaterial({ color: 0x2dd4c8 }),
            );
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(px, 0.05, pz);
            scene.add(ring);
            pads.push({ kind: "q", pos: p, r: 0.95, ring, src: s, qi, q, used: false, padMesh: pm });
          });
        });
      }
      // verdict pads + slabs
      const vPads: Pad[] = [];
      ORDER.forEach((s, i) => {
        const x = -8 + i * 4,
          z = 9.2;
        const pm = new THREE.Mesh(
          new THREE.CylinderGeometry(1.35, 1.45, 0.16, 48),
          new THREE.MeshStandardMaterial({ color: 0x14295a, roughness: 0.5, metalness: 0.3 }),
        );
        pm.position.set(x, 0.08, z);
        pm.receiveShadow = true;
        scene.add(pm);
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(1.2, 1.35, 56),
          new THREE.MeshBasicMaterial({ color: 0x4a5a80 }),
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, 0.18, z);
        scene.add(ring);
        const mat = new THREE.MeshBasicMaterial({ map: slabTex(SRC[s].n, SRC[s].d, "locked") });
        const slab = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.2), mat);
        slab.rotation.x = -Math.PI / 2;
        slab.position.set(x, 0.035, z - 2.2);
        scene.add(slab);
        pm.visible = false;
        vPads.push({
          kind: "v",
          pos: new THREE.Vector3(x, 0, z),
          r: 1.3,
          ring,
          src: s,
          qi: 0,
          used: false,
          slab,
          padMesh: pm,
          mat: mat as unknown as THREE.MeshStandardMaterial,
        });
      });

      // player
      const pl = new THREE.Group();
      const M = (color: number, rough = 0.6, met = 0.05) =>
        new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: met });
      const suitM = M(0x1d2b4d, 0.62),
        pantM = M(0x151f3a, 0.65),
        shirtM = M(0xeef2f8, 0.5),
        skinM = M(0xd2a584, 0.62),
        hairM = M(0x14161f, 0.8),
        shoeM = M(0x0b0d14, 0.35, 0.2),
        tieM = M(0x1fb7ad, 0.45);
      const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
        const o = new THREE.Mesh(g, m);
        o.position.set(x, y, z);
        o.castShadow = true;
        return o;
      };
      const body = new THREE.Group(); // hips pivot (bobs)
      body.position.y = 0.92;
      // torso: tapered jacket, shirt wedge, tie, collar
      const torso = mesh(new THREE.CylinderGeometry(0.3, 0.23, 0.62, 20), suitM, 0, 0.36, 0);
      torso.scale.z = 0.62;
      const chest = mesh(new THREE.SphereGeometry(0.31, 20, 14), suitM, 0, 0.62, 0);
      chest.scale.set(1, 0.55, 0.62);
      const shirt = mesh(new THREE.BoxGeometry(0.13, 0.38, 0.02), shirtM, 0, 0.5, 0.2);
      const tie = mesh(new THREE.BoxGeometry(0.055, 0.32, 0.02), tieM, 0, 0.46, 0.215);
      const collar = mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 20), shirtM, 0, 0.8, 0);
      collar.rotation.x = Math.PI / 2;
      const neck = mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 14), skinM, 0, 0.84, 0);
      const headG = new THREE.Group();
      headG.position.set(0, 1.04, 0);
      const skull = mesh(new THREE.SphereGeometry(0.17, 28, 20), skinM, 0, 0, 0);
      skull.scale.set(0.95, 1.12, 1);
      const hair = mesh(
        new THREE.SphereGeometry(0.178, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
        hairM,
        0,
        0.018,
        -0.012,
      );
      hair.scale.set(0.97, 1.1, 1.02);
      const beard = mesh(
        new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.3),
        hairM,
        0,
        -0.02,
        0.012,
      );
      beard.scale.set(0.96, 1.1, 1.02);
      const earL = mesh(new THREE.SphereGeometry(0.035, 10, 8), skinM, -0.165, 0, 0);
      const earR = mesh(new THREE.SphereGeometry(0.035, 10, 8), skinM, 0.165, 0, 0);
      const nose = mesh(new THREE.SphereGeometry(0.03, 10, 8), skinM, 0, -0.01, 0.17);
      headG.add(skull, hair, beard, earL, earR, nose);
      const limb = (len: number, r: number, m: THREE.Material) => {
        const g = new THREE.CapsuleGeometry(r, len, 6, 12);
        return mesh(g, m, 0, -len / 2 - r * 0.4, 0);
      };
      const arm = (side: number) => {
        const sh = new THREE.Group();
        sh.position.set(side * 0.36, 0.7, 0);
        sh.add(limb(0.26, 0.07, suitM));
        const el = new THREE.Group();
        el.position.set(0, -0.36, 0);
        el.add(limb(0.24, 0.06, suitM));
        el.add(mesh(new THREE.SphereGeometry(0.055, 12, 10), skinM, 0, -0.42, 0));
        sh.add(el);
        return { sh, el };
      };
      const leg = (side: number) => {
        const hp = new THREE.Group();
        hp.position.set(side * 0.13, 0.0, 0);
        hp.add(limb(0.34, 0.095, pantM));
        const kn = new THREE.Group();
        kn.position.set(0, -0.5, 0);
        kn.add(limb(0.32, 0.075, pantM));
        const shoe = mesh(new THREE.BoxGeometry(0.15, 0.09, 0.3), shoeM, 0, -0.63, 0.05);
        kn.add(shoe);
        hp.add(kn);
        return { hp, kn };
      };
      const aL = arm(-1),
        aR = arm(1),
        lL = leg(-1),
        lR = leg(1);
      // briefcase in the right hand
      const brief = mesh(
        new THREE.BoxGeometry(0.06, 0.26, 0.36),
        M(0x6b4a2c, 0.55, 0.1),
        0,
        -0.5,
        0,
      );
      aR.el.add(brief);
      body.add(torso, chest, shirt, tie, collar, neck, headG, aL.sh, aR.sh, lL.hp, lR.hp);
      const scarf = new THREE.Object3D();
      pl.add(body, scarf);
      const rig = { aL, aR, lL, lR, headG };
      pl.position.set(0, 0, 5.5);
      scene.add(pl);

      // realistic rigged human (Microsoft Rocketbox, MIT license)
      type BoneRest = { b: THREE.Object3D; q: THREE.Quaternion; pq: THREE.Quaternion };
      const hb: Record<string, BoneRest> = {};
      let humanReady = false;
      {
        const RB = who === "gulf" ? "Male_Adult_19" : "Business_Male_03",
          PX = who === "gulf" ? "m250" : "m020";
        const tl = new THREE.TextureLoader();
        const T = (f: string, srgb = false) => {
          const t = tl.load(`/learn/mw/rb/${RB}/${f}`);
          if (srgb) t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
          return t;
        };
        new FBXLoader().load(`/learn/mw/rb/${RB}/${RB}.fbx`, (o) => {
          o.traverse((c) => {
            const m = c as THREE.SkinnedMesh;
            if (!m.isMesh) return;
            m.castShadow = true;
            m.frustumCulled = false;
            const mk = (old: THREE.Material) => {
              const n = (old.name || "").toLowerCase();
              const part = n.includes("head") ? "head" : n.includes("keffiyeh") ? "keffiyeh" : "body";
              if (n.includes("opac"))
                return new THREE.MeshStandardMaterial({
                  map: T(`${PX}_body_color.jpg`, true),
                  alphaMap: T(`${PX}_opacity_color.png`),
                  transparent: true,
                  alphaTest: 0.4,
                  roughness: 0.9,
                });
              return new THREE.MeshStandardMaterial({
                map: T(`${PX}_${part}_color.jpg`, true),
                normalMap: T(`${PX}_${part}_normal.jpg`),
                roughness: part === "head" ? 0.55 : 0.68,
              });
            };
            m.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material);
          });
          o.scale.setScalar(0.01);
          o.updateMatrixWorld(true);
          const get = (n: string) => o.getObjectByName(n);
          const rotW = (b: THREE.Object3D, axis: THREE.Vector3, ang: number) => {
            const pq = b.parent!.getWorldQuaternion(new THREE.Quaternion());
            const d = pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang)).multiply(pq);
            b.quaternion.premultiply(d);
          };
          relaxArms(o);
          o.updateMatrixWorld(true);
          [
            "Pelvis", "Spine", "Spine1", "Head", "Neck",
            "L_Thigh", "R_Thigh", "L_Calf", "R_Calf", "L_UpperArm", "R_UpperArm", "L_Forearm", "R_Forearm",
          ].forEach((k) => {
            const b = get(k.startsWith("Pelvis") || k.startsWith("Spine") || k === "Head" || k === "Neck" ? `Bip01_${k}` : `Bip01_${k}`);
            if (b && b.parent)
              hb[k] = { b, q: b.quaternion.clone(), pq: b.parent.getWorldQuaternion(new THREE.Quaternion()) };
          });
          body.visible = false;
          pl.add(o);
          humanReady = true;
        });
      }

      // staff behind the kiosks (Rocketbox Business_Male_02 / 05, MIT)
      {
        const tl2 = new THREE.TextureLoader();
        const STAFF: [string, string, boolean][] = [
          ["Business_Male_02", "m008", true],
          ["Business_Male_05", "m016", false],
        ];
        STAFF.forEach(([RB, PX, hasOp], si) => {
          const T2 = (f: string, srgb = false) => {
            const t = tl2.load(`/learn/mw/rb/${RB}/${f}`);
            if (srgb) t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 8;
            return t;
          };
          new FBXLoader().load(`/learn/mw/rb/${RB}/${RB}.fbx`, (o) => {
            o.traverse((c) => {
              const m = c as THREE.SkinnedMesh;
              if (!m.isMesh) return;
              m.castShadow = true;
              m.frustumCulled = false;
              const mk = (old: THREE.Material) => {
                const n = (old.name || "").toLowerCase();
                const part = n.includes("head") ? "head" : "body";
                if (n.includes("opac"))
                  return hasOp
                    ? new THREE.MeshStandardMaterial({
                        map: T2(`${PX}_body_color.jpg`, true),
                        alphaMap: T2(`${PX}_opacity_color.png`),
                        transparent: true,
                        alphaTest: 0.4,
                        roughness: 0.9,
                      })
                    : new THREE.MeshStandardMaterial({ visible: false });
                return new THREE.MeshStandardMaterial({
                  map: T2(`${PX}_${part}_color.jpg`, true),
                  normalMap: T2(`${PX}_${part}_normal.jpg`),
                  roughness: part === "head" ? 0.55 : 0.68,
                });
              };
              m.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material);
            });
            o.scale.setScalar(0.01);
            o.updateMatrixWorld(true);
            const rotW = (b: THREE.Object3D | undefined, axis: THREE.Vector3, ang: number) => {
              if (!b || !b.parent) return;
              const pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
              const d = pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang)).multiply(pq);
              b.quaternion.premultiply(d);
            };
            const Z = new THREE.Vector3(0, 0, 1);
            STAFF_SPOTS.forEach((sp, k) => {
              if (k % 2 !== si) return;
              const n = skClone(o) as THREE.Object3D;
              n.updateMatrixWorld(true);
              const g = (nm: string) => n.getObjectByName(nm);
              relaxArms(n);
              const holder = new THREE.Group();
              holder.position.set(sp[0], 0, sp[1]);
              holder.rotation.y = sp[2];
              holder.add(n);
              scene.add(holder);
            });
          });
        });
      }
      const swing = (k: string, axis: THREE.Vector3, ang: number) => {
        const h = hb[k];
        if (!h) return;
        const d = h.pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang)).multiply(h.pq);
        h.b.quaternion.copy(h.q).premultiply(d);
      };
      const AX = new THREE.Vector3(1, 0, 0),
        AY = new THREE.Vector3(0, 1, 0);


      // guide: bobbing arrow above the next target + flat dotted trail on the floor
      const guideG = new THREE.Group();
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.7, 4),
        new THREE.MeshBasicMaterial({ color: 0xf1c24f }),
      );
      arrow.rotation.x = Math.PI;
      guideG.add(arrow);
      const trail: THREE.Mesh[] = [];
      for (let i = 0; i < 14; i++) {
        const d = new THREE.Mesh(
          new THREE.CircleGeometry(0.11, 16),
          new THREE.MeshBasicMaterial({ color: 0xf1c24f, transparent: true, opacity: 0.9 }),
        );
        d.rotation.x = -Math.PI / 2;
        scene.add(d);
        trail.push(d);
      }
      scene.add(guideG);
      const guideTgt = new THREE.Vector3();
      const edgeEl = host.current?.parentElement?.querySelector(".mw-edge") as HTMLElement | null;
      const askEl = host.current?.parentElement?.querySelector(".mw-ask") as HTMLElement | null;

      // game state
      const G = {
        phase: "play" as "play" | "rec" | "reveal",
        tok: TOKENS,
        time: TIME0,
        docs: [] as Doc[],
        last: null as Src | null,
        combo: 0,
        pick: null as Src | null,
        holdPad: null as Pad | null,
        hold: 0,
        target: null as THREE.Vector3 | null,
        keys: new Set<string>(),
        flying: [] as { m: THREE.Mesh; t: number; from: THREE.Vector3 }[],
        coins: [] as { m: THREE.Mesh; t: number; from: THREE.Vector3; to: THREE.Vector3 }[],
        revealT: 0,
        orbit: [] as THREE.Mesh[],
        file: null as THREE.Group | null,
        lid: null as THREE.Mesh | null,
        res: null as CaseRes | null,
        camShake: 0,
      };

      // real metal coin: gold face with embossed rim and Arabic letter (bump map), reeded edge, env reflections
      const mkCv = (w: number, h: number, fn: (g: CanvasRenderingContext2D) => void, srgb = false) => {
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        fn(cv.getContext("2d")!);
        const t = new THREE.CanvasTexture(cv);
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      };
      const coinCol = mkCv(
        512,
        512,
        (g) => {
          const gr = g.createRadialGradient(190, 170, 20, 256, 256, 290);
          gr.addColorStop(0, "#ffe9a0");
          gr.addColorStop(0.45, "#e9b73c");
          gr.addColorStop(1, "#a8750f");
          g.fillStyle = gr;
          g.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 700; i++) {
            g.strokeStyle = `rgba(${i % 2 ? "255,240,180" : "120,80,10"},${0.04 + (i % 5) * 0.012})`;
            g.lineWidth = 1;
            g.beginPath();
            const y = (i * 37) % 512;
            g.moveTo(0, y);
            g.lineTo(512, y + ((i * 13) % 9) - 4);
            g.stroke();
          }
        },
        true,
      );
      const coinBump = mkCv(512, 512, (g) => {
        g.fillStyle = "#555";
        g.fillRect(0, 0, 512, 512);
        g.fillStyle = "#222";
        g.beginPath();
        g.arc(256, 256, 226, 0, 7);
        g.fill();
        g.fillStyle = "#555";
        g.beginPath();
        g.arc(256, 256, 206, 0, 7);
        g.fill();
        g.strokeStyle = "#fff";
        g.lineWidth = 22;
        g.beginPath();
        g.arc(256, 256, 236, 0, 7);
        g.stroke();
        g.lineWidth = 8;
        g.setLineDash([6, 10]);
        g.beginPath();
        g.arc(256, 256, 196, 0, 7);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = "#fff";
        g.font = "700 300px Thmanyah Sans, sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("ع", 256, 276);
      });
      const edgeBump = mkCv(64, 8, (g) => {
        g.fillStyle = "#222";
        g.fillRect(0, 0, 64, 8);
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 32, 8);
      });
      edgeBump.wrapS = edgeBump.wrapT = THREE.RepeatWrapping;
      edgeBump.repeat.set(1, 1);
      const face = () =>
        new THREE.MeshStandardMaterial({
          map: coinCol,
          bumpMap: coinBump,
          bumpScale: 3.2,
          metalness: 1,
          roughness: 0.24,
          envMapIntensity: 6,
          emissive: 0x5a3f08,
          emissiveMap: coinCol,
          emissiveIntensity: 0.55,
        });
      const coinMats = [
        new THREE.MeshStandardMaterial({
          color: 0xd9a52b,
          bumpMap: edgeBump,
          bumpScale: 2,
          metalness: 1,
          roughness: 0.3,
          envMapIntensity: 6,
          emissive: 0x4a3408,
          emissiveIntensity: 0.5,
        }),
        face(),
        face(),
      ];
      const coinGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.07, 72);
      {
        const uv = coinGeo.attributes.uv as THREE.BufferAttribute;
        // stretch side UVs so the edge repeats into ridges
        for (let i = 0; i < uv.count; i++) if (i < 73 * 2) uv.setX(i, uv.getX(i) * 60);
      }
      const spawnCoin = (from: THREE.Vector3, to: THREE.Vector3, delay: number) => {
        const m = new THREE.Mesh(coinGeo, coinMats);
        m.castShadow = true;
        m.rotation.x = Math.PI / 2;
        m.position.copy(from);
        m.visible = false;
        scene.add(m);
        G.coins.push({ m, t: -delay, from: from.clone(), to: to.clone() });
      };
      const progress = new THREE.Mesh(
        new THREE.RingGeometry(0.4, 0.52, 48, 1, 0, 0.01),
        new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
      );
      progress.rotation.x = -Math.PI / 2;
      progress.visible = false;
      scene.add(progress);
      setPhase("play");

      // input
      const kd = (e: KeyboardEvent) => {
        G.keys.add(e.key.toLowerCase());
        if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase()))
          e.preventDefault();
        G.target = null;
      };
      const ku = (e: KeyboardEvent) => G.keys.delete(e.key.toLowerCase());
      window.addEventListener("keydown", kd);
      window.addEventListener("keyup", ku);
      cleanups.push(() => {
        window.removeEventListener("keydown", kd);
        window.removeEventListener("keyup", ku);
      });
      const ray = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const tap = (e: PointerEvent) => {
        const r = renderer.domElement.getBoundingClientRect();
        ndc.set(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -((e.clientY - r.top) / r.height) * 2 + 1,
        );
        ray.setFromCamera(ndc, cam);
        const hit = new THREE.Vector3();
        if (ray.ray.intersectPlane(plane, hit)) G.target = hit;
      };
      renderer.domElement.addEventListener("pointerdown", tap);
      cleanups.push(() => renderer.domElement.removeEventListener("pointerdown", tap));

      const showSlabs = (mode: "cause" | "rec" | "locked" | "end") => {
        vPads.forEach((v) => {
          const s = v.src;
          const m = v.mat as unknown as THREE.MeshBasicMaterial;
          m.map?.dispose();
          if (mode === "locked") m.map = slabTex(SRC[s].n, SRC[s].d, "locked");
          else if (mode === "cause")
            m.map = slabTex(SRC[s].n, "اقف هنا لتحكم أن هذا هو السبب", "idle");
          else if (mode === "rec")
            m.map = slabTex(SRC[s].fix, "اقف هنا لتختار هذه التوصية", "idle");
          else {
            const right = s === c.cause;
            const mine = s === G.pick;
            m.map = slabTex(
              SRC[s].n,
              right ? "السبب الحقيقي" : mine ? "اخترته وهو ليس السبب" : SRC[s].d,
              right ? "right" : mine ? "wrong" : "locked",
            );
          }
          m.needsUpdate = true;
          (v.ring.material as THREE.MeshBasicMaterial).color.set(
            mode === "locked" ? 0x4a5a80 : 0x2dd4c8,
          );
        });
      };
      showSlabs("locked");

      const buy = (p: Pad) => {
        const q = p.q!;
        const id = `${p.src}${p.qi}`;
        if (q.cost > G.tok) {
          setMsg("عملاتك لا تكفي لهذا السؤال. قرر بما معك.");
          G.camShake = 0.25;
          sfx("deny");
          return;
        }
        p.used = true;
        G.tok -= q.cost;
        setTokens(G.tok);
        (p.ring.material as THREE.MeshBasicMaterial).color.set(0x2c3a5c);
        if (p.sign) {
          (p.sign.material as THREE.MeshBasicMaterial).map?.dispose();
          (p.sign.material as THREE.MeshBasicMaterial).map = signTex(
            q.t,
            "تم شراؤه",
            "#2dd4c8",
            0,
            true,
          );
          (p.sign.material as THREE.MeshBasicMaterial).needsUpdate = true;
        }
        const d: Doc = { id, src: p.src, q };
        G.docs.push(d);
        setDocs([...G.docs]);
        G.combo = G.last && G.last !== p.src ? G.combo + 1 : 0;
        G.last = p.src;
        setCombo(G.combo);
        const paper = new THREE.Mesh(
          new THREE.PlaneGeometry(0.55, 0.7),
          new THREE.MeshBasicMaterial({ color: 0xf1f4fa, side: THREE.DoubleSide }),
        );
        paper.position.copy(p.pos).setY(1.6);
        scene.add(paper);
        G.flying.push({ m: paper, t: 0, from: paper.position.clone() });
        for (let k = 0; k < q.cost; k++)
          spawnCoin(pl.position.clone().setY(1.5), p.pos.clone().setY(1.6), k * 0.18);
        setToast(d);
        sfx("buy");
        setMsg("");
        if (G.docs.length >= 1) showSlabs("cause");
      };
      const choose = (v: Pad) => {
        if (G.phase === "play") {
          G.pick = v.src;
          sfx("pick");
          G.phase = "rec";
          setPhase("rec");
          showSlabs("rec");
          setMsg("الآن اختر توصيتك للمدير: اقف على لوحة التوصية.");
          return;
        }
        if (G.phase === "rec") {
          const rec = v.src;
          const noise = G.docs.filter((d) => d.q.k === "noise").length;
          const correct = G.pick === c.cause;
          const score = Math.max(0, (correct ? 10 : 0) + (correct ? G.tok : 0) - 2 * noise);
          const res: CaseRes = {
            id: c.id,
            asked: G.docs.map((d) => d.id),
            spent: TOKENS - G.tok,
            noise,
            picked: G.pick!,
            rec,
            correct,
            score,
            firstSrc: G.docs[0]?.src ?? "perf",
          };
          G.res = res;
          sfx(correct ? "right" : "wrong");
          G.phase = "reveal";
          G.revealT = 0;
          setPhase("reveal");
          setResult(res);
          setToast(null);
          setMsg("");
          showSlabs("end");
          // case file
          const f = new THREE.Group();
          const base = new THREE.Mesh(
            new THREE.BoxGeometry(1.3, 0.14, 1.7),
            new THREE.MeshStandardMaterial({ color: 0x0b1a38, roughness: 0.5, metalness: 0.3 }),
          );
          const lid = new THREE.Mesh(
            new THREE.BoxGeometry(1.3, 0.1, 1.7),
            new THREE.MeshStandardMaterial({ color: 0x14295a, roughness: 0.4, metalness: 0.4 }),
          );
          lid.geometry.translate(0, 0.05, 0.85);
          lid.position.set(0, 0.14, -0.85);
          f.add(base, lid);
          f.position.set(0, 0.45, 2.5);
          scene.add(f);
          G.file = f;
          G.lid = lid;
          G.docs.forEach((d, i) => {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(0.62, 0.8),
              new THREE.MeshBasicMaterial({ color: KIND_COL[d.q.k], side: THREE.DoubleSide }),
            );
            m.position.set(0, 0.6, 2.5);
            m.userData.i = i;
            m.visible = false;
            scene.add(m);
            G.orbit.push(m);
          });
        }
      };
      api.current = {
        done: () => {
          if (G.res) onDone(G.res);
        },
      };
      (window as unknown as { __mw: unknown }).__mw = {
        scene,
        tp: (x: number, z: number) => {
          pl.position.set(x, 0, z);
        },
        G,
        pads,
        vPads,
        coin: () => new THREE.Mesh(coinGeo, coinMats),
      };

      // CC0 glTF models from Poly Haven (loaded in the background; code-built props stay as fallback)
      const gl = new GLTFLoader();
      const loadModel = (name: string, height: number) =>
        new Promise<THREE.Group>((res, rej) =>
          gl.load(
            `/learn/mw/${name}/${name}.gltf`,
            (g) => {
              const o = g.scene;
              o.traverse((c) => {
                const m = c as THREE.Mesh;
                if (m.isMesh) {
                  m.castShadow = true;
                  m.receiveShadow = true;
                }
              });
              const bb = new THREE.Box3().setFromObject(o);
              const k = height / Math.max(0.001, bb.max.y - bb.min.y);
              o.scale.multiplyScalar(k);
              const bb2 = new THREE.Box3().setFromObject(o);
              o.position.y -= bb2.min.y;
              const wrap2 = new THREE.Group();
              wrap2.add(o);
              res(wrap2);
            },
            undefined,
            rej,
          ),
        );
      const put = (g: THREE.Group, x: number, y: number, z: number, ry = 0) => {
        const c = g.clone(true);
        c.position.set(x, y, z);
        c.rotation.y = ry;
        scene.add(c);
        return c;
      };
      (async () => {
        try {
          const plant2 = await loadModel("potted_plant_02", 2.1);
          if (disposed) return;
          codePlants.forEach((g) => scene.remove(g));
          [
            [-23, -15],
            [23, -15],
            [-22.5, 12],
            [22.5, 5],
            [-4.8, -10],
            [4.8, -10],
            [-22.5, 3],
            [-3.8, 12.5],
          ].forEach(([x, z], i) => put(plant2, x, 0, z, i));
        } catch {
          /* keep code plants */
        }
        try {
          const lamp = await loadModel("modern_ceiling_lamp_01", 1.6);
          if (disposed) return;
          for (const [x, z] of [
            [-9, 0],
            [0, 6],
            [9, 0],
            [0, -8],
          ])
            put(lamp, x, 6.4, z);
        } catch {
          /* ignore */
        }
        if (small) return;
        try {
          const sofa = await loadModel("sofa_03", 1.0);
          if (disposed) return;
          put(sofa, 19.5, 0, 11.5, Math.PI);
          put(sofa, 22, 0, 9, -Math.PI / 2);
        } catch {
          /* ignore */
        }
        try {
          const chair = await loadModel("modern_arm_chair_01", 1.0);
          if (disposed) return;
          put(chair, 17, 0, 9.5, Math.PI / 2 + 0.6);
        } catch {
          /* ignore */
        }
        try {
          const cab = await loadModel("modern_wooden_cabinet", 1.6);
          if (disposed) return;
          void cab;
          const shelf = await loadModel("steel_frame_shelves_01", 2.4);
          if (disposed) return;
          put(shelf, -6.2, 0, -16.8);
          put(shelf, 6.2, 0, -16.8);
          const fr = await loadModel("hanging_picture_frame_01", 1.2);
          if (disposed) return;
          for (const x of [-13.8, -9.2, -4.6, 0, 4.6, 9.2, 13.8]) put(fr, x, 3.4, -17.05);
        } catch {
          /* ignore */
        }
      })();
      // post-processing: ambient occlusion, soft depth of field, grade, vignette, film grain (no bloom)
      if (!small && !location.search.includes("nopost")) {
        try {
          const cmp = new EffectComposer(renderer);
          cmp.addPass(new RenderPass(scene, cam));
          const ao = new GTAOPass(scene, cam, el.clientWidth, el.clientHeight);
          ao.output = GTAOPass.OUTPUT.Default;
          ao.updateGtaoMaterial({
            radius: 0.6,
            distanceExponent: 1.4,
            thickness: 1.2,
            scale: 1.0,
            samples: 12,
          });
          cmp.addPass(ao);
          const bk = new BokehPass(scene, cam, { focus: 12, aperture: 0.00006, maxblur: 0.004 });
          cmp.addPass(bk);
          cmp.addPass(new OutputPass());
          const grade = new ShaderPass({
            uniforms: { tDiffuse: { value: null }, t: { value: 0 } },
            vertexShader:
              "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
            fragmentShader:
              "uniform sampler2D tDiffuse;uniform float t;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,1.06);c.rgb*=vec3(.97,1.0,1.04);float d=distance(vUv,vec2(.5));c.rgb*=1.0-smoothstep(.45,.95,d)*.35;c.rgb+=(h(vUv*1500.)-.5)*.03;gl_FragColor=c;}",
          });
          cmp.addPass(grade);
          composer = cmp;
          composer.setSize(el.clientWidth, el.clientHeight);
          post = { bk, grade };
          cleanups.push(() => cmp.dispose());
        } catch {
          composer = null;
        }
      }
      // loop
      const clock = new THREE.Clock();
      let acc = 0;
      const camPos = new THREE.Vector3(0, 9, 20);
      cam.position.copy(camPos);
      const look = new THREE.Vector3();
      const mv = new THREE.Vector3();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.elapsedTime;
        // timer
        if (G.phase === "play") {
          G.time = Math.max(0, G.time - dt);
          acc += dt;
          if (acc >= 1) {
            acc = 0;
            setTime(Math.ceil(G.time));
          }
          if (G.time <= 0 && G.docs.length === 0 && !G.last) {
            /* wait for the first evidence */
          }
        }
        // movement
        mv.set(0, 0, 0);
        const k = G.keys;
        if (G.phase !== "reveal") {
          if (k.has("w") || k.has("arrowup")) mv.z -= 1;
          if (k.has("s") || k.has("arrowdown")) mv.z += 1;
          if (k.has("a") || k.has("arrowleft")) mv.x -= 1;
          if (k.has("d") || k.has("arrowright")) mv.x += 1;
          if (joy.current.on) {
            mv.x += joy.current.x;
            mv.z += joy.current.y;
          }
          if (mv.lengthSq() === 0 && G.target) {
            mv.copy(G.target).sub(pl.position).setY(0);
            if (mv.length() < 0.15) G.target = null;
          }
        }
        let moving = false;
        if (mv.lengthSq() > 0.0004) {
          moving = true;
          mv.normalize();
          pl.position.addScaledVector(mv, 5.6 * dt);
          const ang = Math.atan2(mv.x, mv.z);
          let d = ang - pl.rotation.y;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          pl.rotation.y += d * Math.min(1, dt * 12);
        }
        pl.position.x = THREE.MathUtils.clamp(pl.position.x, -22, 22);
        pl.position.z = THREE.MathUtils.clamp(pl.position.z, -13.5, 13);
        obst.forEach((sp) => {
          const dx = pl.position.x - sp.x,
            dz = pl.position.z - sp.z;
          const dd = Math.hypot(dx, dz) || 0.001;
          if (dd < sp.r + 0.35) {
            pl.position.x = sp.x + (dx / dd) * (sp.r + 0.35);
            pl.position.z = sp.z + (dz / dd) * (sp.r + 0.35);
          }
        });
        {
          const ph = t * 9,
            sw = moving ? Math.sin(ph) : 0,
            k = moving ? 0.8 : 0;
          body.position.y =
            0.92 + (moving ? Math.abs(Math.cos(ph)) * 0.04 - 0.02 : Math.sin(t * 2) * 0.005);
          body.rotation.x = moving ? 0.07 : 0;
          rig.lL.hp.rotation.x = sw * 0.7 * k;
          rig.lR.hp.rotation.x = -sw * 0.7 * k;
          rig.lL.kn.rotation.x = moving ? Math.max(0, -Math.sin(ph + 0.6)) * 0.9 : 0;
          rig.lR.kn.rotation.x = moving ? Math.max(0, Math.sin(ph + 0.6)) * 0.9 : 0;
          rig.aL.sh.rotation.x = -sw * 0.6 * k;
          rig.aR.sh.rotation.x = 0.08;
          rig.aL.el.rotation.x = moving ? -0.35 : -0.1;
          rig.aR.el.rotation.x = -0.15;
          rig.headG.rotation.y = moving ? 0 : Math.sin(t * 0.8) * 0.2;
          if (humanReady) {
            const sw2 = sw * 0.55 * k;
            swing("L_Thigh", AX, -sw2);
            swing("R_Thigh", AX, sw2);
            swing("L_Calf", AX, moving ? Math.max(0, Math.sin(ph + 0.6)) * 0.8 : 0);
            swing("R_Calf", AX, moving ? Math.max(0, -Math.sin(ph + 0.6)) * 0.8 : 0);
            swing("L_UpperArm", AX, sw2 * 0.8);
            swing("R_UpperArm", AX, -sw2 * 0.8);
            swing("Spine1", AY, sw * 0.08 * k);
            swing("Head", AY, moving ? 0 : Math.sin(t * 0.8) * 0.25);
          }
        }
        // guide target
        {
          let tp: THREE.Vector3 | null = null;
          if (G.phase === "play" && G.docs.length < 3) {
            let bd = 1e9;
            for (const p of pads)
              if (!p.used) {
                const d = Math.hypot(p.pos.x - pl.position.x, p.pos.z - pl.position.z);
                if (d < bd) {
                  bd = d;
                  tp = p.pos;
                }
              }
          } else if (G.phase !== "reveal") tp = vPads[2].pos;
          const show = !!tp && G.phase !== "reveal";
          guideG.visible = show;
          trail.forEach((d) => (d.visible = show));
          if (tp) {
            guideTgt.copy(tp);
            arrow.position.set(tp.x, 2.3 + Math.sin(t * 4) * 0.18, tp.z);
            arrow.rotation.y = t * 2;
            const dx = tp.x - pl.position.x,
              dz = tp.z - pl.position.z,
              dist = Math.hypot(dx, dz);
            trail.forEach((d, i) => {
              const u = (i + 1 + ((t * 2) % 1)) / (trail.length + 1);
              const near = dist < 3.2;
              d.visible = show && !near;
              d.position.set(pl.position.x + dx * u * 0.92, 0.05, pl.position.z + dz * u * 0.92);
              (d.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.6 * (1 - u);
            });
            if (edgeEl) {
              const v = new THREE.Vector3(tp.x, 1.5, tp.z).project(cam);
              const off = v.z > 1 || Math.abs(v.x) > 0.92 || Math.abs(v.y) > 0.88;
              edgeEl.style.display = off && show ? "block" : "none";
              if (off) {
                let ex = v.x,
                  ey = v.y;
                if (v.z > 1) {
                  ex = -ex;
                  ey = -ey;
                }
                const m = Math.max(Math.abs(ex), Math.abs(ey)) || 1;
                ex = (ex / m) * 0.9;
                ey = (ey / m) * 0.82;
                edgeEl.style.left = `${(ex * 0.5 + 0.5) * 100}%`;
                edgeEl.style.top = `${(1 - (ey * 0.5 + 0.5)) * 100}%`;
                edgeEl.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(-ey, ex) + Math.PI / 2}rad)`;
              }
            }
          }
        }
        // question card for the nearest open spot
        if (askEl) {
          let near: Pad | null = null;
          if (G.phase === "play")
            for (const p of pads)
              if (!p.used && Math.hypot(p.pos.x - pl.position.x, p.pos.z - pl.position.z) < p.r + 1.4) near = p;
          if (near && near.q) {
            const key = near.src + near.qi;
            if (askEl.dataset.k !== key) {
              askEl.dataset.k = key;
              askEl.innerHTML = `<span>${SRC[near.src].n} · ${near.q.cost === 1 ? "عملة واحدة" : "عملتان"}</span><p>${near.q.t}</p><em>قف على الدائرة لتسأل</em>`;
            }
            askEl.style.display = "block";
          } else {
            askEl.style.display = "none";
            askEl.dataset.k = "";
          }
        }
        // hold interactions
        let act: Pad | null = null;
        if (G.phase === "play") {
          for (const p of pads)
            if (!p.used && Math.hypot(p.pos.x - pl.position.x, p.pos.z - pl.position.z) < p.r) {
              act = p;
              break;
            }
          if (!act && G.docs.length >= 1)
            for (const v of vPads)
              if (Math.hypot(v.pos.x - pl.position.x, v.pos.z - pl.position.z) < v.r) {
                act = v;
                break;
              }
        } else if (G.phase === "rec") {
          for (const v of vPads)
            if (Math.hypot(v.pos.x - pl.position.x, v.pos.z - pl.position.z) < v.r) {
              act = v;
              break;
            }
        }
        if (act !== G.holdPad) {
          G.holdPad = act;
          G.hold = 0;
        }
        if (act) {
          G.hold += dt;
          const need = act.kind === "q" ? HOLD_BUY : HOLD_PAD;
          const pr = Math.min(1, G.hold / need);
          progress.visible = true;
          progress.position.set(act.pos.x, 0.22, act.pos.z);
          progress.geometry.dispose();
          progress.geometry = new THREE.RingGeometry(
            act.r * 0.62,
            act.r * 0.74,
            48,
            1,
            0,
            Math.max(0.01, pr * Math.PI * 2),
          );
          (progress.material as THREE.MeshBasicMaterial).color.set(
            act.kind === "q" ? 0x2dd4c8 : 0xffffff,
          );
          if (G.hold >= need) {
            G.hold = -99;
            progress.visible = false;
            if (act.kind === "q") buy(act);
            else choose(act);
          }
        } else progress.visible = false;
        if (G.hold < -1 && !act) G.hold = 0;
        // pad pulse
        pads.forEach((p) => {
          if (!p.used) {
            const s = 1 + Math.sin(t * 3 + p.pos.x) * 0.04;
            p.ring.scale.setScalar(s);
          }
        });
        // coins: pop up, flip, fly to the kiosk, clink
        for (let i = G.coins.length - 1; i >= 0; i--) {
          const f = G.coins[i];
          f.t += dt / 0.9;
          if (f.t < 0) continue;
          f.m.visible = true;
          const u = Math.min(1, f.t);
          const e = u * u * (3 - 2 * u);
          f.m.position.lerpVectors(f.from, f.to, e);
          f.m.position.y += Math.sin(u * Math.PI) * 1.4;
          f.m.rotation.set(Math.PI / 2 + u * Math.PI * 6, 0, u * 1.2);
          f.m.scale.setScalar(1 - Math.max(0, u - 0.85) * 5);
          if (u >= 1) {
            scene.remove(f.m);
            G.coins.splice(i, 1);
            sfx("buy");
          }
        }
        // flying documents
        for (let i = G.flying.length - 1; i >= 0; i--) {
          const f = G.flying[i];
          f.t += dt / 0.75;
          const u = Math.min(1, f.t);
          const e = u * u * (3 - 2 * u);
          const to = pl.position
            .clone()
            .setY(1.0)
            .add(new THREE.Vector3(0.35, 0, 0));
          f.m.position.lerpVectors(f.from, to, e);
          f.m.position.y += Math.sin(u * Math.PI) * 1.2;
          f.m.rotation.set(t * 5, t * 4, 0);
          f.m.scale.setScalar(1 - u * 0.6);
          if (u >= 1) {
            scene.remove(f.m);
            G.flying.splice(i, 1);
          }
        }
        // reveal
        if (G.phase === "reveal") {
          G.revealT += dt;
          const rt = G.revealT;
          if (G.lid) G.lid.rotation.x = -Math.min(1.9, Math.max(0, (rt - 0.8) * 1.6));
          G.orbit.forEach((m, i) => {
            const start = 1.4 + i * 0.35;
            if (rt > start) {
              m.visible = true;
              const u = Math.min(1, (rt - start) / 0.9);
              const ang = t * 0.5 + (i / Math.max(1, G.orbit.length)) * Math.PI * 2;
              const R = 2.3;
              m.position.set(
                Math.sin(ang) * R * u,
                0.6 + u * (1.4 + Math.sin(t + i) * 0.1),
                2.5 + Math.cos(ang) * R * u,
              );
              m.lookAt(cam.position);
            }
          });
          vPads.forEach((v) => {
            const right = v.src === c.cause;
            void right;
          });
          if (rt > 0.5 && rt < 0.6) setStep(1);
          if (rt > 1.8 && rt < 1.9) setStep(2);
          if (rt > 3.2 && rt < 3.3) setStep(3);
        }
        // camera
        const tgt = G.phase === "reveal" ? new THREE.Vector3(0, 0, 3.5) : pl.position;
        const off =
          G.phase === "reveal" ? new THREE.Vector3(0, 8.5, 12) : new THREE.Vector3(0, 4.1, 5.0);
        camPos.lerp(tgt.clone().add(off), Math.min(1, dt * 3.2));
        cam.position.copy(camPos);
        if (G.camShake > 0) {
          G.camShake -= dt;
          cam.position.x += Math.sin(t * 60) * 0.08;
        }
        look.lerp(
          new THREE.Vector3(tgt.x, G.phase === "reveal" ? 0.6 : 1.15, tgt.z - (G.phase === "reveal" ? 0 : 1.6)),
          Math.min(1, dt * 5),
        );
        cam.lookAt(look);
        const dp = dg.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < N; i++) {
          let y = dp.getY(i) + dt * 0.12;
          if (y > 8) y = 0;
          dp.setY(i, y);
        }
        dp.needsUpdate = true;
        if (composer && post) {
          (post.bk.uniforms as Record<string, { value: number }>).focus.value =
            cam.position.distanceTo(pl.position);
          post.grade.uniforms.t.value = (t % 10) * 0.37;
          composer.render();
        } else renderer.render(scene, cam);
      };
      loop();
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        renderer.dispose();
        scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          const mat = m.material as THREE.Material | THREE.Material[] | undefined;
          (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
            (x as THREE.MeshBasicMaterial).map?.dispose();
            x.dispose();
          });
        });
        if (renderer.domElement.parentNode)
          renderer.domElement.parentNode.removeChild(renderer.domElement);
      });
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((f) => f());
    };
  }, [ci]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (!result || step < 1) return;
    let raf = 0;
    const t0 = performance.now();
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setShown(Math.round(result.score * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [result, step]);

  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const missed = useMemo(() => {
    if (phase !== "reveal") return [] as { src: Src; q: Q }[];
    const out: { src: Src; q: Q }[] = [];
    ORDER.forEach((s) =>
      c.q[s].forEach((q, qi) => {
        if (q.k === "key" && !docs.some((d) => d.id === `${s}${qi}`)) out.push({ src: s, q });
      }),
    );
    return out;
  }, [phase, c, docs]);
  const onJoy = (e: React.PointerEvent<HTMLDivElement>, down: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (down) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (!down && e.buttons === 0) return;
    const cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    let x = (e.clientX - cx) / (r.width / 2),
      y = (e.clientY - cy) / (r.height / 2);
    const m = Math.hypot(x, y);
    if (m > 1) {
      x /= m;
      y /= m;
    }
    joy.current = { x, y, on: true };
    setStick({ x, y, on: true });
  };
  const offJoy = () => {
    joy.current = { x: 0, y: 0, on: false };
    setStick({ x: 0, y: 0, on: false });
  };

  useEffect(() => {
    const on = () => {
      if (!document.fullscreenElement) setFs((v) => (root.current?.classList.contains("pseudo") ? v : false));
    };
    document.addEventListener("fullscreenchange", on);
    return () => {
      document.removeEventListener("fullscreenchange", on);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => undefined);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("mw-fs-on", fs);
    return () => document.documentElement.classList.remove("mw-fs-on");
  }, [fs]);
  const toggleFs = async () => {
    const el = root.current;
    if (!el) return;
    if (fs) {
      el.classList.remove("pseudo");
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
      setFs(false);
      return;
    }
    try {
      if (!el.requestFullscreen) throw new Error("no api");
      await el.requestFullscreen();
    } catch {
      el.classList.add("pseudo");
    }
    setFs(true);
  };

  const potential =
    phase === "reveal" ? (result?.correct ? 10 + (TOKENS - (result?.spent ?? 0)) : 0) : 10 + tokens;
  return (
    <div ref={root} className={"mw" + (themeLight() ? " light" : "") + (fs ? " fs" : "")}>
      <div className="mw-host" ref={host} />
      {phase === "load" && <div className="mw-load">جارٍ تجهيز القاعة</div>}
      <div className="mw-top">
        <div className="mw-chip">
          <span>الحالة</span>
          <b className="th">
            {ci + 1} / {CASES.length}
          </b>
        </div>
        <div className="mw-chip big">
          <span>الوقت</span>
          <b className={`th ${time <= 20 ? "warn" : ""}`}>{mm(time)}</b>
        </div>
        <div className="mw-chip tokens">
          <span>العملات</span>
          <div className="mw-pips">
            {Array.from({ length: TOKENS }).map((_, i) => (
              <i key={i} className={i < tokens ? "on" : ""} />
            ))}
          </div>
        </div>
        <div className="mw-chip">
          <span>{phase === "reveal" ? "نتيجتك" : "النقاط المتاحة"}</span>
          <b className="th">{phase === "reveal" ? shown : potential}</b>
        </div>
        {combo > 0 && phase !== "reveal" && (
          <div key={combo} className="mw-chip combo">
            <span>تنويع المصادر</span>
            <b className="th">×{combo + 1}</b>
          </div>
        )}
      </div>
      <div className="mw-brief">
        <span>شكوى المدير</span>
        <p className="th">«{c.complaint}»</p>
      </div>

      {toast && phase !== "reveal" && (
        <div className="mw-toast" key={toast.id}>
          <span>
            {SRC[toast.src].n} · {toast.q.t}
          </span>
          <p>{toast.q.a}</p>
        </div>
      )}
      {msg && <div className="mw-msg">{msg}</div>}
      {phase !== "reveal" && phase !== "load" && (
        <div className="mw-goal">
          <b>{phase === "play" && docs.length < 3 ? "الخطوة ١ من ٢" : "الخطوة ٢ من ٢"}</b>
          <span>
            {phase === "play" && docs.length < 3
              ? `اجمع ٣ أدلة على الأقل: ${docs.length} من ٣. اتبع السهم الأصفر واقف على الدائرة.`
              : "اكتفيت بالأدلة؟ اتبع السهم إلى الأسفل واقف على لوحة السبب الجذري الذي تراه."}
          </span>
        </div>
      )}
      <div className="mw-edge" aria-hidden="true" />
      <div className="mw-ask" />
      <button className="mw-full" onClick={toggleFs}>
        {fs ? "خروج من ملء الشاشة" : "ملء الشاشة"}
      </button>
      <button
        className="mw-mute"
        aria-label="الصوت"
        onClick={() => {
          setMuted(!isMuted());
          setMutedUi(isMuted());
        }}
      >
        {mutedUi ? "الصوت: مغلق" : "الصوت: مفتوح"}
      </button>
      <button className="mw-bagbtn" onClick={() => setBag(!bag)}>
        الحقيبة <b>{docs.length}</b>
      </button>
      {bag && (
        <aside className="mw-bag">
          <div className="mw-h">أدلتك</div>
          {docs.length === 0 && <p className="mw-dim">لا شيء بعد.</p>}
          {docs.map((d) => (
            <article key={d.id}>
              <span>{SRC[d.src].n}</span>
              <b>{d.q.t}</b>
              <p>{d.q.a}</p>
            </article>
          ))}
        </aside>
      )}

      {touch && phase !== "reveal" && (
        <div
          className="mw-joy"
          onPointerDown={(e) => onJoy(e, true)}
          onPointerMove={(e) => onJoy(e, false)}
          onPointerUp={offJoy}
          onPointerCancel={offJoy}
        >
          <i style={{ transform: `translate(${stick.x * 30}px, ${stick.y * 30}px)` }} />
        </div>
      )}

      {phase === "reveal" && result && (
        <div className={`mw-reveal ${step >= 2 ? "in" : ""}`}>
          <div className={`mw-verdict ${result.correct ? "ok" : "no"}`}>
            <span className="th">{result.correct ? "حكم صحيح" : "حكم غير صحيح"}</span>
          </div>
          <p className="mw-story">
            <b>السبب الحقيقي: {SRC[c.cause].n}.</b> {c.story}
          </p>
          {step >= 3 && (
            <div className="mw-docs">
              {docs.map((d) => (
                <div key={d.id} className={`k-${d.q.k}`}>
                  <i />
                  <div>
                    <b>
                      {d.q.k === "key"
                        ? "كشف السبب"
                        : d.q.k === "hint"
                          ? "تلميح مفيد"
                          : "لم يغير القرار"}
                    </b>
                    <span>
                      {SRC[d.src].n} · {d.q.t}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {step >= 3 && (
            <p className="mw-calc">
              {result.correct
                ? `10 للسبب، و${TOKENS - result.spent} للعملات المتبقية`
                : "لا نقاط للسبب ولا للعملات المتبقية"}
              {result.noise > 0
                ? `، وخصم ${2 * result.noise} لأسئلة لم تغير القرار.`
                : ". ولم تسأل سؤالا زائدا."}
            </p>
          )}
          {step >= 3 && !result.correct && (
            <p className="mw-calc bad">
              اخترت «{SRC[result.picked].n}»، والسبب الحقيقي «{SRC[c.cause].n}».
            </p>
          )}
          {step >= 3 && result.correct && result.rec !== c.cause && (
            <p className="mw-calc warn">
              حددت السبب صح لكن توصيتك «{SRC[result.rec].fix}» لا تعالجه. الحل هنا:{" "}
              {SRC[c.cause].fix}.
            </p>
          )}
          {step >= 3 && missed.length > 0 && (
            <div className="mw-missed">
              <b>أدلة كانت عندك ولم تشترِها</b>
              {missed.map((m, i) => (
                <p key={i}>
                  {SHORT[m.src]} · {m.q.t}
                  <br />
                  <span>{m.q.a}</span>
                </p>
              ))}
            </div>
          )}
          {step >= 3 && (
            <button className="mw-cta" onClick={() => api.current?.done()}>
              {lastCase ? "اعرض النتيجة النهائية" : "الحالة التالية"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
