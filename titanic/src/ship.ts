// Procedural RMS Titanic (simplified, cartoon proportions kept close to the real ship):
// 269 m long, 28 m beam, black hull with red bottom and a gold sheer line, white superstructure,
// four buff funnels with black tops (the 4th was a dummy), two masts, lit portholes and windows.
// Local frame: x along the length (bow at +x), y up from the keel, z across (starboard = +z).
import * as THREE from "three";
import { mat } from "./common";

export const L = 269, HALF = L / 2, HULL_H = 20, DRAFT = 10.5, DECK_BOAT = 27.5;
const BUFF = "#ddd0b4", WHITE = "#e4e6ec"; // pale cream funnels and a cool white, as on the night reference

export const halfWidth = (x: number) => {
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
  g.fillStyle = "#231a20"; g.fillRect(0, 0, w, h); // antifouling: reads near black at night, no red
  { let q = 5; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "90,70,80" : "0,0,0"},${0.05 + 0.06 * rr()})`; g.fillRect(rr() * w, yOf(DRAFT) + rr() * (h - yOf(DRAFT)), 30 + rr() * 140, 2 + rr() * 6); } }
  g.fillStyle = "#14151c"; g.fillRect(0, 0, w, yOf(DRAFT));
  // painted plating: horizontal strakes, staggered butts, faint rivet rows, brushy value variation
  { let q = 3; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${rr() < 0.5 ? "120,130,190" : "0,0,10"},${0.04 + 0.05 * rr()})`; g.fillRect(rr() * w, rr() * yOf(DRAFT), 30 + rr() * 120, 2 + rr() * 5); }
    for (let k = 0; k < 7; k++) { const y = (k / 7) * yOf(DRAFT); g.fillStyle = "rgba(150,160,220,0.10)"; g.fillRect(0, y, w, 2); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, y + 2, w, 2);
      for (let x = (k % 2) * 60; x < w; x += 120) { g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x, y, 2, yOf(DRAFT) / 7); } } }
  { const gr = g.createLinearGradient(0, 0, 0, yOf(DRAFT)); gr.addColorStop(0, "rgba(140,160,240,0.16)"); gr.addColorStop(0.5, "rgba(90,100,180,0.05)"); gr.addColorStop(1, "rgba(0,0,0,0.18)");
    g.fillStyle = gr; g.fillRect(0, 0, w, yOf(DRAFT)); } // starlight sheen on the upper plating, darker towards the water
  g.fillStyle = "#5a5c66"; g.fillRect(0, yOf(DRAFT) - 2, w, 4); // boot-top line, dimmed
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
      g.strokeStyle = "#8a8c96"; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5.5, 0, Math.PI * 2); g.stroke(); // brass rim
      if (r() < 0.88) {
        const k = 0.7 + 0.3 * r(), hg = e.createRadialGradient(x, y, 0, x, y, 11); hg.addColorStop(0, `rgba(255,255,255,${0.35 * k})`); hg.addColorStop(1, "rgba(255,255,255,0)");
        e.fillStyle = hg; e.fillRect(x - 11, y - 11, 22, 22); // soft halo on the plating around the glass
        e.fillStyle = `rgb(${255 * k | 0},${255 * k | 0},${255 * k | 0})`; e.beginPath(); e.arc(x, y, 5, 0, Math.PI * 2); e.fill();
      }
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
  const base = pos.length / 3, deckStart = idx.length;
  rings.forEach((rg, i) => { const [y, z] = rg[nR - 1]; pos.push(xs[i], y, z, xs[i], y, -z); uv.push(xs[i] / 24, z / 6, xs[i] / 24, -z / 6); });
  for (let i = 0; i < NX; i++) { const a = base + 2 * i; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const deckEnd = idx.length;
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
  g.addGroup(0, deckStart, 0); g.addGroup(deckStart, deckEnd - deckStart, 1); g.addGroup(deckEnd, idx.length - deckEnd, 0);
  return g;
}

/** teak deck planking (world-scaled, repeating): planks along the ship, caulked seams, staggered butts */
let _plank: THREE.Texture | null = null;
function plankTex() {
  if (_plank) return _plank;
  const w = 1024, h = 256, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d")!;
  g.fillStyle = "#c4a27a"; g.fillRect(0, 0, w, h);
  let q = 17; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const n = 24, ph = h / n;
  for (let k = 0; k < n; k++) {
    const y = k * ph, off = rr() * 200;
    for (let x = -off; x < w; x += 180 + rr() * 60) { g.fillStyle = `rgba(${rr() < 0.5 ? "90,55,25" : "235,205,160"},${0.08 + 0.1 * rr()})`; g.fillRect(x, y, 200, ph); g.fillStyle = "rgba(40,22,10,0.55)"; g.fillRect(x, y, 2, ph); }
    g.fillStyle = "rgba(35,20,10,0.75)"; g.fillRect(0, y, w, 1.6);
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(70,40,15,${0.05 * rr()})`; g.fillRect(rr() * w, rr() * h, 20 + rr() * 60, 1); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  return (_plank = t);
}
const deckMat = () => mat("#ffffff", { map: plankTex() });
/** planked box: wood on top, a plain material on the other faces (box faces: +x,-x,+y,-y,+z,-z) */
function deckBox(w: number, h: number, d: number, side: THREE.Material, x: number, y: number, z: number) {
  const t = plankTex().clone(); t.needsUpdate = true; t.repeat.set(w / 24, d / 6);
  const top = mat("#ffffff", { map: t });
  return box(w, h, d, [side, side, top, side, side, side], x, y, z);
}
/** thin wire between two points (stays, guys, aerial) */
function wire(a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) {
  const d = b.clone().sub(a), len = d.length();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), m);
  c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  c.layers.set(3); // no ink outline: wires stay hair-thin
  return c;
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
      if (r() < 0.82) {
        const gl = e.createRadialGradient(x, y + 24, 0, x, y + 24, 0.9 * (w / n) + 30); gl.addColorStop(0, "rgba(255,255,255,0.22)"); gl.addColorStop(1, "rgba(255,255,255,0)");
        e.fillStyle = gl; e.fillRect(x - 0.9 * (w / n) - 30, row * 128, 1.8 * (w / n) + 60, 128); // light spilling onto the white wall
        e.fillStyle = "#fff"; e.fillRect(x - 0.32 * (w / n), y, 0.64 * (w / n), 48);
      }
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
  const hull = new THREE.Mesh(hullGeo(), (globalThis as any).HULLDBG ? new THREE.MeshNormalMaterial() : [hullMat, deckMat()]); hull.castShadow = true; hull.receiveShadow = true;
  ship.add(hull);
  // B deck (white band on top of the hull, set in a little), A deck promenade, boat deck house
  ship.add(house(200, 3.2, 25, 1, -8, HULL_H));
  ship.add(house(178, 3.0, 22, 1, -4, HULL_H + 3.2));
  ship.add(deckBox(186, 0.5, 24.5, mat("#e3dccd"), -4, HULL_H + 6.2, 0)); // boat deck: planked, overhanging the A deck
  // deckhouses on the boat deck (officers' quarters forward, gym, entrances)
  ship.add(house(34, 2.6, 12, 1, 52, DECK_BOAT - 0.8));
  ship.add(house(20, 2.6, 10, 1, -20, DECK_BOAT - 0.8));
  ship.add(house(16, 2.6, 10, 1, -62, DECK_BOAT - 0.8));
  // navigating bridge wings (forward end of the boat deck)
  ship.add(box(3, 2.4, 29, mat(WHITE), 70, DECK_BOAT - 0.8, 0));
  // four funnels, raked aft, elliptical, buff with black tops; 4th (dummy) aft
  const fxs = [42, 15, -12, -39];
  // funnel paint: lit cream at the foot fading to a dusky cream under the black top (the deck lamps light them from below)
  const fT = (() => { const cv = document.createElement("canvas"); cv.width = 8; cv.height = 256; const g = cv.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#5e5a62"); gr.addColorStop(0.35, "#a39b8c"); gr.addColorStop(0.75, "#e9dcc0"); gr.addColorStop(1, "#fff1d6"); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const fx of fxs) {
    const g = new THREE.CylinderGeometry(3.06, 3.3, 14.8, 28, 1, false); g.scale(1.25, 1, 1);
    const f = new THREE.Group();
    const body = new THREE.Mesh(g, mat("#ffffff", { map: fT })); body.position.y = 7.4; body.castShadow = true; body.receiveShadow = true;
    const topG = new THREE.CylinderGeometry(3.0, 3.06, 4.2, 28, 1, true); topG.scale(1.25, 1, 1);
    const top = new THREE.Mesh(topG, mat("#1a1922", { side: THREE.DoubleSide })); top.position.y = 19 - 2.1 + 0.01;
    // flat dark mouth set just below the rim, plus the two steam pipes on the aft side
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(2.7, 28).rotateX(-Math.PI / 2).scale(1.25, 1, 1), new THREE.MeshBasicMaterial({ color: 0x050409 })); mouth.position.y = 18.4; f.add(mouth);

    const band = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.12, 6, 32).rotateX(Math.PI / 2).scale(1.25, 1, 1), mat("#8a5a2a")); band.position.y = 13;
    f.add(body, top, band);
    f.position.set(fx, DECK_BOAT - 0.5, 0); f.rotation.z = THREE.MathUtils.degToRad(5.5);
    ship.add(f);
  }
  // steam pipes on the aft face of each funnel, and the funnel guys down to the deck edges
  const guyM = mat("#2a2a34");
  for (const fx of fxs) {
    for (const z of [-1.1, 1.1]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 17.5, 8), mat(BUFF)); pipe.position.set(fx - 4.4, DECK_BOAT + 8.2, z); pipe.rotation.z = THREE.MathUtils.degToRad(5.5); ship.add(pipe);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.2, 8), mat("#1a1922")); cap.position.set(fx - 5.2, DECK_BOAT + 16.6, z); ship.add(cap);
    }
    const top = new THREE.Vector3(fx - 1.2, DECK_BOAT + 12.5, 0);
    for (const [dx, z] of [[-9, 11.5], [-9, -11.5], [7, 11.5], [7, -11.5], [-3, 12], [-3, -12]] as const) ship.add(wire(top.clone().setZ(Math.sign(z) * 3.2), new THREE.Vector3(fx + dx, DECK_BOAT + 0.2, z), 0.07, guyM));
  }
  // glass domes over the forward and aft grand staircases, lit from below
  for (const [dx, rx] of [[28.5, 4.2], [-25.5, 3.4]] as const) {
    const base = box(rx * 2.6, 0.9, rx * 2.2, mat(WHITE), dx, DECK_BOAT - 0.4, 0); ship.add(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(rx, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.85), fog: false }));
    dome.scale.set(1.15, 0.45, 0.95); dome.position.set(dx, DECK_BOAT + 0.5, 0); ship.add(dome);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI; const rib = new THREE.Mesh(new THREE.TorusGeometry(rx * 1.0, 0.07, 4, 16, Math.PI), mat("#e8e2d6")); rib.scale.set(1.15, 0.45 / 1.0 * 1.0, 0.95); rib.rotation.y = a; rib.position.set(dx, DECK_BOAT + 0.5, 0); ship.add(rib); }
  }
  // skylights on the deckhouse roofs (warm light through the glass)
  const skyM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.6), fog: false });
  for (const [x, n] of [[52, 5], [-20, 3], [-62, 2], [0, 2]] as const) for (let i = 0; i < n; i++) {
    const sk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 1.6), skyM); sk.position.set(x - (n - 1) * 1.8 + i * 3.6, DECK_BOAT + 2.1, 0); ship.add(sk);
  }
  // deck lamps along the boat deck and the poop (bloom picks them up)
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.3, 1.2), fog: false });
  const haloC = document.createElement("canvas"); haloC.width = haloC.height = 64; { const hg = haloC.getContext("2d")!, gr = hg.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,200,120,0.85)"); gr.addColorStop(0.25, "rgba(255,170,80,0.3)"); gr.addColorStop(1, "rgba(255,140,60,0)"); hg.fillStyle = gr; hg.fillRect(0, 0, 64, 64); }
  const haloT = new THREE.CanvasTexture(haloC); haloT.colorSpace = THREE.SRGBColorSpace;
  const haloM = new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const halo = (x: number, y: number, z: number, k = 3.2) => { const h = new THREE.Sprite(haloM); h.scale.set(k, k, 1); h.position.set(x, y, z); h.layers.set(3); ship.add(h); };
  for (const side of [1, -1]) {
    for (let x = -92; x <= 84; x += 11) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), lampM); l.position.set(x, DECK_BOAT + 2.6, side * 11.6); ship.add(l); halo(x, DECK_BOAT + 2.6, side * 11.6); }
    for (let x = -130; x <= -104; x += 8) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), lampM); l.position.set(x, HULL_H + 3.0, side * 8.8); ship.add(l); halo(x, HULL_H + 3.0, side * 8.8); }
  }
  // warm practical lights: deck lamps and the glow at the funnel feet light the white decks, the funnels from below and the nearby ice
  const warmL = new THREE.Color(1.0, 0.58, 0.24);
  for (const [x, y, z, I] of [[-90, DECK_BOAT + 3, 13, 200], [-66, DECK_BOAT + 3, -13, 200], [-44, DECK_BOAT + 3, 13, 200], [-20, DECK_BOAT + 3, -13, 200], [4, DECK_BOAT + 3, 13, 200], [28, DECK_BOAT + 3, -13, 200], [52, DECK_BOAT + 3, 13, 200], [76, DECK_BOAT + 3, -13, 200],
    [42, DECK_BOAT + 1.5, 0, 210], [15, DECK_BOAT + 1.5, 0, 210], [-12, DECK_BOAT + 1.5, 0, 210], [-39, DECK_BOAT + 1.5, 0, 210],
    [-118, HULL_H + 4, 0, 170], [-100, HULL_H + 4, 12, 120], [60, HULL_H + 3.5, 15, 120], [-30, HULL_H + 3.5, -15, 120]] as const) {
    const pl = new THREE.PointLight(warmL, I, 60, 2); pl.position.set(x, y, z); pl.castShadow = false; ship.add(pl);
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
  // rigging: fore and back stays, shrouds, and the Marconi aerial between the mast heads
  const mastTop = (mx: number, h: number) => new THREE.Vector3(mx - Math.sin(THREE.MathUtils.degToRad(5)) * h, HULL_H + h * Math.cos(THREE.MathUtils.degToRad(5)), 0);
  const fTop = mastTop(95, 50), mT = mastTop(-88, 46), rigM = mat("#33303a");
  ship.add(wire(fTop, new THREE.Vector3(HALF - 1, HULL_H + 1.2, 0), 0.06, rigM));
  ship.add(wire(mT, new THREE.Vector3(-HALF + 2, HULL_H + 1.5, 0), 0.06, rigM));
  for (const z of [-1, 1]) {
    for (const dx of [-4, 0, 4]) ship.add(wire(fTop, new THREE.Vector3(95 + dx, HULL_H + 1.0, z * 10.5), 0.04, rigM));
    for (const dx of [-4, 0, 4]) ship.add(wire(mT, new THREE.Vector3(-88 + dx, HULL_H + 1.0, z * 10.5), 0.04, rigM));
    ship.add(wire(fTop.clone().add(new THREE.Vector3(0, -1.5, z * 0.6)), mT.clone().add(new THREE.Vector3(0, -1.5, z * 0.6)), 0.025, rigM)); // aerial wires
  }
  // name on the stern counter
  {
    const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 256; const g = cv.getContext("2d")!;
    g.fillStyle = "#e8c35a"; g.textAlign = "center"; g.font = "bold 120px Georgia, serif"; g.fillText("TITANIC", 512, 128);
    g.font = "bold 64px Georgia, serif"; g.fillText("LIVERPOOL", 512, 220);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.9), new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false }));
    nm.position.set(-HALF - 0.15, HULL_H - 4, 0); nm.rotation.y = -Math.PI / 2; nm.renderOrder = 2; ship.add(nm);
  }
  // crow's nest on the foremast
  const cn = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 1.6, 12), mat(WHITE)); cn.position.set(93.2, HULL_H + 28, 0); ship.add(cn);
  // forecastle and poop raised decks (white rails suggested by thin boxes)
  ship.add(deckBox(36, 1.0, 22, mat(WHITE), 112, HULL_H, 0));
  ship.add(deckBox(30, 1.0, 20, mat(WHITE), -118, HULL_H, 0));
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
  const rud = new THREE.Mesh(new THREE.BoxGeometry(4.6, 12.5, 0.9), mat("#231a20")); rud.position.set(-HALF + 3.6, 8.4, 0); ship.add(rud);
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
