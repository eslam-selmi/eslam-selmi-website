import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import envUrl from "@/assets/learn/mw/env.hdr?url";

/** Shared premium 3D hall used by all four learning games.
 *  PBR materials from canvas textures, warm key and fill light, HDRI reflections, AO + bloom + vignette. */

function noise(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true, rep?: [number, number]) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (rep) t.repeat.set(rep[0], rep[1]);
  return t;
}
function woodCanvas(base: [number, number, number], vari: number, seed: number, planks = 1) {
  return (g: CanvasRenderingContext2D) => {
    const r = noise(seed);
    const W = g.canvas.width, H = g.canvas.height;
    for (let p = 0; p < planks; p++) {
      const y0 = (H / planks) * p, hh = H / planks;
      const k = (r() - 0.5) * vari;
      g.fillStyle = `rgb(${base[0] + k},${base[1] + k * 0.8},${base[2] + k * 0.6})`;
      g.fillRect(0, y0, W, hh);
      for (let i = 0; i < 90; i++) {
        const y = y0 + r() * hh, a = 0.05 + r() * 0.12;
        g.strokeStyle = `rgba(40,20,8,${a})`;
        g.lineWidth = 0.6 + r() * 1.8;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= W; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 3 + (r() - 0.5) * 2);
        g.stroke();
      }
      g.fillStyle = "rgba(20,10,4,.5)";
      g.fillRect(0, y0, W, 2);
    }
  };
}

export function makeHall(scene: THREE.Scene, renderer: THREE.WebGLRenderer, small: boolean, who: "suit" | "gulf") {
  void who;
  const anis = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  void anis;
  const mats = {
    oak: new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, woodCanvas([168, 122, 78], 26, 3), true), roughness: 0.5, metalness: 0 }),
    walnut: new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, woodCanvas([92, 58, 36], 22, 7, 8), true, [3, 1]), roughness: 0.42 }),
    carpet: (() => {
      const bump = canvasTex(256, 256, (g) => {
        const r = noise(11);
        g.fillStyle = "#808080";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 9000; i++) {
          const v = 90 + r() * 110;
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(r() * 256, r() * 256, 2, 2);
        }
      }, false, [9, 10]);
      const map = canvasTex(256, 256, (g) => {
        const r = noise(5);
        g.fillStyle = "#4b4f59";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 9000; i++) {
          const v = 55 + r() * 40;
          g.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
          g.fillRect(r() * 256, r() * 256, 2, 2);
        }
      }, true, [9, 10]);
      return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.4, roughness: 0.95 });
    })(),
    wall: new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.92 }),
    ceil: new THREE.MeshStandardMaterial({ color: 0xe9e2d6, roughness: 0.95 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.85 }),
    seat: new THREE.MeshStandardMaterial({ color: 0x2b3446, roughness: 0.85 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xc9a25c, roughness: 0.3, metalness: 0.9 }),
  };
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, shadow = true) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = shadow;
    o.receiveShadow = true;
    scene.add(o);
    return o;
  };
  const bx = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const rb = (w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number) =>
    add(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);

  // room shell: x -6..6, z -6.2..8, h 3.4
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 14.2), mats.carpet);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.9);
  floor.receiveShadow = true;
  scene.add(floor);
  bx(12, 3.4, 0.2, mats.wall, 0, 1.7, -6.2);
  bx(0.2, 3.4, 14.2, mats.wall, -6, 1.7, 0.9);
  bx(0.2, 3.4, 14.2, mats.wall, 6, 1.7, 0.9);
  bx(12, 0.2, 14.2, mats.ceil, 0, 3.5, 0.9);
  // back wall: walnut slats with a warm light strip
  bx(12, 3.4, 0.2, mats.wall, 0, 1.7, 8.1);
  bx(11.4, 3.0, 0.08, mats.walnut, 0, 1.6, 7.95);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.05, 0.06), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  strip.position.set(0, 3.15, 7.9);
  scene.add(strip);
  // skirting and a brass line
  bx(12, 0.12, 0.05, mats.walnut, 0, 0.06, -6.06);
  bx(0.05, 0.12, 14.2, mats.walnut, -5.88, 0.06, 0.9);
  bx(0.05, 0.12, 14.2, mats.walnut, 5.88, 0.06, 0.9);
  bx(0.04, 0.03, 14.2, mats.trim, -5.88, 1.15, 0.9);
  bx(12, 0.03, 0.04, mats.trim, 0, 1.15, -6.08);
  // right wall: big daylight windows
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff3dc).multiplyScalar(1.5) });
  for (let i = 0; i < 4; i++) {
    const z = -4 + i * 3.6;
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.9), winM);
    w.rotation.y = -Math.PI / 2;
    w.position.set(5.79, 1.85, z);
    scene.add(w);
    bx(0.08, 2.0, 2.4, mats.metal, 5.86, 1.85, z);
    bx(0.1, 1.9, 0.05, mats.metal, 5.84, 1.85, z);
    bx(0.1, 0.05, 2.3, mats.metal, 5.84, 1.85, z);
  }
  // ceiling: baffles with warm linear lights
  const lampM = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
  for (const z of [-4, -0.5, 3, 6.5]) {
    bx(8, 0.04, 0.08, mats.walnut, 0, 3.38, z);
    const l = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.03, 0.05), lampM);
    l.position.set(0, 3.355, z);
    scene.add(l);
  }

  // lights: warm window key, cool fill, soft ceiling wash
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x6b5238, 0.7));
  const sun = new THREE.DirectionalLight(0xffe2bd, 3.2);
  sun.position.set(9, 5.5, 2.5);
  sun.target.position.set(-1, 0, 0.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  const sc = sun.shadow.camera;
  sc.left = -10; sc.right = 10; sc.top = 8; sc.bottom = -8; sc.far = 30;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight(0xb9ccff, 0.7);
  fill.position.set(-6, 3, -4);
  scene.add(fill);
  for (const z of [-3.5, 1.5, 6]) {
    const p = new THREE.PointLight(0xffd7a3, small ? 6 : 9, 9, 1.6);
    p.position.set(0, 3.1, z);
    scene.add(p);
  }

  // environment: studio fallback first, then the Poly Haven HDRI for reflections
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  let disposed = false;
  new RGBELoader().load(envUrl, (hdr) => {
    if (disposed) return;
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const rt = pm.fromEquirectangular(hdr);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.55;
    hdr.dispose();
  });

  // furniture: desks (oak top, black steel legs), fabric chairs
  const seats: THREE.Vector3[] = [];
  const phones: THREE.Mesh[] = [];
  const phoneM = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.3, metalness: 0.6 });
  const scrM = new THREE.MeshStandardMaterial({ color: 0x1d2a44, emissive: 0x6aa8ff, emissiveIntensity: 1.3, roughness: 0.2 });
  const rows = [-2.2, 0.4, 3.0];
  const cols = [-3.9, -1.3, 1.3, 3.9];
  rows.forEach((z) =>
    cols.forEach((x, ci) => {
      rb(1.5, 0.05, 0.7, 0.02, mats.oak, x, 0.745, z);
      for (const dx of [-0.68, 0.68]) {
        bx(0.04, 0.72, 0.04, mats.metal, dx + x, 0.36, z - 0.28);
        bx(0.04, 0.72, 0.04, mats.metal, dx + x, 0.36, z + 0.28);
        bx(0.04, 0.04, 0.6, mats.metal, dx + x, 0.12, z);
      }
      rb(0.5, 0.07, 0.5, 0.03, mats.seat, x, 0.46, z + 0.75);
      rb(0.5, 0.5, 0.07, 0.03, mats.seat, x, 0.78, z + 1.0);
      bx(0.04, 0.45, 0.04, mats.metal, x, 0.23, z + 0.75);
      bx(0.4, 0.03, 0.04, mats.metal, x, 0.03, z + 0.75);
      seats.push(new THREE.Vector3(x, 0, z + 0.75));
      // phone on the desk, screen on only when that trainee is distracted
      const ph = rb(0.075, 0.01, 0.15, 0.004, phoneM, x + (ci % 2 ? 0.25 : -0.25), 0.78, z + 0.12);
      ph.rotation.y = 0.35;
      ph.castShadow = false;
      const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.136), scrM.clone());
      sm.rotation.x = -Math.PI / 2;
      sm.position.y = 0.0056;
      ph.add(sm);
      phones.push(sm);
    }),
  );

  // trainer side: lectern and a wall screen on the left wall
  rb(0.9, 1.05, 0.55, 0.03, mats.walnut, -3.5, 0.52, -4.4);
  bx(0.94, 0.03, 0.59, mats.trim, -3.5, 1.06, -4.4);
  const bmat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), bmat);
  screen.rotation.y = Math.PI;
  screen.position.set(0, 1.75, 7.88);
  scene.add(screen);
  bx(3.75, 1.95, 0.06, mats.metal, 0, 1.75, 7.92);
  const setBoard = (draw: (g: CanvasRenderingContext2D) => void) => {
    const t = canvasTex(1024, 512, draw, true);
    bmat.map?.dispose();
    bmat.map = t;
    bmat.needsUpdate = true;
  };

  // plants
  const gl = new GLTFLoader();
  gl.load("/learn/mw/potted_plant_02/potted_plant_02.gltf", (g) => {
    if (disposed) return;
    const box = new THREE.Box3().setFromObject(g.scene);
    const hgt = box.max.y - box.min.y || 1;
    for (const [x, z] of [[5.1, -5.2], [-5.0, 6.8], [5.1, 6.8]] as const) {
      const o = g.scene.clone(true);
      const s = 1.5 / hgt;
      o.scale.setScalar(s);
      o.position.set(x, -box.min.y * s, z);
      o.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      scene.add(o);
    }
  });

  // post-processing
  let composer: EffectComposer | null = null;
  const build = (cam: THREE.Camera, w: number, h: number) => {
    if (small || location.search.includes("nopost")) return null;
    try {
      const cmp = new EffectComposer(renderer);
      cmp.addPass(new RenderPass(scene, cam));
      const ao = new GTAOPass(scene, cam, w, h);
      ao.output = GTAOPass.OUTPUT.Default;
      ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12 });
      cmp.addPass(ao);
      cmp.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.16, 0.5, 1.0));
      cmp.addPass(new OutputPass());
      cmp.addPass(
        new ShaderPass({
          uniforms: { tDiffuse: { value: null } },
          vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
          fragmentShader:
            "uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,1.1);c.rgb*=vec3(1.03,1.0,.95);float d=distance(vUv,vec2(.5));c.rgb*=1.0-smoothstep(.42,.95,d)*.45;gl_FragColor=c;}",
        }),
      );
      cmp.setSize(w, h);
      composer = cmp;
      return cmp;
    } catch {
      return null;
    }
  };
  return {
    seats,
    phones,
    setBoard,
    build,
    get composer() {
      return composer;
    },
    dispose() {
      disposed = true;
      composer?.dispose();
    },
  };
}
