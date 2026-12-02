// Close-range icebergs in the look of the opening drone shot: many small facets, snow-white tops,
// pale-blue cliffs, a turquoise band at the waterline and a glow of submerged ice around the foot.
import { THREE, NOINK, mat, radialTex } from "./env";

const hash = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function vnoise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x: number, y: number, s: number) => vnoise(x, y, s) * 0.55 + vnoise(x * 2.3, y * 2.3, s + 9) * 0.3 + vnoise(x * 5.1, y * 5.1, s + 17) * 0.15;

export type BergOpts = { bright?: number; glow?: number; foam?: boolean; skirt?: boolean; res?: number };
/** R: radius (m), Hh: height above water (m). Origin at the waterline centre. */
export function bergHQ(seed: number, R: number, Hh: number, o: BergOpts = {}) {
  const g = new THREE.Group();
  let st = seed * 7919 + 3; const r = () => { st = (st * 16807) % 2147483647; return st / 2147483647; };
  const peaks = Array.from({ length: 5 }, (_, i) => [(r() - 0.5) * (i ? 1.1 : 0.4), (r() - 0.5) * (i ? 1.1 : 0.4), i ? 0.45 + 0.5 * r() : 1.0, 0.22 + 0.28 * r()]);
  const k = o.res ?? 1, NR = Math.round(26 * k), NA = Math.round(72 * k);
  const P = (ri: number, ai: number) => {
    const rr = 1 - Math.pow(1 - ri / NR, 1.5), a = (ai / NA) * Math.PI * 2 + (ri % 2) * (Math.PI / NA);
    const wob = 1 + 0.22 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 7 + seed * 2) + 0.12 * (fbm(Math.cos(a) * 2 + seed, Math.sin(a) * 2, seed) - 0.5);
    const x = Math.cos(a) * rr * wob, z = Math.sin(a) * rr * wob;
    let h = 0; for (const [px, pz, ph, pw] of peaks) h = Math.max(h, ph * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (pw * pw)));
    h = Math.max(h, 0.42 * (1 - rr * rr));
    // terraces: flat shelves broken by short cliffs, like calved tabular ice
    const n = fbm(x * 3 + 5, z * 3 - 2, seed); h = h * 0.75 + 0.25 * Math.round(h * 5 + n * 1.2) / 5;
    const cliff = 1 - Math.pow(rr, 7);
    const y = (h * cliff + 0.07 * (fbm(x * 9, z * 9, seed + 3) - 0.5)) * Hh - (rr > 0.97 ? Hh * 0.18 : 0);
    const dent = 1 + (0.08 + 0.22 * rr ** 6) * (fbm(x * 6 + 1, z * 6 + 4, seed + 5) - 0.5) + 0.06 * rr ** 8 * (fbm(a * 9, y / Hh * 4, seed + 8) - 0.5);
    return new THREE.Vector3(x * R * dent, y, z * R * dent);
  };
  const pos: number[] = [], col: number[] = [];
  const snow = new THREE.Color("#f6faff"), ice = new THREE.Color("#cfe2f8"), deep = new THREE.Color("#8fc6e6"), cut = new THREE.Color("#b8d4f2");
  const tmp = new THREE.Color(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3();
  for (let ri = 0; ri < NR; ri++) for (let ai = 0; ai < NA; ai++) {
    const a = P(ri, ai), b = P(ri, ai + 1), c = P(ri + 1, ai), d = P(ri + 1, ai + 1);
    for (const [ti, t] of [[a, c, b], [b, c, d]].entries()) {
      e1.subVectors(t[1], t[0]); e2.subVectors(t[2], t[0]); nrm.crossVectors(e1, e2).normalize(); if (nrm.y < 0) nrm.negate();
      const yc = (t[0].y + t[1].y + t[2].y) / 3 / Hh, jit = (hash(ri * 2 + ti, ai, seed) - 0.5) * 0.08;
      if (nrm.y > 0.75) tmp.copy(snow); else tmp.copy(ice).lerp(cut, Math.max(0, 0.6 - nrm.y));
      if (yc < 0.22) tmp.lerp(deep, Math.min(1, (0.22 - yc) / 0.22) * 0.8);
      tmp.offsetHSL(0, 0, jit);
      for (const v of t) { pos.push(v.x, v.y, v.z); col.push(tmp.r, tmp.g, tmp.b); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const B = o.bright ?? 1, G = o.glow ?? 1;
  const m = new THREE.Mesh(geo, mat(new THREE.Color(B, B, B), { flatShading: true, side: THREE.DoubleSide, vertexColors: true, emissive: new THREE.Color(0.05 * G, 0.085 * G, 0.19 * G) }));
  m.castShadow = true; m.receiveShadow = true; g.add(m);
  // submerged ice: turquoise glow spreading under the surface round the foot
  if (o.skirt !== false) {
    const aq = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTex([[0, "rgba(255,255,255,0.9)"], [0.62, "rgba(255,255,255,0.6)"], [1, "rgba(255,255,255,0)"]]), transparent: true, depthWrite: false, color: new THREE.Color(0.08, 0.42, 0.55), opacity: 0.6 }));
    aq.scale.set(R * 1.45, 1, R * 1.45); aq.position.y = 0.12; aq.layers.set(NOINK); aq.renderOrder = 2; g.add(aq);
  }
  if (o.foam !== false) {
    const fm = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.08, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTex([[0, "rgba(255,255,255,0)"], [0.8, "rgba(255,255,255,0.55)"], [0.9, "rgba(255,255,255,0.35)"], [1, "rgba(255,255,255,0)"]]), transparent: true, depthWrite: false, color: new THREE.Color(0.7, 0.8, 1.0) }));
    fm.scale.set(R, 1, R); fm.position.y = 0.2; fm.layers.set(NOINK); fm.renderOrder = 3; g.add(fm);
  }
  return g;
}
/** small floating chunks (growlers) and slush round a berg */
export function growlers(parent: THREE.Object3D, cx: number, cz: number, R: number, n: number, seed = 5) {
  let st = seed * 48271 + 11; const r = () => { st = (st * 16807) % 2147483647; return st / 2147483647; };
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = R * (1.05 + r() * 0.9), s = R * (0.03 + r() * r() * 0.12);
    const b = bergHQ(seed * 100 + i, s, s * (0.5 + r() * 0.5), { res: 0.35, foam: false, skirt: r() < 0.5 });
    b.position.set(cx + Math.cos(a) * d, -s * 0.05, cz + Math.sin(a) * d); b.rotation.y = r() * 6.3; parent.add(b);
  }
}
export function bergAtHQ(x: number, z: number, R: number, H: number, seed = 77, o: BergOpts = {}) { const b = bergHQ(seed, R, H, o); b.position.set(x, -H * 0.06, z); return b; }
