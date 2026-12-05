import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const glow = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);

function sprite() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d")!; const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(120,255,240,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}

export default function StudioBg() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host || !document.documentElement.classList.contains("qz-studio")) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" }); } catch { return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020813");
    scene.fog = new THREE.FogExp2(0x020813, 0.045);
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 0.5, 10);

    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.9;
    scene.add(new THREE.AmbientLight(0x1b4a7a, 1.2));
    const key = new THREE.PointLight(0x40ffe8, 80, 40); key.position.set(-5, 4, 5); scene.add(key);
    const rim = new THREE.PointLight(0x3a8cff, 70, 40); rim.position.set(6, -2, 3); scene.add(rim);

    const world = new THREE.Group(); world.position.set(0, 0.2, -5); scene.add(world);
    const rings: THREE.Mesh[] = [];
    [[4.6, 0.02, 0.6], [6.0, 0.03, 0.4], [7.8, 0.02, 0.25]].forEach(([r, t, k], i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 160), new THREE.MeshBasicMaterial({ color: glow(0.04 * k, 0.8 * k, 0.75 * k) }));
      m.rotation.x = 1.15 - i * 0.05; world.add(m); rings.push(m);
    });
    // truss lights: dashes on a ring
    const N = 72; const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff }), N);
    const dm = new THREE.Object3D(); const dc = new THREE.Color();
    const dashGroup = new THREE.Group(); dashGroup.rotation.x = 1.15; world.add(dashGroup); dashGroup.add(dash);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; dm.position.set(Math.cos(a) * 5.3, Math.sin(a) * 5.3, 0); dm.rotation.z = a + Math.PI / 2; dm.updateMatrix(); dash.setMatrixAt(i, dm.matrix); dash.setColorAt(i, dc.setRGB(0.1, 0.9, 0.85)); }

    // crystals
    const crystals: { g: THREE.Group; s: number; b: THREE.Vector3 }[] = [];
    const geo = new THREE.OctahedronGeometry(1, 0); const edges = new THREE.EdgesGeometry(geo);
    const pos: [number, number, number, number][] = [[-5.6, 2.6, -1, 0.9], [5.8, 1.8, -2, 1.2], [-4.4, -2.8, 0, 0.6], [6.0, -1.9, -1, 0.8], [-7.2, -0.3, -3, 1.4], [7.4, -1, -3, 1.0], [0.4, 4.6, -4, 0.8], [-2.4, 3.9, -2, 0.4]];
    pos.forEach(([x, y, z, s], i) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
      g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x35b8d8, emissive: 0x06384a, metalness: 0.55, roughness: 0.06, flatShading: true, transparent: true, opacity: 0.55, envMapIntensity: 1.3 })));
      g.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: glow(0.15, 0.9, 0.85) })));
      g.userData.o = i; scene.add(g); crystals.push({ g, s: 0.2 + (i % 4) * 0.08, b: g.position.clone() });
    });

    // light shafts
    const shaftMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { c: { value: new THREE.Color(0x2fffe0) } },
      vertexShader: "varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "uniform vec3 c; varying float h; void main(){ gl_FragColor = vec4(c, pow(h,2.2)*0.055); }" });
    const shafts: THREE.Mesh[] = [];
    [[-4.5, 1], [4.5, -1], [0, 0.4]].forEach(([x, d], i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 2.2, 14, 32, 1, true), shaftMat());
      m.position.set(x, 3.5, -2.5); m.rotation.z = (x ? Math.sign(x) * 0.5 : 0); m.userData.d = d as number; m.userData.i = i; scene.add(m); shafts.push(m);
    });

    // floor glow + pulses
    const spr = sprite();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: spr, color: 0x10b8b0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2 + 0.0; floor.position.y = -4.2; scene.add(floor);
    const pulses: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 128), new THREE.MeshBasicMaterial({ color: glow(0.1, 0.7, 0.7), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -4.15; scene.add(m); pulses.push(m); }

    // particles
    const PN = 520; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(PN * 3); const sp = new Float32Array(PN);
    for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - 0.5) * 22; pp[i * 3 + 1] = (Math.random() - 0.5) * 14; pp[i * 3 + 2] = (Math.random() - 0.5) * 12 - 1; sp[i] = 0.15 + Math.random() * 0.5; }
    pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: spr, size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x9ffff2, opacity: 0.9 }));
    scene.add(pts);

    const hero = new THREE.Group(); hero.position.set(0, 0.6, -3.5);
    hero.add(new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x45c8e0, emissive: 0x04303d, metalness: 0.5, roughness: 0.05, flatShading: true, transparent: true, opacity: 0.14, envMapIntensity: 1.1 })));
    hero.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: glow(0.3, 1.1, 1.0) })));
    hero.scale.setScalar(0.001); scene.add(hero);
    const pillarMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {},
      vertexShader: "varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "varying float h; void main(){ gl_FragColor = vec4(0.1,1.0,0.9, pow(h,2.0)*0.17); }" });
    const pillars = new THREE.Group(); pillars.visible = false; world.add(pillars);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12, 2.8, 12, 1, true), pillarMat());
      m.position.set(Math.cos(a) * 6.0, Math.sin(a) * 6.0 * Math.cos(1.4) + 1.3, Math.sin(a) * 6.0 * Math.sin(1.4)); pillars.add(m); }
    let heroT = 0, hadCorrect = 0, tick = 0;
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.5, 0.72); composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const size = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; { const wide = w / h >= 1; pillars.visible = wide; world.position.set(0, wide ? -3.4 : 0.2, wide ? -5 : -5); rings.forEach((m, i) => { m.rotation.x = wide ? 1.4 - i * 0.02 : 1.15 - i * 0.05; }); dashGroup.rotation.x = wide ? 1.4 : 1.15; crystals.forEach((c, i) => { const k = wide ? 1.55 : 1.6; const bx = wide ? pos[i][0] * k : Math.sign(pos[i][0]) * (5.0 + (i % 3) * 0.6); c.b.x = bx; c.g.position.x = bx; }); } camera.position.z = w / h < 1 ? 15 : 10; camera.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(host);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now(); let raf = 0; let mx = 0, my = 0;
    const mv = (e: PointerEvent) => { mx = (e.clientX / window.innerWidth - 0.5); my = (e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("pointermove", mv);
    const flash = () => { bloom.strength = 1.2; };
    window.addEventListener("qz-pulse", flash);
    const col = new THREE.Color();
    const frame = () => {
      const t = (performance.now() - t0) / 1000, dt = 0;
      rings.forEach((m, i) => { m.rotation.z = t * (0.08 + i * 0.05) * (i % 2 ? -1 : 1); });
      dashGroup.rotation.z = t * 0.12;
      for (let i = 0; i < N; i++) { const k = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.35), 3); dash.setColorAt(i, col.setRGB(0.1 * k, 1.0 * k, 0.95 * k)); }
      if (dash.instanceColor) dash.instanceColor.needsUpdate = true;
      crystals.forEach((c, i) => { c.g.rotation.y = t * c.s; c.g.rotation.x = t * c.s * 0.6 + i; c.g.position.y = c.b.y + Math.sin(t * 0.7 + i * 1.7) * 0.28; });
      shafts.forEach((m) => { const mat = m.material as THREE.ShaderMaterial; m.rotation.z = (m.userData.d as number) * (0.45 + Math.sin(t * 0.4 + (m.userData.i as number) * 2) * 0.12); mat.uniforms.c.value.setHex(0x2fffe0); });
      pulses.forEach((m, i) => { const p = ((t * 0.22 + i / 4) % 1); m.scale.setScalar(1 + p * 11); (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.35; });
      const a = pg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < PN; i++) { let y = a.getY(i) + sp[i] * 0.012; if (y > 7) y = -7; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * 0.0016); }
      a.needsUpdate = true;
      camera.position.x += (mx * 1.2 - camera.position.x) * 0.04; camera.position.y += (0.5 - my * 0.8 - camera.position.y) * 0.04; camera.lookAt(0, 0, 0);
      bloom.strength += (0.55 - bloom.strength) * 0.05; void dt;
      if (still || tick++ % 20 === 0) { heroT = document.querySelector(".qz-pcol") ? 1 : document.querySelector(".qz-code") ? 0.62 : 0; const c = document.querySelectorAll('.qz-gt[data-state="correct"]').length; if (c > 0 && hadCorrect === 0) { bloom.strength = 1.3; pulses.forEach((m, i) => { void i; void m; }); } hadCorrect = c; }
      const hs = still ? (heroT ? 2.3 * heroT : 0.001) : hero.scale.x + ((heroT ? 2.3 * heroT : 0.001) - hero.scale.x) * 0.06; hero.scale.setScalar(hs); hero.rotation.y = t * 0.25; hero.rotation.x = 0.4;
      composer.render();
      if (!still) raf = requestAnimationFrame(frame); else raf = window.setTimeout(frame, 5000);
    };
    frame();
    return () => { cancelAnimationFrame(raf); clearTimeout(raf); ro.disconnect(); window.removeEventListener("pointermove", mv); window.removeEventListener("qz-pulse", flash); composer.dispose(); renderer.dispose(); renderer.domElement.remove(); scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); }); };
  }, []);
  return <div ref={ref} className="qz-studio-bg" aria-hidden />;
}
