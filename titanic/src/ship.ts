// Procedural RMS Titanic (simplified, cartoon proportions kept close to the real ship):
// 269 m long, 28 m beam, black hull with red bottom and a gold sheer line, white superstructure,
// four buff funnels with black tops (the 4th was a dummy), two masts, lit portholes and windows.
// Local frame: x along the length (bow at +x), y up from the keel, z across (starboard = +z).
import * as THREE from "three";
import { mat } from "./common";

export const L = 269, HALF = L / 2, HULL_H = 20, DRAFT = 10.5, DECK_BOAT = 27.5;
const BUFF = "#d4913c", WHITE = "#efe9dc";

const halfWidth = (x: number) => {
  const mid = 14;
  if (x > 40) { const t = (x - 40) / (HALF - 40); return mid * Math.max(0.03, 1 - t ** 2.1); } // fine bow
  if (x < -70) { const t = (-70 - x) / (HALF - 70); return mid * (0.3 + 0.7 * Math.cos((t * Math.PI) / 2) ** 0.75); } // long smooth run to the rounded counter stern
  return mid;
};
/** keel height at x: the stern bottom sweeps up to the counter */
const keelY = (x: number) => (x < -105 ? ((-105 - x) / (HALF - 105)) ** 2 * 9 : 0);

/** hull side texture: red bottom, black topsides, gold sheer line, porthole rows; emissive map = lit portholes */
function hullTex() {
  const w = 4096, h = 512;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const em = document.createElement("canvas"); em.width = w; em.height = h;
  const g = cv.getContext("2d")!, e = em.getContext("2d")!;
  const yOf = (m: number) => h - (m / HULL_H) * h;
  g.fillStyle = "#7e2630"; g.fillRect(0, 0, w, h); // antifouling red
  { let q = 5; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "200,90,90" : "40,0,20"},${0.05 + 0.06 * rr()})`; g.fillRect(rr() * w, yOf(DRAFT) + rr() * (h - yOf(DRAFT)), 30 + rr() * 140, 2 + rr() * 6); } }
  g.fillStyle = "#1d1e2c"; g.fillRect(0, 0, w, yOf(DRAFT));
  // painted plating: horizontal strakes, staggered butts, faint rivet rows, brushy value variation
  { let q = 3; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "120,130,190" : "0,0,10"},${0.04 + 0.05 * rr()})`; g.fillRect(rr() * w, rr() * yOf(DRAFT), 30 + rr() * 120, 2 + rr() * 5); }
    for (let k = 0; k < 7; k++) { const y = (k / 7) * yOf(DRAFT); g.fillStyle = "rgba(150,160,220,0.10)"; g.fillRect(0, y, w, 2); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, y + 2, w, 2);
      for (let x = (k % 2) * 60; x < w; x += 120) { g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x, y, 2, yOf(DRAFT) / 7); } } }
  g.fillStyle = "#e9e3d6"; g.fillRect(0, yOf(DRAFT) - 3, w, 6); // boot-top line
  g.fillStyle = "#d9a441"; g.fillRect(0, yOf(HULL_H - 0.9), w, 5); // gold sheer line
  e.fillStyle = "#000"; e.fillRect(0, 0, w, h);
  // plating seams (faint)
  g.strokeStyle = "rgba(255,255,255,0.05)"; g.lineWidth = 2;
  for (let x = 0; x < w; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  // porthole rows (D, E, F decks) with a seeded random lit pattern; the very ends stay dark
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const [m, step] of [[18.0, 22], [15.2, 20], [12.6, 26]] as const) {
    for (let x = 140; x < w - 160; x += step) {
      const y = yOf(m);
      g.fillStyle = "#3a3a44"; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
      if (r() < 0.88) { e.fillStyle = "#ffffff"; e.beginPath(); e.arc(x, y, 5, 0, Math.PI * 2); e.fill(); }
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const te = new THREE.CanvasTexture(em); te.colorSpace = THREE.SRGBColorSpace; te.anisotropy = 16;
  return { t, te };
}

/** lofted hull: one closed surface (sides + flat deck top) */
function hullGeo() {
  const NX = 120, NS = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const xs: number[] = [];
  for (let i = 0; i <= NX; i++) { const t = i / NX; xs.push(-HALF + L * (0.5 - 0.5 * Math.cos(Math.PI * t))); } // denser at the ends
  // section: starboard side from keel to deck, then deck across to port, then port side down (ring around z)
  const ring = (x: number) => {
    const hw = halfWidth(x), k = keelY(x), pts: [number, number, number, number][] = []; // y, z, v(0..1 up the side), side flag
    const flare = x > 60 ? 1.0 + 0.05 * ((x - 60) / (HALF - 60)) : 1; // a little bow flare at the top
    for (let j = 0; j <= NS; j++) {
      const t = j / NS, y = k + (HULL_H - k) * t;
      const bilge = Math.pow(Math.min(1, (y - k) / 3.5 + 0.15), 0.35); // rounded bilge
      const fine = x > 40 || x < -95 ? Math.pow(Math.min(1, (y - k) / (HULL_H - k) + 0.05), 0.55) : 1; // V sections at the ends
      pts.push([y, hw * bilge * fine * (1 + (flare - 1) * t), y / HULL_H, 1]);
    }
    return pts;
  };
  const rings = xs.map(ring);
  const nR = rings[0].length;
  // starboard (+z) and port (-z) sides
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    rings.forEach((rg, i) => rg.forEach(([y, z, v]) => { pos.push(xs[i], y, side * z); uv.push((xs[i] + HALF) / L, v); }));
    for (let i = 0; i < NX; i++) for (let j = 0; j < nR - 1; j++) {
      const a = base + i * nR + j, b = a + nR, c = a + 1, d = b + 1;
      if (side > 0) idx.push(a, b, c, c, b, d); else idx.push(a, c, b, c, d, b);
    }
    // bottom strip (keel line) to close
  }
  // deck top
  const base = pos.length / 3;
  rings.forEach((rg, i) => { const [y, z] = rg[nR - 1]; pos.push(xs[i], y, z, xs[i], y, -z); uv.push(0.01, 0.99, 0.01, 0.99); });
  for (let i = 0; i < NX; i++) { const a = base + 2 * i; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  // keel bottom
  const kb = pos.length / 3;
  rings.forEach((rg, i) => { const [y, z] = rg[0]; pos.push(xs[i], y, z, xs[i], y, -z); uv.push(0.5, 0.01, 0.5, 0.01); });
  for (let i = 0; i < NX; i++) { const a = kb + 2 * i; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
  // stern transom cap
  const st = pos.length / 3, r0 = rings[0];
  pos.push(xs[0], HULL_H * 0.6, 0); uv.push(0.001, 0.6);
  r0.forEach(([y, z]) => { pos.push(xs[0], y, z); uv.push(0.001, y / HULL_H); });
  [...r0].reverse().forEach(([y, z]) => { pos.push(xs[0], y, -z); uv.push(0.001, y / HULL_H); });
  const n0 = 2 * r0.length;
  for (let j = 0; j < n0 - 1; j++) idx.push(st, st + 2 + j, st + 1 + j);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** window strip texture for the white superstructure (emissive = lit windows) */
function houseTex(rows: number, len: number) {
  const w = 2048, h = 128 * rows;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const em = document.createElement("canvas"); em.width = w; em.height = h;
  const g = cv.getContext("2d")!, e = em.getContext("2d")!;
  g.fillStyle = WHITE; g.fillRect(0, 0, w, h); e.fillStyle = "#000"; e.fillRect(0, 0, w, h);
  let s = 11 + rows; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const n = Math.round(len / 2.2);
  for (let row = 0; row < rows; row++) {
    g.fillStyle = "#c9c2b3"; g.fillRect(0, row * 128 + 120, w, 8); // deck edge shadow line
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w, y = row * 128 + 40;
      g.fillStyle = "#4a5266"; g.fillRect(x - 0.32 * (w / n), y, 0.64 * (w / n), 48);
      if (r() < 0.82) { e.fillStyle = "#fff"; e.fillRect(x - 0.32 * (w / n), y, 0.64 * (w / n), 48); }
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const te = new THREE.CanvasTexture(em); te.colorSpace = THREE.SRGBColorSpace; te.anisotropy = 16;
  return { t, te };
}

const WARM = new THREE.Color(2.6, 1.75, 0.8); // window glow (HDR: bloom picks it up)

function box(w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z);
  b.castShadow = true; b.receiveShadow = true; return b;
}

/** superstructure block with lit windows on the long sides (box faces: +x,-x,+y,-y,+z,-z) */
function house(len: number, hgt: number, wid: number, rows: number, x: number, y: number) {
  const { t, te } = houseTex(rows, len);
  const side = mat("#ffffff", { map: t, emissiveMap: te, emissive: WARM, emissiveIntensity: 1 });
  const plain = mat(WHITE);
  return box(len, hgt, wid, [plain, plain, plain, plain, side, side], x, y, 0);
}

export function buildTitanic(opts: { lights?: number } = {}) {
  const ship = new THREE.Group();
  const { t, te } = hullTex();
  const hullMat = mat("#ffffff", { map: t, emissiveMap: te, emissive: WARM.clone().multiplyScalar(opts.lights ?? 1), emissiveIntensity: 1, side: THREE.DoubleSide });
  const hull = new THREE.Mesh(hullGeo(), (globalThis as any).HULLDBG ? new THREE.MeshNormalMaterial() : hullMat); hull.castShadow = true; hull.receiveShadow = true;
  ship.add(hull);
  // B deck (white band on top of the hull, set in a little), A deck promenade, boat deck house
  ship.add(house(200, 3.2, 25, 1, -8, HULL_H));
  ship.add(house(178, 3.0, 22, 1, -4, HULL_H + 3.2));
  ship.add(box(186, 0.5, 24.5, mat("#e3dccd"), -4, HULL_H + 6.2, 0)); // boat deck plating overhang
  // deckhouses on the boat deck (officers' quarters forward, gym, entrances)
  ship.add(house(34, 2.6, 12, 1, 52, DECK_BOAT - 0.8));
  ship.add(house(20, 2.6, 10, 1, -20, DECK_BOAT - 0.8));
  ship.add(house(16, 2.6, 10, 1, -62, DECK_BOAT - 0.8));
  // navigating bridge wings (forward end of the boat deck)
  ship.add(box(3, 2.4, 29, mat(WHITE), 70, DECK_BOAT - 0.8, 0));
  // four funnels, raked aft, elliptical, buff with black tops; 4th (dummy) aft
  const fxs = [42, 15, -12, -39];
  for (const fx of fxs) {
    const g = new THREE.CylinderGeometry(3.06, 3.3, 14.8, 28, 1, false); g.scale(1.25, 1, 1);
    const f = new THREE.Group();
    const body = new THREE.Mesh(g, mat(BUFF)); body.position.y = 7.4; body.castShadow = true; body.receiveShadow = true;
    const topG = new THREE.CylinderGeometry(3.0, 3.06, 4.2, 28, 1, true); topG.scale(1.25, 1, 1);
    const top = new THREE.Mesh(topG, mat("#1a1922", { side: THREE.DoubleSide })); top.position.y = 19 - 2.1 + 0.01;
    // flat dark mouth set just below the rim, plus the two steam pipes on the aft side
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(2.7, 28).rotateX(-Math.PI / 2).scale(1.25, 1, 1), new THREE.MeshBasicMaterial({ color: 0x050409 })); mouth.position.y = 18.4; f.add(mouth);

    const band = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.12, 6, 32).rotateX(Math.PI / 2).scale(1.25, 1, 1), mat("#8a5a2a")); band.position.y = 13;
    f.add(body, top, band);
    f.position.set(fx, DECK_BOAT - 0.5, 0); f.rotation.z = THREE.MathUtils.degToRad(5.5);
    ship.add(f);
  }
  // ventilator cowls along the boat deck
  for (let i = 0; i < 10; i++) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2.2, 10), mat(BUFF));
    v.position.set(60 - i * 13 + (i % 2) * 3, DECK_BOAT + 0.6, (i % 2 ? 1 : -1) * 6.5); v.castShadow = true; ship.add(v);
  }
  // masts (fore + main) with a stay line suggestion
  for (const [mx, h] of [[95, 50], [-88, 46]] as const) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, h, 10), mat("#c8a46a"));
    m.position.set(mx, HULL_H + h / 2, 0); m.rotation.z = THREE.MathUtils.degToRad(5); m.castShadow = true; ship.add(m);
  }
  // crow's nest on the foremast
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 1.6, 12), mat(WHITE)); cn.position.set(93.2, HULL_H + 28, 0); ship.add(cn);
  // forecastle and poop raised decks (white rails suggested by thin boxes)
  ship.add(box(36, 1.0, 22, mat("#d9c9a6"), 112, HULL_H, 0));
  ship.add(box(30, 1.0, 20, mat("#d9c9a6"), -118, HULL_H, 0));
  // all 16 wooden lifeboats are already gone (2:15 am): empty Welin davits along the boat deck edges
  const dav = mat("#e8e2d6");
  for (const side of [1, -1]) for (let i = 0; i < 16; i++) {
    const x = 62 - i * 7.6 - (i >= 8 ? 30 : 0);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 2.6, side * 0.4), new THREE.Vector3(0, 3.6, side * 1.6), new THREE.Vector3(0, 3.2, side * 2.4)]);
    const d = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.18, 6), dav); d.position.set(x, DECK_BOAT - 0.3, side * 10.4); ship.add(d);
    const fall = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 4), mat("#c9b48a")); fall.position.set(x, DECK_BOAT + 1.3, side * 12.8); ship.add(fall);
  }
  // white railings: boat deck edge, A deck promenade, poop deck
  const railM = mat("#f2eee6");
  for (const side of [1, -1]) {
    for (const [x0, x1, y, z] of [[-96, 88, DECK_BOAT + 0.9, 12.15], [-96, 88, DECK_BOAT + 0.45, 12.15], [-110, -100, HULL_H + 2.1, 9.8], [-133, -102, HULL_H + 2.1, 9.6]] as const) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.12, 0.12), railM); r.position.set((x0 + x1) / 2, y, side * z); ship.add(r);
    }
    for (let x = -96; x <= 88; x += 3) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), railM); p.position.set(x, DECK_BOAT + 0.45, side * 12.15); ship.add(p); }
  }
  // poop deck rail around the stern
  for (let a = -1.4; a <= 1.4; a += 0.1) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), railM); p.position.set(-120 - 12 * Math.cos(a), HULL_H + 1.6, 9.5 * Math.sin(a)); ship.add(p); }
  // rudder + three propellers (visible once the stern lifts)
  const bronze = mat("#8a6a3a");
  const rud = new THREE.Mesh(new THREE.BoxGeometry(4.6, 12.5, 0.9), mat("#7a2630")); rud.position.set(-HALF + 3.6, 8.4, 0); ship.add(rud);
  const prop = (x: number, y: number, z: number, r: number, n: number) => {
    const p = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.4, r, r * 0.45), bronze);
      bl.position.y = r / 2; const piv = new THREE.Group(); piv.add(bl); piv.rotation.x = (i / n) * Math.PI * 2; p.add(piv);
    }
    const hub = new THREE.Mesh(new THREE.SphereGeometry(r * 0.18, 10, 8), bronze); p.add(hub);
    p.position.set(x, y, z); ship.add(p);
  };
  prop(-HALF + 7.5, 5.2, 0, 2.5, 4); prop(-HALF + 14, 6.5, 9.5, 3.6, 3); prop(-HALF + 14, 6.5, -9.5, 3.6, 3);
  // shafts bossing to the wing props
  for (const z of [9.5, -9.5]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 18, 8).rotateZ(Math.PI / 2), mat("#1b1b20")); s.position.set(-HALF + 22, 6.5, z * 0.85); ship.add(s); }
  ship.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return ship;
}

/** faceted iceberg: noisy icosphere, flattened top, pale ice with blue shade */
export function iceberg(seed: number, size: number, tall = 0.7, col = "#e8f2fb") {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  let s = seed * 7919 + 1; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const bumps = Array.from({ length: 6 }, () => [new THREE.Vector3(r() - 0.5, r() * 0.6, r() - 0.5).normalize(), 0.25 + 0.35 * r()] as const);
  const v = new THREE.Vector3();
  // displacement is a function of the vertex position (the icosphere is non-indexed: shared corners must move together)
  const hsh = (a: THREE.Vector3, k: number) => { const x = Math.sin(a.x * 127.1 + a.y * 311.7 + a.z * 74.7 + seed * 13.1 + k) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.set(Math.round(v.x * 1e4) / 1e4, Math.round(v.y * 1e4) / 1e4, Math.round(v.z * 1e4) / 1e4);
    const h1 = hsh(v, 1), h2 = hsh(v, 2);
    let k = 1 + 0.22 * (h1 - 0.5);
    for (const [d, a] of bumps) k += a * Math.max(0, v.dot(d) - 0.55) * 2;
    v.multiplyScalar(k);
    v.y = v.y > 0 ? Math.min(v.y * tall * 1.6, tall * (1.1 + 0.3 * h2)) : v.y * 0.25; // flat-topped / chopped
    p.setXYZ(i, v.x * size, v.y * size, v.z * size);
  }
  const ng = g; ng.computeVertexNormals(); // facets
  const m = new THREE.Mesh(ng, mat(col, { flatShading: true }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
