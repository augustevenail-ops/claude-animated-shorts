// Three look-dev stills that reuse the same toolbox as the hook (twoTone world material, night grade, finish pass).
import * as THREE from "three";
import { setup, compose, applyPreset, Preset, mat, glow } from "./common";
import { FINISH_NIGHT } from "./finish";
import { GradeParams } from "./grade";
import { WINDOW_JPG } from "./window_img";

const NIGHT2: Preset = {
  lit: [0.32, 0.41, 0.74], shade: [0.055, 0.07, 0.22], lift: [0.015, 0.025, 0.09], lambert: 0.45, sideK: 0.85, term: 0.3, sat: 1.1, bounce: [0, 0, 0],
  charTint: [0.7, 0.78, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.85, 1.0],
  sunCol: "#a8b8ff", sunI: 1.0, fog: "#4a5edc", fogNear: 250, fogFar: 2600, rim: [0.05, 0.08, 0.2],
};
const GRADE: GradeParams = { ky: [0, 0.055, 0.17, 0.42, 0.7, 0.9, 1], sat: [1.05, 1.15, 1.05], tintS: [0.03, -0.004], tintM: [0.015, 0], tintH: [-0.01, 0.008], vig: [0.28, 0.38] };

function box(scene: THREE.Scene, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); scene.add(o); return o;
}
function lamp(scene: THREE.Scene, x: number, y: number, z: number, r: number, light: number, dist: number) {
  const g = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), glow(3.0, 2.0, 1.0)); g.position.set(x, y, z); scene.add(g);
  const pl = new THREE.PointLight("#ffb060", light, dist, 2); pl.position.set(x, y - 0.2, z); scene.add(pl);
}

/** 1. Luxury saloon: warm chandeliers, gold pillars, dark wood, night windows */
export function stillLux(cv: HTMLCanvasElement): Promise<void> {
  return new Promise((resolve) => {
    new THREE.TextureLoader().load(WINDOW_JPG, (tex) => { luxScene(cv, tex); resolve(); });
  });
}
function luxScene(cv: HTMLCanvasElement, winTex: THREE.Texture) {
  const { renderer, scene, cam, sun } = setup(cv, 58);
  winTex.colorSpace = THREE.SRGBColorSpace;
  applyPreset(NIGHT2, scene, sun); sun.castShadow = false; sun.intensity = 0.15;
  scene.background = new THREE.Color("#140c12");
  const carpet = mat("#2c1420"), ceil = mat("#1e1620"), wood = mat("#4a2e1e"), gold = mat("#7a5e2e"), cloth = mat("#efe7d6"), dark = mat("#3a2016");
  box(scene, 16, 0.1, 40, carpet, 0, 0, -16);
  box(scene, 16, 0.1, 40, ceil, 0, 4.4, -16);
  box(scene, 0.2, 4.4, 40, wood, -8, 2.2, -16);
  box(scene, 0.2, 4.4, 40, wood, 8, 2.2, -16);
  box(scene, 16, 4.4, 0.2, wood, 0, 2.2, -36);
  // night windows on the left wall
  // windows: the night outside, a rendered frame of the same sea and ice
  const winM = new THREE.MeshBasicMaterial({ map: winTex, color: new THREE.Color(1.25, 1.2, 1.35), fog: false });
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), winM); w.rotation.y = Math.PI / 2; w.position.set(-7.9, 2.4, -6 - i * 6); scene.add(w); }
  for (const z of [-6, -14, -22, -30]) for (const x of [-6.5, 6.5]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 4.4, 12), gold); c.position.set(x, 2.2, z); scene.add(c);
  }
  for (const [x, z] of [[-2.5, -8], [3, -10], [-2, -18], [3.5, -22]]) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 20), cloth); top.position.set(x, 0.78, z); scene.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.76, 8), dark); leg.position.set(x, 0.38, z); scene.add(leg);
  }
  for (const z of [-10, -22]) lamp(scene, 0, 3.6, z, 0.35, 90, 22);
  for (const z of [-4, -16, -28]) for (const x of [-7.8, 7.8]) lamp(scene, x, 2.8, z, 0.14, 25, 8);
  const strip = glow(0.9, 0.62, 0.3);
  for (const z of [-8, -20]) box(scene, 14, 0.08, 0.3, strip, 0, 4.3, z);
  cam.position.set(0.6, 1.9, 9); cam.lookAt(0.3, 1.9, -12); cam.updateProjectionMatrix();
  compose(renderer, scene, cam, GRADE, 8, 0, {}, FINISH_NIGHT, 0).render();
}

/** 2. Boat deck, listing, people climbing toward a lifeboat */
export function stillClimb(cv: HTMLCanvasElement) {
  const { renderer, scene, cam, sun } = setup(cv, 50);
  applyPreset(NIGHT2, scene, sun); sun.castShadow = false; sun.intensity = 0.8;
  scene.fog = new THREE.Fog(new THREE.Color("#1a2a6a"), 40, 260);
  scene.background = new THREE.Color("#0c1640");
  sun.position.set(-200, 300, 200); sun.target.position.set(0, 0, 0);
  const deck = new THREE.Group(); deck.rotation.z = 0.1; scene.add(deck);
  box(deck, 60, 0.5, 22, mat("#6b5a48"), 0, -0.25, 0);
  box(deck, 60, 1.0, 0.12, mat("#2a2a34"), 0, 0.5, -11);
  const boat = box(deck, 7, 1.3, 2.6, mat("#e4dccb"), 0, 1.6, -4);
  box(deck, 6.6, 0.3, 2.2, mat("#3a2e26"), 0, 2.25, -4);
  for (const x of [-3, 3]) box(deck, 0.2, 2.5, 0.2, mat("#d8d0c0"), x, 3.4, -4);
  const body = mat("#0b0d24");
  const figs: [number, number, boolean, number][] = [
    [-9, 6, true, 0], [-7, 4.5, false, 0.05], [-5.5, 8, true, -0.05], [-4, 3, false, 0.02], [-2.5, 5.5, true, 0],
    [-1, 2, false, 0.08], [2.5, 4, true, -0.02], [5, 7, false, 0], [-11, 9, false, 0.1], [4, 1, true, 0.1],
  ];
  for (const [x, z, arms, lean] of figs) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; deck.add(g);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 4, 8), body); b.position.y = 1.0; g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), body); h.position.y = 1.85; g.add(h);
    if (arms) for (const s of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 6), body);
      a.position.set(s * 0.3, 2.2, 0); a.rotation.z = s * 0.35; g.add(a);
    }
  }
  lamp(deck, -14, 4.5, -2, 0.3, 80, 26); lamp(deck, 12, 4.5, -2, 0.3, 80, 26);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), mat("#0d2280")); sea.rotation.x = -Math.PI / 2; sea.position.y = -6; scene.add(sea);
  cam.position.set(7, 6.5, 30); cam.lookAt(-2, 2.6, -2); cam.updateProjectionMatrix();
  void boat;
  compose(renderer, scene, cam, GRADE, 14, 0, {}, FINISH_NIGHT, 0).render();
}

/** 3. Holographic cutaway: hull outline, zones colour-coded, forward compartments flooding */
export function stillHolo(cv: HTMLCanvasElement) {
  const { renderer, scene, cam } = setup(cv, 34);
  scene.background = new THREE.Color("#02050d");
  const root = new THREE.Group(); root.scale.setScalar(1.8); scene.add(root);
  const lineM = (c: [number, number, number], op: number) => new THREE.LineBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
  const fillM = (c: [number, number, number], op: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: op * 1.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const shape = new THREE.Shape([[-140, 24], [140, 24], [152, 10], [124, -8], [-124, -8], [-140, 6]].map(([x, y]) => new THREE.Vector2(x, y)));
  const hull = new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: false }); hull.translate(0, 0, -0.75);
  root.add(new THREE.LineSegments(new THREE.EdgesGeometry(hull), lineM([0.45, 0.85, 1.2], 0.9)));
  for (const y of [18, 8, -2]) {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-136, y, 0), new THREE.Vector3(148, y, 0)]);
    root.add(new THREE.Line(g, lineM([0.3, 0.55, 0.9], 0.5)));
  }
  // zones: x0, x1, y0, y1, colour
  const zones: [number, number, number, number, [number, number, number]][] = [
    [-20, 70, 8, 18, [1.3, 0.85, 0.3]],   // first class: gold
    [-100, -24, 8, 18, [0.35, 0.6, 1.3]], // family cabins: blue
    [-132, -24, -6, 6, [0.8, 0.85, 1.0]], // third class: pale grey
    [-30, 30, 22, 30, [0.35, 1.2, 0.7]],  // boat deck: green
  ];
  for (const [x0, x1, y0, y1, c] of zones) {
    const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const g = new THREE.BoxGeometry(w, h, 2);
    const m = new THREE.Mesh(g, fillM(c, 0.28)); m.position.set(cx, cy, 0); root.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), lineM(c, 1.0)); e.position.set(cx, cy, 0); root.add(e);
  }
  // third-class gates, in red
  for (const x of [-100, -60, -24]) {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, -6, 1), new THREE.Vector3(x, 6, 1)]);
    root.add(new THREE.Line(g, lineM([1.5, 0.25, 0.2], 1.0)));
  }
  // bow compartments flooding (six forward compartments)
  const flood = new THREE.BoxGeometry(64, 16, 2);
  const fm = new THREE.Mesh(flood, fillM([0.3, 1.1, 1.5], 0.55)); fm.position.set(92, -0.5, 0); root.add(fm);
  root.add(new THREE.LineSegments(new THREE.EdgesGeometry(flood), lineM([0.3, 1.1, 1.5], 1.0)).translateX(92).translateY(-0.5));
  // waterline
  const wl = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-300, -8, 0), new THREE.Vector3(300, -8, 0)]);
  root.add(new THREE.Line(wl, lineM([0.4, 0.7, 1.4], 0.8)));
  cam.position.set(0, 60, 1900); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
  compose(renderer, scene, cam, GRADE, 1950, 0, {}, FINISH_NIGHT, 0).render();
}
