import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { clone as skClone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { A } from "./ui";
import { sfx, isMuted, setMuted } from "./sfx";
import "./classroom.css";

/** أزمة القاعة: a realistic 3D classroom. Quick decisions, a class energy meter, branching.
 *  Characters: Microsoft Rocketbox (MIT), see public/learn/mw/rb/CREDITS.txt. */

type Opt = { t: string; e: number; l: number; q: 0 | 1 | 2; why: string };
type Ev = { id: string; ref: string; sit: string; opts: Opt[] };
const EVENTS: Record<string, Ev> = {
  e1: {
    id: "e1",
    ref: "لماذا يفقد المتدرب انتباهه",
    sit: "بعد نصف ساعة من الشرح، نصف القاعة ماسك موبايله.",
    opts: [
      { t: "ارفع صوتك وكمل الشرح", e: -15, l: -3, q: 0, why: "المشكلة أنهم يسمعون فقط. الصوت العالي لا يغير ذلك." },
      { t: "اطلب منهم تجربة قصيرة بهدف في جملة واحدة", e: 20, l: 10, q: 2, why: "الجلسة تُبنى حول نشاط لعب. يجربون بأيديهم ثم تحوّل ما حدث إلى درس." },
      { t: "وزع نقاطا لمن يجاوب", e: 8, l: 2, q: 1, why: "نقاط فوق محاضرة كما هي هي تلعيب سطحي. ينتبهون قليلا ولا يتعلمون أكثر." },
    ],
  },
  e2: {
    id: "e2",
    ref: "أركان اللعبة الأربعة",
    sit: "بدأ النشاط، وسألك المتدربون: ما المطلوب بالضبط؟",
    opts: [
      { t: "اكتب الهدف في جملة وثلاث قواعد على السبورة", e: 12, l: 10, q: 2, why: "كل لعبة تحتاج هدفا واضحا وقواعد وحدودا، ويكفي ثلاث قواعد." },
      { t: "اشرح القواعد عشر دقائق", e: -10, l: -2, q: 0, why: "الشرح الطويل يقتل الحماس قبل أن تبدأ اللعبة." },
      { t: "قل لهم: اكتشفوا بأنفسكم", e: -6, l: -3, q: 0, why: "من غير هدف مكتوب تتحول اللعبة إلى ضحك فقط." },
    ],
  },
  e3: {
    id: "e3",
    ref: "التحدي المناسب",
    sit: "فريق متأخر بدأ يحبط، وفريق آخر ينهي كل شيء بسهولة ويمل.",
    opts: [
      { t: "ارفع التحدي قليلا للمتقدم وأعط المتأخر تلميحا", e: 12, l: 10, q: 2, why: "التحدي الأعلى قليلا من المستوى يبقي المتدرب منغمسا. السهل يملّ والصعب يحبط." },
      { t: "اجعل كل شيء أسهل", e: -8, l: -3, q: 0, why: "السهولة تريح المتأخر وتمل المتقدم." },
      { t: "اجعله أصعب على الجميع", e: -14, l: -2, q: 0, why: "الصعب جدا يحبط، والمتأخر ينسحب أولا." },
    ],
  },
  crisis: {
    id: "crisis",
    ref: "الانتماء للفريق",
    sit: "متدرب صوته عال يسيطر على الجميع، والبقية انسحبوا وسكتوا.",
    opts: [
      { t: "قسّم القاعة إلى فرق وأعط كل فريق دورا", e: 18, l: 8, q: 2, why: "الإنسان يتحمس حين يختار ويتقدم وينتمي لفريق. الأدوار تعيد الجميع للعب." },
      { t: "اطلب منه الهدوء أمام الجميع", e: -12, l: -2, q: 0, why: "الإحراج العلني يطفئ القاعة كلها وليس هو فقط." },
      { t: "تجاهله وكمل", e: -10, l: -4, q: 0, why: "التجاهل يترك السيطرة له ويزيد انسحاب الباقين." },
    ],
  },
  win: {
    id: "win",
    ref: "الانتماء للفريق",
    sit: "الترتيب الفردي يحمّس الأقوياء، لكن الأضعف توقف عن المحاولة.",
    opts: [
      { t: "نقاط للفريق وشارة للتقدم الشخصي", e: 16, l: 8, q: 2, why: "الفريق يعطي الانتماء، والتقدم الشخصي يعطي الإحساس بالتقدم." },
      { t: "أبقِ الترتيب الفردي كما هو", e: -10, l: -2, q: 0, why: "الترتيب الفردي يحبط الأضعف ويتركه خارج اللعب." },
      { t: "احذف النقاط كلها", e: -4, l: -2, q: 1, why: "حذف النقاط يزيل الإحباط لكنه يزيل أيضا رد الفعل الفوري الذي يشعرهم بالتقدم." },
    ],
  },
  e5: {
    id: "e5",
    ref: "المراجعة بعد اللعب",
    sit: "انتهت اللعبة، والكل يضحك ويقول: كانت ممتعة. باقي عشر دقائق.",
    opts: [
      { t: "اسأل: ماذا حدث؟ لماذا؟ كيف نستخدمه في العمل؟", e: 6, l: 22, q: 2, why: "المراجعة الطويلة هي التي تحول اللعب إلى تعلم. هذا مكان معظم الوقت." },
      { t: "انتقل للموضوع التالي", e: -2, l: -10, q: 0, why: "من غير مراجعة تبقى اللعبة تسلية ولا يبقى منها درس." },
      { t: "لخص في دقيقتين", e: 0, l: 3, q: 1, why: "ملخص سريع أفضل من لا شيء، لكنه لا يربط ما حدث بعملهم." },
    ],
  },
  e6: {
    id: "e6",
    ref: "اختيار النوع",
    sit: "المدير يطلب: حوّل الدورة كلها إلى ألعاب بشارات.",
    opts: [
      { t: "اسأل: هل المحتوى هو اللعبة؟ وكم جهدا سنبذل؟", e: 4, l: 14, q: 2, why: "السؤالان يحددان النوع: التعلم بالألعاب أو التلعيب أو ألعاب التعلم." },
      { t: "وافق وابدأ بالشارات فورا", e: -4, l: -6, q: 0, why: "الخلط بين الأنواع يصرف المال على النوع الخطأ." },
      { t: "ارفض أي لعبة", e: -6, l: -4, q: 0, why: "الرفض يضيع فرصة مناسبة لبعض أجزاء الدورة." },
    ],
  },
  e7: {
    id: "e7",
    ref: "قياس النجاح",
    sit: "المدير يسأل: كيف نعرف أن الجلسة نجحت؟",
    opts: [
      { t: "اختبار قصير قبل وبعد وملاحظة سلوك في العمل", e: 4, l: 14, q: 2, why: "القياس الحقيقي هو تغير السلوك أو الأداء، لا الرضا." },
      { t: "اسألهم: هل أعجبتكم الجلسة؟", e: 0, l: -4, q: 0, why: "الإعجاب لا يعني أنهم تعلموا." },
      { t: "عدّ النقاط التي جمعوها", e: -2, l: -3, q: 0, why: "النقاط تقيس اللعب، لا تقيس المهارة." },
    ],
  },
};
const NEXT = (id: string, energy: number): string | null =>
  id === "e1" ? "e2" : id === "e2" ? "e3" : id === "e3" ? (energy < 45 ? "crisis" : "win") : id === "crisis" || id === "win" ? "e5" : id === "e5" ? "e6" : id === "e6" ? "e7" : null;
const TIMER = 15;

const RB: Record<string, [string, boolean]> = {
  Business_Male_02: ["m008", true],
  Business_Male_03: ["m020", true],
  Business_Male_05: ["m016", false],
  Male_Adult_19: ["m250", true],
};

function loadChar(name: string): Promise<THREE.Object3D> {
  const [PX, hasOp] = RB[name];
  const tl = new THREE.TextureLoader();
  const T = (f: string, srgb = false) => {
    const t = tl.load(`/learn/mw/rb/${name}/${f}`);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return new Promise((res, rej) =>
    new FBXLoader().load(
      `/learn/mw/rb/${name}/${name}.fbx`,
      (o) => {
        o.traverse((c) => {
          const m = c as THREE.SkinnedMesh;
          if (!m.isMesh) return;
          m.castShadow = true;
          m.frustumCulled = false;
          const mk = (old: THREE.Material) => {
            const n = (old.name || "").toLowerCase();
            const part = n.includes("head") ? "head" : n.includes("keffiyeh") ? "keffiyeh" : "body";
            if (n.includes("opac"))
              return hasOp
                ? new THREE.MeshStandardMaterial({ map: T(`${PX}_body_color.jpg`, true), alphaMap: T(`${PX}_opacity_color.png`), transparent: true, alphaTest: 0.4, roughness: 0.9 })
                : new THREE.MeshStandardMaterial({ visible: false });
            return new THREE.MeshStandardMaterial({ map: T(`${PX}_${part}_color.jpg`, true), normalMap: T(`${PX}_${part}_normal.jpg`), roughness: part === "head" ? 0.55 : 0.68 });
          };
          m.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material);
        });
        o.scale.setScalar(0.01);
        o.updateMatrixWorld(true);
        res(o);
      },
      undefined,
      rej,
    ),
  );
}
const rotW = (b: THREE.Object3D | undefined, axis: THREE.Vector3, ang: number) => {
  if (!b || !b.parent) return;
  const pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.premultiply(pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang)).multiply(pq));
};
function relax(root: THREE.Object3D, hands: "down" | "lap") {
  const aim = (bone: THREE.Object3D | undefined, child: THREE.Object3D | undefined, dir: THREE.Vector3) => {
    if (!bone || !child || !bone.parent) return;
    root.updateMatrixWorld(true);
    const cur = child.getWorldPosition(new THREE.Vector3()).sub(bone.getWorldPosition(new THREE.Vector3())).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(cur, dir.clone().normalize());
    const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));
  };
  const g = (n: string) => root.getObjectByName(n);
  for (const [sd, k] of [["L", 1], ["R", -1]] as const) {
    aim(g(`Bip01_${sd}_UpperArm`), g(`Bip01_${sd}_Forearm`), new THREE.Vector3(k * 0.1, -1, 0.04));
    aim(g(`Bip01_${sd}_Forearm`), g(`Bip01_${sd}_Hand`), hands === "lap" ? new THREE.Vector3(k * 0.1, -0.5, 1) : new THREE.Vector3(k * 0.06, -1, 0.3));
    aim(g(`Bip01_${sd}_Hand`), g(`Bip01_${sd}_Finger2`), new THREE.Vector3(k * 0.03, -1, 0.22));
  }
  root.updateMatrixWorld(true);
}
function seat(root: THREE.Object3D) {
  const X = new THREE.Vector3(1, 0, 0);
  for (const sd of ["L", "R"]) {
    rotW(root.getObjectByName(`Bip01_${sd}_Thigh`), X, -1.45);
    root.updateMatrixWorld(true);
    rotW(root.getObjectByName(`Bip01_${sd}_Calf`), X, 1.5);
    root.updateMatrixWorld(true);
  }
}

function boardTex(line: string) {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#f4f6f8";
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#1d3a6b";
  g.fillRect(0, 0, 1024, 14);
  g.fillStyle = "#0d1c3a";
  g.textAlign = "center";
  g.font = '700 70px "Thmanyah Serif Display","IBM Plex Sans Arabic",serif';
  g.fillText("جلسة التدريب", 512, 150);
  g.fillStyle = "#1fb7ad";
  g.font = '600 52px "IBM Plex Sans Arabic",sans-serif';
  g.fillText(line, 512, 290);
  g.strokeStyle = "#27508f";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(180, 430);
  g.lineTo(400, 380);
  g.lineTo(600, 410);
  g.lineTo(840, 340);
  g.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

type Res = { ev: Ev; opt: Opt; late: boolean };

function World({ who, onEnd }: { who: "suit" | "gulf"; onEnd: (r: Res[], e: number, l: number) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [energy, setEnergy] = useState(55);
  const [learn, setLearn] = useState(0);
  const [evId, setEvId] = useState<string>("e1");
  const [n, setN] = useState(1);
  const [left, setLeft] = useState(TIMER);
  const [fb, setFb] = useState<{ opt: Opt; late: boolean } | null>(null);
  const [fs, setFs] = useState(false);
  const [mute, setMute] = useState(isMuted());
  const [ready, setReady] = useState(false);
  const st = useRef({ energy: 55, learn: 0, res: [] as Res[], board: null as ((s: string) => void) | null });
  const ev = EVENTS[evId];

  useEffect(() => {
    const el = host.current!;
    let dead = false;
    let raf = 0;
    const small = window.innerWidth < 760;
    const renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdfe6ef);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    const cam = new THREE.PerspectiveCamera(58, 1, 0.1, 60);
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.fov = w / h < 1 ? 72 : 50;
      cam.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    const M = (c: number, r = 0.7, m = 0.02) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = scene) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      p.add(o);
      return o;
    };
    // room: x -6..6, z -6.2..8, height 3.4
    const wood = new THREE.MeshStandardMaterial({ color: 0xb98d5e, roughness: 0.55 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 14.2), wood);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0.9);
    floor.receiveShadow = true;
    scene.add(floor);
    const wallM = M(0xece8df, 0.9);
    box(12, 3.4, 0.2, wallM, 0, 1.7, -6.2); // front
    box(12, 3.4, 0.2, wallM, 0, 1.7, 8); // back
    box(0.2, 3.4, 14.2, wallM, -6, 1.7, 0.9); // left
    box(0.2, 3.4, 14.2, wallM, 6, 1.7, 0.9); // right (windows)
    box(12, 0.2, 14.2, M(0xf6f4ef, 0.9), 0, 3.4, 0.9); // ceiling
    box(12, 0.14, 0.12, M(0x1d3a6b, 0.5), 0, 0.07, -6.08); // skirting stripe front
    box(12, 0.9, 0.05, M(0x1d3a6b, 0.6), 0, 0.45, -6.07); // navy dado front
    // windows on the right wall
    for (let i = 0; i < 4; i++) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ color: 0xcfe6ff }));
      w.rotation.y = -Math.PI / 2;
      w.position.set(5.88, 1.9, -4 + i * 3.6);
      scene.add(w);
      box(0.05, 1.6, 2.3, M(0x2a3550, 0.5), 5.86, 1.9, -4 + i * 3.6);
    }
    // ceiling light panels
    for (const z of [-3.5, 0.5, 4.5])
      for (const x of [-3, 3]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        p.position.set(x, 3.28, z);
        scene.add(p);
      }
    scene.add(new THREE.HemisphereLight(0xdfeaff, 0x8a6f52, 0.9));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sun.position.set(-3, 6, 5.5);
    sun.target.position.set(0, 0, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    const sc = sun.shadow.camera;
    sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.far = 24;
    sun.shadow.bias = -0.0004;
    scene.add(sun, sun.target);
    const pl1 = new THREE.PointLight(0xffffff, 18, 12, 1.5);
    pl1.position.set(0, 3, -1);
    scene.add(pl1);
    // whiteboard + screen
    const bmat = new THREE.MeshBasicMaterial({ map: boardTex("") });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.9), bmat);
    board.position.set(0.8, 1.75, -6.05);
    scene.add(board);
    box(4.6, 2.1, 0.06, M(0x9aa5b5, 0.4, 0.5), 0.8, 1.75, -6.1);
    st.current.board = (s: string) => {
      bmat.map?.dispose();
      bmat.map = boardTex(s);
      bmat.needsUpdate = true;
    };
    st.current.board("");
    // trainer desk
    box(1.8, 0.06, 0.8, M(0x8b6a47, 0.5), -3.2, 0.78, -4.9);
    box(1.7, 0.74, 0.7, M(0x6f5538, 0.6), -3.2, 0.37, -4.9);
    // trainee desks and chairs
    const deskM = M(0xd6c6a8, 0.55), legM = M(0x5b6677, 0.4, 0.5), chairM = M(0x24518f, 0.7);
    const seats: THREE.Vector3[] = [];
    const rows = [-2.2, 0.4, 3.0];
    const cols = [-3.9, -1.3, 1.3, 3.9];
    rows.forEach((z) =>
      cols.forEach((x) => {
        box(1.5, 0.05, 0.7, deskM, x, 0.74, z);
        box(0.05, 0.72, 0.6, legM, x - 0.7, 0.36, z);
        box(0.05, 0.72, 0.6, legM, x + 0.7, 0.36, z);
        box(0.5, 0.05, 0.5, chairM, x, 0.46, z + 0.75);
        box(0.5, 0.5, 0.05, chairM, x, 0.75, z + 1.0);
        box(0.04, 0.45, 0.04, legM, x, 0.23, z + 0.75);
        seats.push(new THREE.Vector3(x, 0, z + 0.75));
      }),
    );
    // trainees
    type Tr = { head?: THREE.Object3D; neck?: THREE.Object3D; hq?: THREE.Quaternion; hpq?: THREE.Quaternion; th: number; cur: number };
    const trs: Tr[] = [];
    const names = ["Business_Male_02", "Business_Male_05", "Business_Male_03"];
    let trainer: THREE.Object3D | null = null;
    let tHead: THREE.Object3D | null = null;
    (async () => {
      try {
        const protos = await Promise.all(names.map(loadChar));
        const tp = await loadChar(who === "gulf" ? "Male_Adult_19" : "Business_Male_03");
        if (dead) return;
        seats.forEach((s, i) => {
          const o = skClone(protos[i % 3]) as THREE.Object3D;
          o.updateMatrixWorld(true);
          relax(o, "lap");
          seat(o);
          o.updateMatrixWorld(true);
          const head = o.getObjectByName("Bip01_Head");
          const t: Tr = { head: head ?? undefined, th: 15 + ((i * 37) % 70), cur: 0 };
          if (head && head.parent) {
            t.hq = head.quaternion.clone();
            t.hpq = head.parent.getWorldQuaternion(new THREE.Quaternion());
          }
          const h = new THREE.Group();
          o.position.set(0, -0.4, -0.12);
          h.add(o);
          h.position.set(s.x, 0, s.z);
          h.rotation.y = Math.PI;
          scene.add(h);
          trs.push(t);
        });
        relax(tp, "down");
        const th = tp.getObjectByName("Bip01_Head");
        if (th) tHead = th;
        const g = new THREE.Group();
        g.add(tp);
        g.position.set(-1.7, 0, -4.6);
        g.rotation.y = 0.5;
        scene.add(g);
        trainer = g;
        setReady(true);
      } catch {
        setReady(true);
      }
    })();

    cam.position.set(3.2, 3.3, 7.6);
    const look = new THREE.Vector3(-0.2, 1.3, -3.0);
    const AXX = new THREE.Vector3(1, 0, 0);
    const clock = new THREE.Clock();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, clock.getDelta());
      void dt;
      const e = st.current.energy;
      trs.forEach((tr, i) => {
        if (!tr.head || !tr.hq || !tr.hpq) return;
        const want = e < tr.th ? 0.62 + Math.sin(t * 0.7 + i) * 0.03 : 0.05 + Math.sin(t * 0.9 + i) * 0.03;
        tr.cur += (want - tr.cur) * 0.06;
        const d = tr.hpq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(AXX, tr.cur)).multiply(tr.hpq);
        tr.head.quaternion.copy(tr.hq).premultiply(d);
      });
      if (trainer) trainer.position.y = Math.sin(t * 1.6) * 0.004;
      void tHead;
      const asp = el.clientWidth / Math.max(1, el.clientHeight);
      cam.position.x = (asp < 1 ? 1.4 : 3.4) + Math.sin(t * 0.25) * 0.12;
      cam.position.y = asp < 1 ? 3.1 : 3.2;
      cam.position.z = asp < 1 ? 7.7 : 7.6;
      cam.lookAt(look);
      renderer.render(scene, cam);
    };
    loop();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, [who]);

  // timer
  useEffect(() => {
    if (!ready || fb) return;
    setLeft(TIMER);
    const iv = setInterval(() => setLeft((v) => v - 0.25), 250);
    return () => clearInterval(iv);
  }, [evId, ready, fb]);
  useEffect(() => {
    if (left <= 0 && !fb) choose(null);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    st.current.board?.(ev.ref);
  }, [evId, ev.ref]);
  useEffect(() => {
    const on = () => {
      if (!document.fullscreenElement && !root.current?.classList.contains("pseudo")) setFs(false);
    };
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const choose = (i: number | null) => {
    if (fb) return;
    const late = i === null;
    const opt: Opt = late
      ? { t: "لم تقرر في الوقت", e: -12, l: -5, q: 0, why: "التردد كلف القاعة وقتا. القرار السريع المقبول أفضل من القرار المتأخر." }
      : ev.opts[i!];
    st.current.energy = Math.max(0, Math.min(100, st.current.energy + opt.e));
    st.current.learn = Math.max(0, st.current.learn + opt.l);
    st.current.res.push({ ev, opt, late });
    setEnergy(st.current.energy);
    setLearn(st.current.learn);
    setFb({ opt, late });
    sfx(opt.q === 2 ? "buy" : opt.q === 1 ? "pick" : "deny");
  };
  const next = () => {
    const nx = NEXT(evId, st.current.energy);
    setFb(null);
    if (!nx) {
      onEnd(st.current.res, st.current.energy, st.current.learn);
      return;
    }
    setEvId(nx);
    setN(n + 1);
  };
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
      if (!el.requestFullscreen) throw new Error("x");
      await el.requestFullscreen();
    } catch {
      el.classList.add("pseudo");
    }
    setFs(true);
  };
  const mood = energy >= 70 ? "القاعة متحمسة" : energy >= 45 ? "القاعة منتبهة" : energy >= 25 ? "القاعة تفقد الانتباه" : "القاعة انطفأت";
  return (
    <div ref={root} className={"cr-play" + (fs ? " fs" : "")} dir="rtl">
      <div className="cr-host" ref={host} />
      {!ready && <div className="cr-load">جارٍ تجهيز القاعة</div>}
      <div className="cr-top">
        <div className="cr-chip wide">
          <span>طاقة القاعة · {mood}</span>
          <div className="cr-bar">
            <i className={energy < 30 ? "low" : ""} style={{ width: `${energy}%` }} />
          </div>
        </div>
        <div className="cr-chip">
          <span>التعلّم</span>
          <b>{learn}</b>
        </div>
        <div className="cr-chip">
          <span>القرار</span>
          <b>
            {n} / 7
          </b>
        </div>
      </div>
      <div className="cr-goal">
        <b>هدفك</b>
        <span>أبقِ القاعة منتبهة وحوّل اللعب إلى تعلّم. قرر خلال {TIMER} ثانية.</span>
      </div>
      <button className="cr-fs" onClick={toggleFs}>
        {fs ? "خروج من ملء الشاشة" : "ملء الشاشة"}
      </button>
      <button
        className="cr-mute"
        onClick={() => {
          setMuted(!isMuted());
          setMute(isMuted());
        }}
      >
        {mute ? "الصوت: مغلق" : "الصوت: مفتوح"}
      </button>
      {ready && !fb && (
        <div className="cr-card" key={evId}>
          <div className="cr-time">
            <i style={{ width: `${Math.max(0, (left / TIMER) * 100)}%` }} className={left < 5 ? "low" : ""} />
          </div>
          <span className="cr-ref">الموقف {n} · {ev.ref}</span>
          <p className="cr-sit">{ev.sit}</p>
          <div className="cr-opts">
            {ev.opts.map((o, i) => (
              <button key={i} onClick={() => choose(i)}>
                <b>{["أ", "ب", "ج"][i]}</b>
                {o.t}
              </button>
            ))}
          </div>
        </div>
      )}
      {fb && (
        <div className="cr-card fb">
          <span className={"cr-ref q" + fb.opt.q}>
            {fb.late ? "تأخرت" : fb.opt.q === 2 ? "قرار ممتاز" : fb.opt.q === 1 ? "قرار مقبول" : "قرار ضعيف"} · الطاقة {fb.opt.e > 0 ? "+" : ""}
            {fb.opt.e} · التعلّم {fb.opt.l > 0 ? "+" : ""}
            {fb.opt.l}
          </span>
          <p className="cr-sit">{fb.opt.why}</p>
          <button className="cr-next" onClick={next}>
            {NEXT(evId, energy) ? "الموقف التالي" : "اعرف نتيجتك"}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Classroom() {
  const [phase, setPhase] = useState<"intro" | "play" | "end">("intro");
  const [who, setWho] = useState<"suit" | "gulf">(() => {
    try {
      return localStorage.getItem("mw-char") === "gulf" ? "gulf" : "suit";
    } catch {
      return "suit";
    }
  });
  const [out, setOut] = useState<{ r: Res[]; e: number; l: number } | null>(null);
  const pick = (w: "suit" | "gulf") => {
    setWho(w);
    try {
      localStorage.setItem("mw-char", w);
    } catch {
      /* ignore */
    }
  };
  if (phase === "play")
    return (
      <World
        key={who}
        who={who}
        onEnd={(r, e, l) => {
          setOut({ r, e, l });
          setPhase("end");
          window.scrollTo({ top: 0 });
        }}
      />
    );
  if (phase === "end" && out) {
    const score = out.l + Math.round(out.e / 2);
    const rank = score >= 85 ? "مدرب يقود القاعة" : score >= 55 ? "مدرب واعد" : "مدرب يتعلم من القاعة";
    return (
      <div className="cr-page" dir="rtl">
        <A to="" className="cr-back">الرئيسية</A>
        <span className="cr-kick">نتيجتك</span>
        <h1 className="cr-title th">{rank}</h1>
        <div className="cr-sum">
          <div><span>طاقة القاعة</span><b>{out.e}</b></div>
          <div><span>التعلّم</span><b>{out.l}</b></div>
          <div><span>النقاط</span><b>{score}</b></div>
        </div>
        <h2 className="cr-h2 th">قراراتك وما يقوله الدليل</h2>
        <ol className="cr-list">
          {out.r.map((x, i) => (
            <li key={i} className={"q" + x.opt.q}>
              <span>{x.ev.ref}</span>
              <b>{x.opt.t}</b>
              <p>{x.opt.why}</p>
              {x.opt.q < 2 && !x.late && <em>الأفضل: {x.ev.opts.find((o) => o.q === 2)?.t}</em>}
              {x.late && <em>الأفضل: {x.ev.opts.find((o) => o.q === 2)?.t}</em>}
            </li>
          ))}
        </ol>
        <div className="cr-btns">
          <button className="cr-cta" onClick={() => setPhase("intro")}>العب مرة أخرى</button>
          <A to="guide/read" className="cr-ghost">اقرأ الفصل في الدليل</A>
        </div>
      </div>
    );
  }
  return (
    <div className="cr-page" dir="rtl">
      <A to="" className="cr-back">الرئيسية</A>
      <span className="cr-kick">اللعبة ١ · أزمة القاعة</span>
      <h1 className="cr-title th">أنت المدرب، والقاعة تتفرج عليك</h1>
      <p className="cr-lede">قاعة حقيقية بثلاثة عشر شخصا. تقع مواقف، وعليك أن تقرر بسرعة. كل قرار يرفع طاقة القاعة أو يطفئها، ويقودك إلى موقف مختلف.</p>
      <h2 className="cr-h2 th">كيف تلعب</h2>
      <div className="cr-how">
        <div><b className="th">١</b><h3>اقرأ الموقف</h3><p>يظهر في أسفل الشاشة مع ثلاثة قرارات.</p></div>
        <div><b className="th">٢</b><h3>قرر خلال ١٥ ثانية</h3><p>إن تأخرت يُحسب عليك تردد. راقب شريط طاقة القاعة في الأعلى.</p></div>
        <div><b className="th">٣</b><h3>اعرف السبب</h3><p>بعد كل قرار يشرح لك الدليل لماذا نجح أو فشل. سبعة مواقف فقط.</p></div>
      </div>
      <p className="cr-goal-line">هدفك: أن تنتهي والقاعة منتبهة، وأن يكون ما لعبوه قد تحوّل إلى تعلّم.</p>
      <div className="cr-who">
        <span>اختر شخصيتك</span>
        <button className={who === "suit" ? "on" : ""} onClick={() => pick("suit")}>المدرب بالبدلة</button>
        <button className={who === "gulf" ? "on" : ""} onClick={() => pick("gulf")}>المدرب بالزي الخليجي</button>
      </div>
      <button className="cr-cta" onClick={() => { setPhase("play"); window.scrollTo({ top: 0 }); }}>ادخل القاعة</button>
    </div>
  );
}
