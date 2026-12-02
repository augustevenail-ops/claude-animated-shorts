// Southampton, 10 April 1912, midday: a dressed quay for the departure crowd shot.
import { THREE, M, NOINK, box, cyl, rod, rope, v3, canvasTex, rnd, haze, mat } from "./env";
import { twoTone } from "../shade";

const phong = (c: string, shin: number, spec: string, o: THREE.MeshPhongMaterialParameters = {}) => twoTone(new THREE.MeshPhongMaterial({ color: c, shininess: shin, specular: new THREE.Color(spec), ...o }));

/** painted sky: blue zenith, milky horizon, fair-weather cumulus with grey-blue bellies, a few high wisps */
export function cloudSky(parent: THREE.Object3D, seed = 3) {
  const t = canvasTex(2048, 1024, (c) => {
    const q = rnd(seed);
    const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4f86c8"); gr.addColorStop(0.55, "#86afdc"); gr.addColorStop(0.9, "#cddcea"); gr.addColorStop(1, "#e6ecf0");
    c.fillStyle = gr; c.fillRect(0, 0, 2048, 512); c.fillStyle = "#e6ecf0"; c.fillRect(0, 512, 2048, 512);
    // high wisps
    for (let i = 0; i < 26; i++) { const x = q() * 2048, y = 60 + q() * 220; c.strokeStyle = `rgba(255,255,255,${0.12 + q() * 0.18})`; c.lineWidth = 6 + q() * 14; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 80, y - 10, x + 160, y + 12, x + 240 + q() * 200, y - 4); c.stroke(); }
    // cumulus: clusters of puffs, shaded underside, brighter tops; smaller and flatter towards the horizon
    const cloudR = (q: () => number, cx: number, cy: number, s: number) => {
      const puffs: [number, number, number][] = [];
      const n = 10 + Math.floor(q() * 10);
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, rx = (q() - 0.5) * 2.2 * s, ry = -Math.sin(a) * q() * 0.8 * s; puffs.push([cx + rx, cy + ry, s * (0.35 + q() * 0.45)]); }
      c.fillStyle = "rgba(190,200,218,0.95)"; for (const [x, y, r] of puffs) { c.beginPath(); c.arc(x, y + r * 0.25, r, 0, 7); c.fill(); }
      c.fillStyle = "rgba(244,246,250,1)"; for (const [x, y, r] of puffs) { c.beginPath(); c.arc(x - r * 0.08, y - r * 0.12, r * 0.92, 0, 7); c.fill(); }
      c.fillStyle = "rgba(255,255,255,1)"; for (const [x, y, r] of puffs) { c.beginPath(); c.arc(x - r * 0.22, y - r * 0.3, r * 0.55, 0, 7); c.fill(); }
      
    };
    for (let i = 0; i < 110; i++) { const y = 330 + q() ** 0.5 * 175, k = (y - 330) / 180; const cx = q() * 2048, sz = 21 * (1.2 - k * 0.7) * (0.5 + q() * 0.7), st = Math.floor(q() * 1e6); for (const off of [0, -2048, 2048]) { const keep = q; let z = st; const rr = () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; void keep; cloudR(rr, cx + off, y, sz); } }
  }, [1, 1]);
  t.wrapS = THREE.RepeatWrapping;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2600, 48, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.layers.set(NOINK); sky.renderOrder = -10; parent.add(sky);
  return sky;
}

/** granite setts, dusty, with darker joints and a few oil stains */
export function settsTex(rep: [number, number]) {
  return canvasTex(1024, 1024, (c) => {
    const q = rnd(12); c.fillStyle = "#4e4a44"; c.fillRect(0, 0, 1024, 1024);
    const rw = 32, rh = 22;
    for (let j = 0; j < 1024 / rh; j++) for (let i = -1; i < 1024 / rw + 1; i++) {
      const x = i * rw + (j % 2) * rw * 0.5 + (q() - 0.5) * 3, y = j * rh, v = 118 + q() * 46, w = q() * 14;
      c.fillStyle = `rgb(${v + w},${v + w * 0.6 - 2},${v - 8})`;
      c.beginPath(); c.roundRect(x + 2, y + 2, rw - 4 + (q() - 0.5) * 4, rh - 4, 5); c.fill();
      c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(x + 5, y + 4, rw - 12, 3);
    }
    for (let i = 0; i < 14; i++) { const x = q() * 1024, y = q() * 1024, r = 20 + q() * 70, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(40,34,28,0.28)"); gr.addColorStop(1, "rgba(40,34,28,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 6000; i++) { c.fillStyle = `rgba(${q() < 0.5 ? "0,0,0" : "255,250,240"},${q() * 0.07})`; c.fillRect(q() * 1024, q() * 1024, 2, 2); }
  }, rep);
}

/** the quay surface with setts, a granite coping, iron bollards with ropes to the ship, rails along the quay */
export function dayQuay(parent: THREE.Object3D, x0: number, x1: number, zEdge: number, h = 4) {
  const g = new THREE.Group(); parent.add(g);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 140), M("#ffffff", { map: settsTex([(x1 - x0) / 8, 140 / 8]) })); top.rotation.x = -Math.PI / 2; top.position.set((x0 + x1) / 2, h, zEdge - 70); top.receiveShadow = true; g.add(top);
  box(g, x1 - x0, h + 6, 1.5, M("#7a746a"), (x0 + x1) / 2, (h - 6) / 2, zEdge - 0.75);
  box(g, x1 - x0, 0.32, 1.1, M("#9a948a"), (x0 + x1) / 2, h + 0.16, zEdge - 0.55); // granite coping
  for (let x = x0 + 5; x < x1; x += 12) {
    const b = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.42, 0], [0.36, 0.5], [0.3, 0.62], [0.42, 0.78], [0.38, 0.86], [0.001, 0.9]].map(([a, y]) => new THREE.Vector2(a, y)), 18), phong("#26262a", 30, "#6a6a70")); b.position.set(x, h, zEdge - 1.3); b.castShadow = true; g.add(b);
  }
  // rails set into the setts (standard gauge), two tracks
  const steel = phong("#7a7874", 80, "#d8d8dc");
  for (const zc of [-37, -41.5]) for (const dz of [-0.7175, 0.7175]) { box(g, x1 - x0, 0.06, 0.08, steel, (x0 + x1) / 2, h + 0.02, zc + dz); box(g, x1 - x0, 0.02, 0.22, M("#3a3632"), (x0 + x1) / 2, h + 0.005, zc + dz); }
  return g;
}

function windowsTex(col: string, floors: number, bays: number, seed: number, sign?: string) {
  return canvasTex(1024, 512, (c) => {
    const q = rnd(seed); c.fillStyle = col; c.fillRect(0, 0, 1024, 512);
    c.strokeStyle = "rgba(40,18,10,0.22)"; c.lineWidth = 1;
    for (let y = 0; y < 512; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); for (let x = (y / 6) % 2 ? 0 : 9; x < 1024; x += 18) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 6); c.stroke(); } }
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${q() < 0.5 ? "30,10,4" : "200,120,80"},${q() * 0.12})`; c.fillRect(q() * 1024, q() * 512, 9 + q() * 20, 6); }
    const fh = 512 / floors, bw = 1024 / bays;
    for (let f = 0; f < floors; f++) {
      c.fillStyle = "#d8cbb4"; c.fillRect(0, f * fh + fh - 10, 1024, 7); // stone string course
      for (let b = 0; b < bays; b++) {
        const x = b * bw + bw * 0.25, y = f * fh + fh * 0.2, w = bw * 0.5, hh = fh * 0.62;
        c.fillStyle = "#e6dccb"; c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, hh + 10, [w / 2 + 5, w / 2 + 5, 2, 2]); c.fill();
        c.fillStyle = f === floors - 1 && b % 3 === 1 ? "#4a5a6a" : "#2a3440"; c.beginPath(); c.roundRect(x, y, w, hh, [w / 2, w / 2, 0, 0]); c.fill();
        c.fillStyle = "rgba(170,200,230,0.35)"; c.fillRect(x + 3, y + hh * 0.35, w * 0.4, hh * 0.6);
        c.strokeStyle = "#e6dccb"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + hh); c.moveTo(x, y + hh * 0.5); c.lineTo(x + w, y + hh * 0.5); c.stroke();
      }
    }
    if (sign) { c.fillStyle = "#1e2a3a"; c.fillRect(220, 6, 584, 54); c.strokeStyle = "#d8c08a"; c.lineWidth = 4; c.strokeRect(226, 12, 572, 42); c.fillStyle = "#f2e6c8"; c.font = "bold 36px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sign, 512, 34); }
  }, [1, 1]);
}
/** brick dock warehouse: arched windows on every floor, stone string courses, slate roof with skylights, chimneys */
export function warehouse(parent: THREE.Object3D, x: number, z: number, w: number, d: number, hgt: number, o: { col?: string; floors?: number; sign?: string; seed?: number; smoke?: boolean; yaw?: number } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.yaw ?? 0; parent.add(g);
  const seed = o.seed ?? 1, floors = o.floors ?? 3, bays = Math.max(3, Math.round(w / 5));
  const front = M("#ffffff", { map: windowsTex(o.col ?? "#8a4a34", floors, bays, seed, o.sign) });
  const sideT = windowsTex(o.col ?? "#8a4a34", floors, Math.max(2, Math.round(d / 5)), seed + 1); const side = M("#ffffff", { map: sideT });
  const plain = M(o.col ?? "#8a4a34");
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), [side, side, plain, plain, front, front]); b.position.y = hgt / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  box(g, w + 0.6, 0.5, d + 0.6, M("#d8cbb4"), 0, hgt + 0.25, 0); // cornice
  const slate = M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = "#4a505c"; c.fillRect(0, 0, 256, 256); const q = rnd(seed + 7); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { c.fillStyle = `rgb(${66 + q() * 18},${72 + q() * 18},${84 + q() * 18})`; c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } }, [w / 6, 2]) });
  const roofH = d * 0.32;
  const shape = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.4, 0), new THREE.Vector2(d / 2 + 0.4, 0), new THREE.Vector2(0, roofH)]);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: w + 0.4, bevelEnabled: false }), slate); roof.rotation.y = Math.PI / 2; roof.position.set(-w / 2 - 0.2, hgt + 0.5, 0); roof.castShadow = true; g.add(roof);
  // skylights along the roof slope, chimneys
  for (let i = 0; i < Math.floor(w / 8); i++) { const sk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 1.6), phong("#8aa0b8", 90, "#ffffff")); sk.position.set(-w / 2 + 4 + i * 8, hgt + 0.5 + roofH * 0.45, d * 0.2); sk.rotation.x = -Math.atan2(roofH, d / 2); g.add(sk); }
  const q = rnd(seed + 3);
  for (let i = 0; i < 2; i++) { const cx = (q() - 0.5) * w * 0.8; box(g, 1.2, 4, 1.2, M(o.col ?? "#8a4a34"), cx, hgt + roofH * 0.5 + 2, -d * 0.1); box(g, 1.5, 0.35, 1.5, M("#d8cbb4"), cx, hgt + roofH * 0.5 + 4.1, -d * 0.1);
    if (o.smoke) for (let k = 0; k < 5; k++) haze(g, v3(cx + k * 2.2, hgt + roofH * 0.5 + 6 + k * 3, -d * 0.1 + k * 0.6), k < 2 ? "#8a8a8e" : "#c4c4c8", 3 + k * 2.4, 0.45 - k * 0.06); }
  // big cargo doors at ground level
  for (let i = 0; i < Math.floor(w / 14); i++) box(g, 3.6, 4.2, 0.2, M("#3a4a3a"), -w / 2 + 7 + i * 14, 2.1, d / 2 + 0.06);
  return g;
}

/** lattice level-luffing dock crane: four braced legs, cab with windows, counterweight, lattice jib */
export function craneHQ(parent: THREE.Object3D, x: number, z: number, h = 22, yaw = 0, luff = 0.45) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const m = phong("#2e3440", 40, "#8a90a0"), thin = 0.06;
  const legs = [[-2.2, -2.2], [2.2, -2.2], [2.2, 2.2], [-2.2, 2.2]];
  const at = (i: number, y: number) => { const k = 1 - (y / h) * 0.45; return v3(legs[i % 4][0] * k, y, legs[i % 4][1] * k); };
  for (let i = 0; i < 4; i++) rod(g, at(i, 0), at(i, h), 0.16, m);
  for (let y = 0; y < h - 0.1; y += 2.4) for (let i = 0; i < 4; i++) { rod(g, at(i, y), at(i + 1, y + 2.4), thin, m); rod(g, at(i + 1, y), at(i, y + 2.4), thin, m); rod(g, at(i, y), at(i + 1, y), thin, m); }
  // cab
  const cab = new THREE.Group(); cab.position.y = h; g.add(cab);
  const cabT = canvasTex(256, 128, (c) => { c.fillStyle = "#5a3a30"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#1a2230"; for (let i = 0; i < 4; i++) c.fillRect(14 + i * 62, 30, 40, 44); c.fillStyle = "rgba(170,200,230,0.4)"; for (let i = 0; i < 4; i++) c.fillRect(16 + i * 62, 32, 14, 40); c.strokeStyle = "rgba(0,0,0,0.25)"; for (let y = 0; y < 128; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); } });
  const cb = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 3.6), M("#ffffff", { map: cabT })); cb.position.y = 1.9; cb.castShadow = true; cab.add(cb);
  box(cab, 5.4, 0.25, 4, M("#2a2a30"), 0, 3.7, 0);
  box(cab, 2.4, 2, 3, M("#3a3a40"), -3.4, 1.4, 0); // counterweight
  // lattice jib: two chords with zig-zag web
  const jl = 26, tip = v3(Math.cos(luff) * jl, 1 + Math.sin(luff) * jl, 0);
  for (const s of [-0.7, 0.7]) { const a = v3(2.2, 1, s), b = tip.clone().setZ(s * 0.3); rod(cab, a, b, 0.12, m); const a2 = v3(2.2, 2.6, s), b2 = tip.clone().add(v3(0, 0.6, s * 0.3 - tip.z)); rod(cab, a2, b2, 0.08, m);
    for (let i = 0; i < 12; i++) { const t0 = i / 12, t1 = (i + 1) / 12; rod(cab, a.clone().lerp(b, t0), a2.clone().lerp(b2, t1), thin, m); } }
  rope(cab, [tip.clone(), tip.clone().add(v3(0, -10, 0)), tip.clone().add(v3(0, -h + 3, 0))], 0.03, M("#1a1a1a"));
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 16, Math.PI * 1.4), m); hook.position.copy(tip).add(v3(0, -h + 2.6, 0)); cab.add(hook);
  rod(cab, v3(0, 3.8, 0), v3(0, 8, 0), 0.12, m); rope(cab, [v3(0, 8, 0), tip.clone().add(v3(0, 0.6, 0))], 0.03, M("#1a1a1a"));
  return g;
}

/** cast-iron gas lamp post */
export function lampPost(parent: THREE.Object3D, x: number, z: number, y0 = 0) {
  const g = new THREE.Group(); g.position.set(x, y0, z); parent.add(g); const m = phong("#1e2422", 40, "#6a7070");
  const base = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.26, 0], [0.24, 0.3], [0.14, 0.5], [0.1, 1.2], [0.08, 3.6], [0.12, 3.7], [0.001, 3.7]].map(([a, b]) => new THREE.Vector2(a, b)), 14), m); g.add(base);
  rod(g, v3(-0.35, 3.3, 0), v3(0.35, 3.3, 0), 0.025, m);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.6, 4, 1), phong("#e8eef0", 90, "#ffffff", { transparent: true, opacity: 0.85 })); head.position.y = 4.0; head.rotation.y = Math.PI / 4; g.add(head);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.32, 4), m); cap.position.y = 4.45; cap.rotation.y = Math.PI / 4; g.add(cap);
  return g;
}
/** steamer trunks, suitcases, hat boxes, crates, barrels and sacks, piled for loading */
export function luggage(parent: THREE.Object3D, x: number, z: number, y0: number, n: number, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, y0, z); parent.add(g); const q = rnd(seed);
  const cols = ["#5a3a24", "#2e3a4a", "#6a2a22", "#4a4a2a", "#7a5a3a", "#3a2a22"];
  let stack: number[] = [];
  for (let i = 0; i < n; i++) {
    const kind = q(), px = (q() - 0.5) * 3.2, pz = (q() - 0.5) * 2.2, slot = Math.round(px * 2) + 10;
    const y = stack[slot] ?? 0; let hh = 0;
    if (kind < 0.4) { const w = 0.9 + q() * 0.3, d = 0.55, hb = 0.55 + q() * 0.15; hh = hb; const c = cols[Math.floor(q() * cols.length)];
      const t = new THREE.Mesh(new THREE.BoxGeometry(w, hb, d), phong(c, 20, "#3a3a3a")); t.position.set(px, y + hb / 2, pz); t.rotation.y = (q() - 0.5) * 0.6; t.castShadow = true; g.add(t);
      for (const sx of [-0.3, 0.3]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.05, hb + 0.01, d + 0.01), M("#2a1e14")); st.position.set(sx * w, 0, 0); t.add(st); }
      const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.04, d + 0.02), phong("#b8923e", 60, "#ffe2a0")); lid.position.y = hb * 0.32; t.add(lid); }
    else if (kind < 0.65) { const w = 0.6 + q() * 0.2, hb = 0.4, d = 0.2; hh = d; const s = new THREE.Mesh(new THREE.BoxGeometry(w, d, hb), phong(cols[Math.floor(q() * cols.length)], 30, "#4a4a4a")); s.position.set(px, y + d / 2, pz); s.rotation.y = q() * 3; s.castShadow = true; g.add(s); }
    else if (kind < 0.75) { hh = 0.3; const hbx = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 16), M(["#e8dcc8", "#c8a0a8", "#a8b8c8"][Math.floor(q() * 3)])); hbx.position.set(px, y + 0.15, pz); g.add(hbx); }
    else if (kind < 0.9) { const s = 0.7 + q() * 0.3; hh = s; const cr = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), M("#ffffff", { map: canvasTex(64, 64, (c) => { c.fillStyle = "#a88a5a"; c.fillRect(0, 0, 64, 64); c.strokeStyle = "#6a4a2a"; c.lineWidth = 4; c.strokeRect(2, 2, 60, 60); c.beginPath(); c.moveTo(2, 2); c.lineTo(62, 62); c.stroke(); for (let k = 1; k < 4; k++) { c.lineWidth = 1; c.beginPath(); c.moveTo(0, k * 16); c.lineTo(64, k * 16); c.stroke(); } }) })); cr.position.set(px, y + s / 2, pz); cr.rotation.y = (q() - 0.5) * 0.4; cr.castShadow = true; g.add(cr); }
    else { hh = 0.9; const br = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.28, 0], [0.34, 0.45], [0.28, 0.9], [0.001, 0.9]].map(([a, b]) => new THREE.Vector2(a, b)), 16), M("#6a4a2a")); br.position.set(px, y, pz); br.castShadow = true; g.add(br);
      for (const hy of [0.12, 0.78]) { const hp = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 4, 18), M("#2a2a2a")); hp.rotation.x = Math.PI / 2; hp.position.set(px, y + hy, pz); g.add(hp); } }
    stack[slot] = y + hh; stack[slot - 1] = Math.max(stack[slot - 1] ?? 0, (y + hh) * 0.5);
  }
  return g;
}
/** wooden goods wagon on the quay rails */
export function wagon(parent: THREE.Object3D, x: number, z: number, y0: number, col = "#5a3a2a", seed = 1) {
  const g = new THREE.Group(); g.position.set(x, y0, z); parent.add(g);
  const t = canvasTex(256, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 128); c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2; for (let i = 0; i < 256; i += 12) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke(); } c.strokeStyle = "#1a1a1a"; c.lineWidth = 6; c.strokeRect(3, 3, 250, 122); c.beginPath(); c.moveTo(3, 3); c.lineTo(128, 125); c.lineTo(253, 3); c.stroke(); c.fillStyle = "#e8e0d0"; c.font = "bold 18px Georgia"; c.fillText("L&SWR " + (1200 + seed * 37), 14, 116); });
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.4, 2.5), M("#ffffff", { map: t })); body.position.y = 2.0; body.castShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 6.5, 24, 1, false, -0.43, 0.86), M("#4a4a4e")); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.rotation.order = "ZYX"; roof.position.y = 3.2 - 3 + 0.05 + 0.3; g.add(roof);
  box(g, 6.6, 0.3, 2.3, M("#1e1e22"), 0, 0.75, 0);
  for (const wx of [-2, 2]) for (const wz of [-0.72, 0.72]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 18), phong("#2a2a2e", 40, "#8a8a8a")); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.45, wz); g.add(w); }
  for (const sx of [-3.35, 3.35]) for (const sz of [-0.7, 0.7]) { const bf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 12), M("#2a2a2e")); bf.rotation.z = Math.PI / 2; bf.position.set(sx, 0.95, sz); g.add(bf); }
  return g;
}
/** flag on a pole */
export function flagPole(parent: THREE.Object3D, x: number, z: number, y0: number, h: number, draw: (c: CanvasRenderingContext2D) => void, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, y0, z); parent.add(g);
  cyl(g, 0.05, 0.08, h, M("#e8e4dc"), 0, h / 2, 0, 8);
  const t = canvasTex(256, 128, draw); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const geo = new THREE.PlaneGeometry(2.4, 1.2, 12, 1); const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 1.2) / 2.4; p.setZ(i, Math.sin(u * 7 + seed) * 0.18 * u); p.setY(i, p.getY(i) - u * 0.15); }
  geo.computeVertexNormals(); const f = new THREE.Mesh(geo, mat("#ffffff", { map: t, side: THREE.DoubleSide })); f.position.set(1.2, h - 0.7, 0); g.add(f);
  return g;
}
/** gulls: little dark birds wheeling in the sky */
export function gulls(parent: THREE.Object3D, c: THREE.Vector3, n: number, spread: number, seed = 1) {
  const q = rnd(seed);
  const t = canvasTex(64, 32, (g) => { g.strokeStyle = "#3a3e48"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(4, 12); g.quadraticCurveTo(18, 2, 32, 16); g.quadraticCurveTo(46, 2, 60, 12); g.stroke(); }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false });
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(m); s.position.set(c.x + (q() - 0.5) * spread, c.y + (q() - 0.5) * spread * 0.4, c.z + (q() - 0.5) * spread); const k = 1.4 + q() * 1.2; s.scale.set(k, k * 0.5, 1); s.layers.set(NOINK); parent.add(s); }
}
