// Shared stage for the 3D storyboard shots: renderer + post chain of the hook, light presets, small props.
import * as THREE from "three";
import { setup, compose, applyPreset, Preset, mat, radialTex, sprite } from "../common";
import { GradeParams, GRADE_DAY2 } from "../grade";
import { FINISH_NIGHT, FINISH_DAY, FinishParams } from "../finish";
import { NOINK } from "../ink";
import { untone } from "../shade";
import { M } from "./rig";

export { THREE, NOINK, untone, mat, M };
export const NIGHT_OUT: Preset = {
  lit: [0.32, 0.41, 0.74], shade: [0.07, 0.085, 0.24], lift: [0.02, 0.03, 0.1], lambert: 0.45, sideK: 0.85, term: 0.3, sat: 1.1, bounce: [0, 0, 0],
  charTint: [0.7, 0.78, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.8, 0.85, 1.0],
  sunCol: "#a8b8ff", sunI: 1.0, fog: "#4a5edc", fogNear: 250, fogFar: 2600, rim: [0.06, 0.09, 0.22],
};
/** interiors lit by lamps: a dim cool base so the practical lights carry the image */
export const INTERIOR: Preset = { ...NIGHT_OUT, lit: [0.5, 0.42, 0.36], shade: [0.1, 0.09, 0.14], lift: [0.03, 0.025, 0.05], rim: [0.04, 0.03, 0.05], fog: "#2a1c18", fogNear: 30, fogFar: 160 };
export const DAY: Preset = {
  lit: [1.45, 1.3, 1.08], shade: [0.42, 0.47, 0.68], lift: [0.06, 0.07, 0.12], lambert: 0.35, sideK: 0.84, term: 0.12, sat: 1.05, bounce: [0.05, 0.035, 0.01],
  charTint: [1, 0.95, 0.9], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.9, 0.92, 1],
  sunCol: "#fff1dc", sunI: 3.2, fog: "#c9d6e8", fogNear: 150, fogFar: 1600, rim: [0.05, 0.06, 0.08],
};
export const G_NIGHT: GradeParams = { ky: [0, 0.055, 0.17, 0.42, 0.7, 0.9, 1], sat: [1.05, 1.15, 1.05], tintS: [0.03, -0.004], tintM: [0.015, 0], tintH: [-0.01, 0.008], vig: [0.28, 0.38] };
export const G_WARM: GradeParams = { ky: [0, 0.06, 0.19, 0.46, 0.74, 0.92, 1], sat: [1.05, 1.15, 1.1], tintS: [0.03, -0.006], tintM: [0, 0.008], tintH: [-0.02, 0.016], vig: [0.3, 0.42] };
export const G_COLD: GradeParams = { ky: [0, 0.05, 0.16, 0.4, 0.68, 0.88, 1], sat: [0.7, 0.75, 0.7], tintS: [0.035, -0.01], tintM: [0.02, -0.006], tintH: [0.01, -0.004], vig: [0.3, 0.45] };
export const G_DAY = GRADE_DAY2;

export const SAFE = 0.84;
export type Stage = ReturnType<typeof stage>;
export function stage(cv: HTMLCanvasElement, P: Preset, fov = 40) {
  const s = setup(cv, fov);
  applyPreset(P, s.scene, s.sun);
  // bleed: the composed frame fills only the central SAFE part of the 9:16 render; the rest is the same scene
  // continuing outwards, so phones that crop the sides (or tablets the top/bottom) still see the whole shot
  const q = new URLSearchParams(location.search), safe = Number(q.get("safe") ?? SAFE);
  s.cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) / safe));
  s.cam.near = 0.05; s.cam.far = 8000; s.cam.updateProjectionMatrix();
  return s;
}
export function sunFrom(s: Stage, dir: THREE.Vector3, target: THREE.Vector3, span: number) {
  s.sun.position.copy(target).addScaledVector(dir.clone().normalize(), span * 2); s.sun.target.position.copy(target);
  const c = s.sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.near = 0.1; c.far = span * 5; c.updateProjectionMatrix();
  s.sun.shadow.bias = -0.0004; s.sun.shadow.normalBias = 0.02;
}
export function finish(s: Stage, grade: GradeParams, focus: number, blur = 1, ink = {}, fin: FinishParams = FINISH_NIGHT) {
  // look 2: richer contrast and colour (deeper shadows, brighter highlights, cooler shadows / warmer lights), more depth blur, more glow
  const look = new URLSearchParams(location.search).get("look");
  // clean images (v2 of the channel look): no film grain, no chromatic fringes, no faded flash-back grade
  if (new URLSearchParams(location.search).get("grain") !== "1") { if (grade === G_FLASH) grade = G_NIGHT; fin = { ...fin, grain: 0, ca: 0, vig: Math.min(fin.vig, 0.42) }; }
  if (look === "2" || look === "3") {
    // 2: deep contrast, rich colour, strong glow and depth blur. 3: same plus a cinematic split (teal shadows, amber lights)
    const k = grade.ky.map((v, i) => i === 0 ? v * 0.45 : i < 3 ? v * 0.7 : i === 3 ? v * 0.96 : i < 6 ? v + (1 - v) * 0.35 : v);
    const sp = look === "3" ? 0.035 : 0.012;
    grade = { ...grade, ky: k, sat: [grade.sat[0] * 1.2, grade.sat[1] * 1.3, grade.sat[2] * 1.15], tintS: [grade.tintS[0] + sp, grade.tintS[1] - sp * 0.6], tintH: [grade.tintH[0] - sp, grade.tintH[1] + sp * 0.8], vig: [grade.vig[0] + 0.15, grade.vig[1] - 0.05] };
    blur *= 1.8; (window as unknown as { __BLOOM: number }).__BLOOM = 1.9;
  }
  const { render, composer } = compose(s.renderer, s.scene, s.cam, grade, focus, blur, { fadeNear: 200, fadeFar: 900, ...ink }, fin, 0.3);
  (window as unknown as { __A: unknown }).__A = { s, render, composer, focus };
  render();
}
export { FINISH_DAY, FINISH_NIGHT };
export const FINISH_COLD: FinishParams = { shadow: [-0.01, 0.006, 0.03], high: [0.0, 0.01, 0.02], vig: 0.5, grain: 0.022, ca: 0.0026 };
export const FINISH_FLASH: FinishParams = { shadow: [0.01, 0.012, 0.03], high: [0.02, 0.014, 0.0], vig: 0.62, grain: 0.01, ca: 0.0045 };
/** flash-back: faded, desaturated, lifted blacks and soft highlights like an old photograph, cool cast */
export const G_FLASH: GradeParams = { ky: [0.07, 0.12, 0.22, 0.43, 0.66, 0.82, 0.9], sat: [0.32, 0.38, 0.4], tintS: [0.02, -0.006], tintM: [0.01, 0.004], tintH: [-0.01, 0.012], vig: [0.32, 0.5] };

// ---------------- light helpers ----------------
const GLOW = radialTex([[0, "rgba(255,255,255,1)"], [0.18, "rgba(255,255,255,0.55)"], [0.5, "rgba(255,255,255,0.12)"], [1, "rgba(255,255,255,0)"]]);
export const glowSprite = (pos: THREE.Vector3, col: [number, number, number], size: number) => sprite(GLOW, new THREE.Color(...col), size, pos);
/** warm practical lamp: point light + hot core + halo sprite */
export function lamp(parent: THREE.Object3D, pos: THREE.Vector3, col: [number, number, number] = [2.2, 1.4, 0.6], power = 1, dist = 14, halo = 1.6, core = 0.07) {
  const l = new THREE.PointLight(new THREE.Color(col[0] * power, col[1] * power, col[2] * power), 1, dist, 1.6); l.position.copy(pos); parent.add(l);
  const c = new THREE.Mesh(new THREE.SphereGeometry(core, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * 2.2, col[1] * 2.2, col[2] * 2.2) })); c.position.copy(pos); c.layers.set(NOINK); parent.add(c);
  if (halo > 0) parent.add(glowSprite(pos, [col[0] * 0.5, col[1] * 0.5, col[2] * 0.5], halo));
  return l;
}
/** storm lantern: brass frame, glass, flame */
export function lantern(parent: THREE.Object3D, pos: THREE.Vector3, power = 1, dist = 10) {
  const g = new THREE.Group(); g.position.copy(pos); parent.add(g);
  const brass = M("#8a6a3a");
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.05, 16), brass); base.position.y = -0.14; g.add(base);
  const topc = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.09, 16), brass); topc.position.y = 0.16; g.add(topc);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6), brass); b.position.set(Math.cos(a) * 0.085, 0, Math.sin(a) * 0.085); g.add(b); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), brass); ring.position.y = 0.24; g.add(ring);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.0, 0.45), transparent: true, opacity: 0.55 })); glass.layers.set(NOINK); g.add(glass);
  lamp(g, new THREE.Vector3(0, 0, 0), [2.4, 1.45, 0.55], power, dist, 1.1, 0.03);
  return g;
}

// ---------------- texture painters ----------------
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1], srgb = true) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t;
}
export const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
export function planks(base: string, line: string, n = 8, rep: [number, number] = [1, 1], seed = 3) {
  const r = rnd(seed);
  return canvasTex(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < n; i++) { const y = (i * 512) / n; g.fillStyle = `rgba(0,0,0,${0.03 + 0.07 * r()})`; g.fillRect(0, y, 512, 512 / n); g.fillStyle = line; g.fillRect(0, y, 512, 2.5);
      for (let k = 0; k < 2; k++) { const x = r() * 512; g.fillRect(x, y, 2.5, 512 / n); } }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + 0.04 * r()})`; g.fillRect(r() * 512, r() * 512, 30 + 90 * r(), 1.5); }
  }, rep);
}
export function plates(base: string, seam: string, rivet: string, rep: [number, number] = [1, 1], rows = 4, cols = 3) {
  const r = rnd(11);
  return canvasTex(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    const ph = 512 / rows, pw = 512 / cols;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * pw + (j % 2) * pw * 0.5;
      g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + 0.05 * r()})`; g.fillRect(x, j * ph, pw, ph);
      g.fillStyle = seam; g.fillRect(x, j * ph, 3, ph); g.fillRect(x - pw, j * ph, 3, ph); g.fillRect(0, j * ph, 512, 3);
      g.fillStyle = rivet; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(x + 8, j * ph + 6 + (k * ph) / 14, 2.2, 0, 7); g.fill(); g.beginPath(); g.arc(x + (k * pw) / 14, j * ph + 8, 2.2, 0, 7); g.fill(); }
    }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(80,40,20,${0.03 + 0.06 * r()})`; g.fillRect(r() * 512, r() * 512, 2 + 4 * r(), 10 + 50 * r()); }
  }, rep);
}
export function box(parent: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, ry = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = true; b.receiveShadow = true; parent.add(b); return b;
}
export function cyl(parent: THREE.Object3D, r1: number, r2: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 20) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; parent.add(b); return b;
}
/** tube between two points (ropes, rails, pipes) */
export function rod(parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, seg = 8) {
  const d = b.clone().sub(a), L = d.length();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m); c.position.copy(a).addScaledVector(d, 0.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.castShadow = true; c.receiveShadow = true; parent.add(c); return c;
}
/** sagging rope through points */
export function rope(parent: THREE.Object3D, pts: THREE.Vector3[], r: number, m: THREE.Material) {
  const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r, 6), m); t.castShadow = true; parent.add(t); return t;
}
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** breath / steam puff: a few soft additive sprites */
const PUFF = radialTex([[0, "rgba(255,255,255,0.6)"], [0.5, "rgba(255,255,255,0.18)"], [1, "rgba(255,255,255,0)"]]);
export function puff(parent: THREE.Object3D, pos: THREE.Vector3, dir: THREE.Vector3, size = 0.25, n = 6, col: [number, number, number] = [0.5, 0.55, 0.7]) {
  for (let i = 0; i < n; i++) { const k = i / n; const s = sprite(PUFF, new THREE.Color(...col).multiplyScalar(1 - k * 0.7), size * (0.6 + 1.6 * k), pos.clone().addScaledVector(dir, k * 0.9 + 0.05).add(v3((Math.random() - 0.5) * 0.08 * k, 0.06 * k, 0)), true); parent.add(s); }
}
/** big soft smoke / fog blobs (normal blending) */
export function haze(parent: THREE.Object3D, pos: THREE.Vector3, col: string, size: number, op = 0.35) {
  const s = sprite(PUFF, new THREE.Color(col), size, pos, false); (s.material as THREE.SpriteMaterial).opacity = op; parent.add(s); return s;
}
export { sprite, radialTex };
