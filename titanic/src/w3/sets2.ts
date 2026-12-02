// More sets: hull close-up with real portholes, quays (day and night), cutaway, bridge, boiler room, corridor, gate,
// boat deck. All in local metres near the origin; the shots place the camera.
import { THREE, M, NOINK, box, cyl, rod, rope, v3, lantern, lamp, plates, planks, canvasTex, rnd, glowSprite, haze } from "./env";
import { lifeboat } from "../hook3d";

const glowM = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

/** a stretch of hull side: black riveted topsides, white band, gold line, rows of brass-rimmed lit portholes.
 *  Runs along x from x0 to x1, outer face toward +z at z = 0, waterline at y = 0. */
export function hullWall(parent: THREE.Object3D, x0: number, x1: number, opts: { lit?: number; inside?: THREE.Texture; insideAt?: THREE.Vector3; top?: number } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const L = x1 - x0, top = opts.top ?? 20;
  const black = M("#ffffff", { map: plates("#1d1e25", "#0c0c10", "#34353e", [L / 12, 3], 4, 3) });
  const red = M("#ffffff", { map: plates("#7a2a22", "#4a160f", "#8a3a30", [L / 12, 1.5], 4, 3) });
  box(g, L, top - 1, 0.6, black, (x0 + x1) / 2, (top - 1) / 2 + 0.5, -0.3);
  box(g, L, 6, 0.6, red, (x0 + x1) / 2, -2.5, -0.3);
  box(g, L, 0.12, 0.05, M("#c9a24a"), (x0 + x1) / 2, top - 2.2, 0.02);
  box(g, L, 3.2, 0.6, M("#ecebe6"), (x0 + x1) / 2, top + 1.6, -0.3);
  const brass = M("#b08a48"), r = rnd(5);
  const rows = [3.0, 5.6, 8.2, 10.8, 13.4, 16.0];
  for (const y of rows) for (let x = x0 + 1; x < x1 - 0.5; x += 1.6 + (y > 12 ? 0.6 : 0)) {
    const on = r() < (opts.lit ?? 0.75);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 24), brass); rim.position.set(x, y, 0.03); g.add(rim);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), on ? glowM(2.6 + r(), 1.6 + 0.4 * r(), 0.7) : M("#0a0c16")); gl.position.set(x, y, 0.01); gl.layers.set(NOINK); g.add(gl);
    if (on) g.add(glowSprite(v3(x, y, 0.1), [0.55, 0.33, 0.14], 1.0));
  }
  // one porthole with the saloon inside (for the dive in P05)
  if (opts.inside && opts.insideAt) { const p = opts.insideAt;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 24), brass); rim.position.set(p.x, p.y, 0.035); g.add(rim);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.205, 40), new THREE.MeshBasicMaterial({ map: opts.inside, color: new THREE.Color(1.25, 1.2, 1.1) })); gl.position.set(p.x, p.y, 0.025); gl.layers.set(NOINK); g.add(gl); }
  return g;
}

// ---------------- Southampton quay, 10 April 1912, midday ----------------
export function quay(parent: THREE.Object3D, x0: number, x1: number, zEdge: number, h = 4) {
  const g = new THREE.Group(); parent.add(g);
  const stone = M("#ffffff", { map: canvasTex(512, 512, (c) => { c.fillStyle = "#8f8a80"; c.fillRect(0, 0, 512, 512); const r = rnd(9); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { c.fillStyle = `rgb(${120 + r() * 40},${116 + r() * 36},${106 + r() * 30})`; c.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } }, [(x1 - x0) / 8, 10]) });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 80), stone); top.rotation.x = -Math.PI / 2; top.position.set((x0 + x1) / 2, h, zEdge - 40); top.receiveShadow = true; g.add(top);
  box(g, x1 - x0, h + 6, 1.5, M("#6e6a62"), (x0 + x1) / 2, (h - 6) / 2, zEdge - 0.75);
  box(g, x1 - x0, 0.3, 0.6, M("#3a3634"), (x0 + x1) / 2, h + 0.15, zEdge - 0.3);
  for (let x = x0 + 5; x < x1; x += 14) { cyl(g, 0.35, 0.42, 0.8, M("#2a2a2e"), x, h + 0.4, zEdge - 1.2, 12); }
  return g;
}
export function shed(parent: THREE.Object3D, x: number, z: number, w: number, d: number, hgt: number, col = "#8a5a44") {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const brick = M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); c.strokeStyle = "rgba(40,20,10,0.35)"; for (let j = 0; j < 32; j++) { c.beginPath(); c.moveTo(0, j * 8); c.lineTo(256, j * 8); c.stroke(); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 32 + (j % 2) * 16, j * 8); c.lineTo(i * 32 + (j % 2) * 16, j * 8 + 8); c.stroke(); } }
    c.fillStyle = "#2a2a34"; for (let i = 0; i < 4; i++) c.fillRect(20 + i * 60, 60, 30, 70); }, [w / 10, hgt / 8]) });
  box(g, w, hgt, d, brick, 0, hgt / 2, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.62, d * 0.62, w, 3, 1), M("#4a4e58")); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, 0.45); roof.position.y = hgt + d * 0.12; g.add(roof);
  return g;
}
/** lattice dock crane */
export function crane(parent: THREE.Object3D, x: number, z: number, h = 22, yaw = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
  const m = M("#3a3e48");
  for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) rod(g, v3(a, 0, b), v3(a * 0.5, h, b * 0.5), 0.15, m);
  for (let y = 2; y < h; y += 2.5) { const k = 1 - (y / h) * 0.5; for (const [a, b, c, d] of [[-2, -2, 2, 2], [2, -2, -2, 2]]) rod(g, v3(a * k, y, b * k), v3(c * k, y + 2.5, d * k), 0.06, m); }
  box(g, 3, 3, 3, M("#5a4036"), 0, h + 1.5, 0);
  rod(g, v3(0, h + 2, 0), v3(16, h + 9, 0), 0.25, m); rod(g, v3(0, h + 2.5, 0.6), v3(16, h + 9, 0), 0.08, m); rod(g, v3(0, h + 2.5, -0.6), v3(16, h + 9, 0), 0.08, m);
  rope(g, [v3(16, h + 9, 0), v3(16, h + 1, 0), v3(16, h - 6, 0)], 0.03, M("#202020"));
  return g;
}

// ---------------- night quay with gangway (flash-back) ----------------
export function nightDock(parent: THREE.Object3D) {
  const g = new THREE.Group(); parent.add(g);
  const cob = M("#ffffff", { map: canvasTex(512, 512, (c) => { c.fillStyle = "#3a3c48"; c.fillRect(0, 0, 512, 512); const r = rnd(4); for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { c.fillStyle = `rgb(${50 + r() * 30},${52 + r() * 30},${64 + r() * 34})`; c.beginPath(); c.ellipse(i * 26 + (j % 2) * 13 + 13, j * 26 + 13, 11, 10, 0, 0, 7); c.fill(); } }, [16, 16]), shininess: 40 } as THREE.MeshLambertMaterialParameters);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), cob); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, 18); fl.receiveShadow = true; g.add(fl);
  // the hull rises at z = -2 (the quay edge), portholes lit
  const hw = new THREE.Group(); hw.position.set(0, -4, -2.5); g.add(hw); hullWall(hw, -40, 40, { lit: 0.5 });
  box(g, 80, 1, 2.5, M("#2a2a30"), 0, -0.5, -1.25);
  // gangway: from a shell door in the hull (y 6) down to the quay at z 9, with hand ropes on stanchions
  const A = v3(-2, 6.2, -2.2), B = v3(-2, 0.15, 9), dir = B.clone().sub(A), L = dir.length();
  const gw = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, L), M("#ffffff", { map: planks("#6a5a48", "#2a2018", 16, [1, 4]) })); gw.position.copy(A).addScaledVector(dir, 0.5); gw.lookAt(B); g.add(gw);
  for (const sx of [-0.72, 0.72]) { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 8; i++) { const p = A.clone().addScaledVector(dir, i / 8).add(v3(sx, 0, 0)); rod(g, p, p.clone().add(v3(0, 1.0, 0)), 0.025, M("#d9d4c8")); pts.push(p.clone().add(v3(0, 1.0 - 0.06 * Math.sin((i / 8) * Math.PI * 8), 0))); } rope(g, pts, 0.025, M("#c9b48a")); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.3), glowM(1.8, 1.25, 0.6)); door.position.set(-2, 7.3, -2.18); door.layers.set(NOINK); g.add(door); g.add(glowSprite(v3(-2, 7.3, -1.9), [0.6, 0.4, 0.2], 4));
  // gas lamp posts with halos, bollards, crates, a cart
  for (const [x, z] of [[2.6, 7.5], [-14, 8], [14, 10]] as const) { cyl(g, 0.08, 0.12, 4.2, M("#1a1a20"), x, 2.1, z, 8); box(g, 0.4, 0.5, 0.4, M("#1a1a20"), x, 4.4, z); lamp(g, v3(x, 4.4, z), [2.4, 1.6, 0.8], x === 2.6 ? 6 : 3, 18, 2.8, 0.13); }
  for (const x of [-9, 6, 18]) cyl(g, 0.35, 0.42, 0.8, M("#1e1e24"), x, 0.4, 0.8, 12);
  for (const [x, z, s] of [[5.5, 3.5, 1.1], [6.6, 3.7, 0.9], [5.9, 4.6, 1.0], [-7, 5, 1.2]] as const) box(g, s, s, s, M("#ffffff", { map: planks("#7a5a3a", "#3a2614", 5) }), x, s / 2, z, 0.3 * x);
  for (let i = 0; i < 10; i++) haze(g, v3(-20 + i * 4.5, 1.5 + (i % 3), 6 + (i % 4) * 4), "#42507a", 12, 0.18);
  return { g, gangA: A, gangB: B };
}

// ---------------- cutaway: the ship in section, decks stacked (doll's house) ----------------
export function cutaway(parent: THREE.Object3D) {
  const g = new THREE.Group(); parent.add(g);
  const W = 9, D = 6; // room width (x) and depth (z, away from camera)
  const decks = [{ y: 9, kind: "suite" }, { y: 6, kind: "second" }, { y: 3, kind: "family" }, { y: 0, kind: "third" }];
  const steel = M("#d9d6cf"), cutM = [M("#4a4a52"), M("#4a4a52"), M("#4a4a52"), M("#4a4a52"), M("#c43a2a"), M("#4a4a52")];
  for (const d of decks) {
    const r = new THREE.Group(); r.position.y = d.y; g.add(r);
    box(r, W + 0.4, 0.3, D, cutM, 0, -0.15, -D / 2); // deck slab, cut face red like a section drawing
    box(r, 0.25, 3, D, steel, -W / 2, 1.35, -D / 2); box(r, 0.25, 3, D, steel, W / 2, 1.35, -D / 2);
    const wallT = d.kind === "suite" ? M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = "#e8dcc0"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#a08a5a"; c.lineWidth = 6; for (let i = 0; i < 4; i++) c.strokeRect(i * 64 + 8, 20, 48, 216); }, [3, 1]) })
      : d.kind === "third" ? M("#e8e6de") : M("#d8cdb6");
    box(r, W, 3, 0.2, wallT, 0, 1.35, -D);
    const floorM = d.kind === "suite" ? M("#ffffff", { map: canvasTex(128, 128, (c) => { c.fillStyle = "#6a2a2a"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#b08a4a"; c.lineWidth = 4; c.strokeRect(10, 10, 108, 108); }, [3, 2]) }) : M("#ffffff", { map: planks("#8a6a4a", "#3a2a1a", 10, [2, 2]) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorM); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.01, -D / 2); fl.receiveShadow = true; r.add(fl);
    // furniture per class
    if (d.kind === "suite") {
      box(r, 2.2, 0.5, 2.0, M("#f4efe4"), -2.4, 0.45, -3.6); box(r, 2.3, 1.3, 0.15, M("#5a3622"), -2.4, 1.1, -4.6);
      for (const [x, z] of [[-3.5, -2.6], [-1.3, -2.6], [-3.5, -4.6], [-1.3, -4.6]] as const) cyl(r, 0.05, 0.05, 2.3, M("#5a3622"), x, 1.15, z, 6);
      box(r, 2.4, 0.1, 2.2, M("#7a3040"), -2.4, 2.3, -3.6);
      box(r, 1.6, 0.8, 0.7, M("#3f5a3a"), 2.4, 0.4, -4.8); box(r, 1.2, 1.2, 0.3, M("#e0d6c2"), 2.4, 1.6, -5.85);
      lamp(r, v3(0.5, 2.6, -3), [2.4, 1.6, 0.9], 1.6, 8, 1.4, 0.1);
    } else if (d.kind === "second") {
      // three cramped cabins side by side: partitions, a bunk pair each, a washstand, one weak bulb each
      for (const x of [-1.5, 1.5]) box(r, 0.12, 3, D, M("#cfc6b0"), x, 1.35, -D / 2);
      for (const cx of [-3, 0, 3]) {
        for (const yy of [0.45, 1.85]) { box(r, 2.1, 0.14, 0.85, M("#e6e0d0"), cx, yy, -5.5); box(r, 2.1, 0.05, 0.85, M("#7a6a5a"), cx, yy + 0.1, -5.5); }
        box(r, 2.1, 0.4, 0.04, M("#6a5a46"), cx, 0.2, -5.07);
        box(r, 0.5, 0.75, 0.4, M("#6a4a30"), cx + 1.05 * Math.sign(cx || 1), 0.38, -3.9); cyl(r, 0.13, 0.1, 0.08, M("#e8e6e0"), cx + 1.05 * Math.sign(cx || 1), 0.8, -3.9, 12);
        lamp(r, v3(cx, 2.65, -3.4), [2.0, 1.35, 0.7], 0.55, 4, 0.7, 0.06);
      }
    } else if (d.kind === "family") {
      for (const x of [-3, -1, 1, 3]) { box(r, 1.6, 0.2, 1.9, M("#e6e2d6"), x, 0.5, -4.7); box(r, 1.6, 0.2, 1.9, M("#e6e2d6"), x, 1.7, -4.7); }
      lamp(r, v3(0, 2.6, -2.5), [2.2, 1.5, 0.8], 1.2, 8, 1.1, 0.09);
    } else {
      // third class: steel-framed bunks, close together, a single bulb
      for (const x of [-3.6, -2.0, -0.4, 1.2, 2.8]) box(r, 1.45, 0.45, 0.04, M("#8a7a62"), x, 0.22, -3.95);
      for (const x of [-3.6, -2.0, -0.4, 1.2, 2.8]) for (const yy of [0.45, 1.85]) { box(r, 1.45, 0.14, 1.9, M("#d9d2bf"), x, yy, -4.9); box(r, 1.45, 0.05, 1.9, M("#7a6a5a"), x, yy + 0.1, -4.9); }
      for (const x of [-4.35, -2.75, -1.15, 0.45, 2.05, 3.55]) cyl(r, 0.03, 0.03, 2.4, M("#4a4a52"), x, 1.2, -3.95, 6);
      lamp(r, v3(-0.6, 2.6, -2.6), [2.2, 1.45, 0.7], 1.4, 7, 1.0, 0.08);
    }
  }
  // hull plating around the section, black outside, red bottom
  box(g, 0.6, 14, D + 2, M("#1d1e25"), -W / 2 - 0.5, 5.5, -D / 2);
  box(g, 0.6, 14, D + 2, M("#1d1e25"), W / 2 + 0.5, 5.5, -D / 2);
  box(g, W + 1.6, 0.6, D + 2, M("#7a2a22"), 0, -1.6, -D / 2);
  return g;
}

// ---------------- the bridge (wheelhouse), forward windows on the night ----------------
export function bridgeSet(parent: THREE.Object3D) {
  const g = new THREE.Group(); parent.add(g);
  const teak = M("#ffffff", { map: planks("#8a5a32", "#3a2210", 6, [3, 1]) }), white = M("#e6e3da"), brass = M("#c9a24a", { emissive: new THREE.Color(0.06, 0.04, 0.01) });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), M("#ffffff", { map: planks("#b08a62", "#4a3420", 16, [3, 3]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  box(g, 12, 0.2, 8, white, 0, 2.6, 0);
  // forward wall (toward -z) with a row of windows
  for (let x = -5.5; x <= 5.5; x += 1.1) { box(g, 0.25, 2.6, 0.25, teak, x, 1.3, -3.9); }
  box(g, 12, 1.1, 0.25, teak, 0, 0.55, -3.9); box(g, 12, 0.45, 0.25, teak, 0, 2.38, -3.9);
  for (const x of [-6, 6]) box(g, 0.2, 2.6, 8, teak, x, 1.3, 0);
  box(g, 12, 2.6, 0.2, teak, 0, 1.3, 4);
  // ship's wheel on a pedestal, binnacle, two engine-order telegraphs
  const ped = cyl(g, 0.2, 0.28, 1.0, M("#6a4022"), 0, 0.5, -1.2, 12); void ped;
  const wheel = new THREE.Group(); wheel.position.set(0, 1.25, -0.95); g.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 8, 36), M("#7a4a22")); wheel.add(rim);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; rod(wheel, v3(0, 0, 0), v3(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0), 0.025, M("#7a4a22")); const h = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), M("#7a4a22")); h.position.set(Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0); wheel.add(h); }
  cyl(wheel, 0.09, 0.09, 0.12, brass, 0, 0, 0, 12).rotation.x = Math.PI / 2;
  cyl(g, 0.22, 0.3, 1.1, M("#6a4022"), 0, 0.55, -2.6, 14); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), brass); dome.position.set(0, 1.1, -2.6); g.add(dome);
  for (const x of [-1.8, 1.8]) { cyl(g, 0.1, 0.16, 1.1, brass, x, 0.55, -2.4, 12); const head = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 24), brass); head.rotation.x = Math.PI / 2; head.position.set(x, 1.3, -2.4); g.add(head);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), M("#f4efe2", { map: canvasTex(128, 128, (c) => { c.fillStyle = "#f4efe2"; c.fillRect(0, 0, 128, 128); c.strokeStyle = "#2a2020"; c.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = Math.PI + (i / 9) * Math.PI; c.beginPath(); c.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); c.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); c.stroke(); } c.fillStyle = "#a02020"; c.fillRect(20, 70, 88, 10); }) })); face.position.set(x, 1.3, -2.31); g.add(face);
    const lever = rod(g, v3(x, 1.3, -2.25), v3(x + 0.25 * Math.sign(-x), 1.62, -2.2), 0.03, brass); void lever; }
  // ceiling lamps (dimmed for night vision) and the night through the windows
  lamp(g, v3(0, 2.4, 1.5), [1.8, 1.3, 0.8], 0.8, 8, 0.9, 0.07);
  lamp(g, v3(0, 1.32, -2.45), [1.4, 1.2, 0.8], 0.4, 2, 0.5, 0.03);
  return { g, wheel };
}

// ---------------- boiler room ----------------
export function boilerRoom(parent: THREE.Object3D, o: { dim?: boolean } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = "#3a3634"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#1e1c1c"; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.stroke(); } for (let i = 0; i < 600; i++) { c.fillStyle = "rgba(90,80,70,0.4)"; c.fillRect(Math.random() * 256, Math.random() * 256, 3, 1); } }, [8, 4]) }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const hullM = M("#ffffff", { map: plates("#4a4642", "#2a2624", "#6a645c", [4, 2], 3, 3) });
  box(g, 30, 9, 0.4, hullM, 0, 4.5, -6.5); box(g, 30, 9, 0.4, hullM, 0, 4.5, 6.5); box(g, 0.4, 9, 13, hullM, -15, 4.5, 0);
  // boilers: big cylinders, ends facing the stokehold aisle (z = 0), three furnace doors each glowing
  for (const x of [-10.5, -5.2, 0.1, 5.4, 10.7]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 5, 32), M("#5a524a")); b.rotation.x = Math.PI / 2; b.position.set(x, 2.6, -3.6); b.castShadow = b.receiveShadow = true; g.add(b);
    const face = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), M("#6a5e52")); face.position.set(x, 2.6, -1.09); g.add(face);
    for (const dx of [-1.1, 0, 1.1]) { box(g, 0.75, 0.6, 0.12, M("#2a2622"), x + dx, 1.4, -1.0); const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.15), glowM(3.2, 1.3, 0.3)); fire.position.set(x + dx, 1.18, -0.93); fire.layers.set(NOINK); g.add(fire); g.add(glowSprite(v3(x + dx, 1.2, -0.8), [0.9, 0.35, 0.08], 1.3)); }
    const pl = new THREE.PointLight(new THREE.Color(1.6, 0.6, 0.15), 1.6, 7, 1.4); pl.position.set(x, 1.2, 0); g.add(pl);
    for (let k = 0; k < 6; k++) { const pipe = rod(g, v3(x - 1 + k * 0.4, 4.9, -3.6), v3(x - 1 + k * 0.4, 9, -3.6), 0.12, M("#4a4440")); void pipe; }
  }
  // coal heaps, shovels, overhead lamps in cages
  const coal = M("#1a1818", { flatShading: true });
  for (const [x, z, s] of [[-7.8, 1.4, 1.2], [2.8, 1.6, 1.4], [8, 1.2, 1.0]] as const) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), coal); c.scale.y = 0.4; c.position.set(x, 0.1, z); g.add(c); }
  for (const x of o.dim ? [-9, 9] : [-9, -3, 3, 9]) { lamp(g, v3(x, 6.2, 1.2), [2.0, 1.5, 0.9], o.dim ? 0.45 : 0.9, 10, 1.2, 0.09); }
  // gauges and valve wheels on each boiler face, overhead steam pipes, a ladder to the upper grating, a fan intake
  const brass = M("#a8823a"), dark = M("#2a2622");
  for (const x of [-10.5, -5.2, 0.1, 5.4, 10.7]) {
    for (const dx of [-0.7, 0.7]) { const ga = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), brass); ga.rotation.x = Math.PI / 2; ga.position.set(x + dx, 3.9, -1.05); g.add(ga); const face = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), M("#f0ead8")); face.position.set(x + dx, 3.9, -1.01); g.add(face); rod(g, v3(x + dx, 3.9, -1.0), v3(x + dx + 0.07, 3.98, -1.0), 0.008, dark); }
    const vw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 18), M("#8a2a22")); vw.position.set(x + 1.6, 2.9, -1.0); g.add(vw);
    rod(g, v3(x - 2.2, 5.3, -1.2), v3(x - 2.2, 5.3, 6), 0.11, M("#5a5450"));
  }
  rod(g, v3(-15, 6.6, 0.8), v3(15, 6.6, 0.8), 0.25, M("#4a4440")); rod(g, v3(-15, 6.9, 2.2), v3(15, 6.9, 2.2), 0.16, M("#6a5a4a"));
  box(g, 30, 0.08, 1.6, M("#3a3634"), 0, 5.0, 5.4);
  for (let y = 0.3; y < 5; y += 0.35) rod(g, v3(-6.6, y, 4.5), v3(-6.0, y, 4.5), 0.02, dark);
  rod(g, v3(-6.6, 0, 4.5), v3(-6.6, 5, 4.5), 0.03, dark); rod(g, v3(-6.0, 0, 4.5), v3(-6.0, 5, 4.5), 0.03, dark);
  for (let i = 0; i < 6; i++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.3), M("#4a3a2a")); sh.position.set(-8 + i * 3.2, 0.5, 1.8 + (i % 2) * 0.6); sh.rotation.set(0.2, i, 0.35); g.add(sh); }
  return g;
}

// ---------------- third-class corridor (E deck "Scotland Road"), water on the floor ----------------
export function corridor(parent: THREE.Object3D, len = 60, flicker = true) {
  const g = new THREE.Group(); parent.add(g);
  const W = 2.6, Hh = 2.6;
  const wall = M("#ffffff", { map: canvasTex(512, 256, (c) => { c.fillStyle = "#e9e5da"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#c9c2b0"; c.fillRect(0, 170, 512, 6); c.fillStyle = "#8a7a64"; c.fillRect(0, 200, 512, 56);
    c.fillStyle = "#6a4a32"; c.fillRect(180, 40, 90, 216); c.strokeStyle = "#3a2618"; c.lineWidth = 4; c.strokeRect(190, 50, 70, 80); c.strokeRect(190, 140, 70, 100); c.fillStyle = "#c9a24a"; c.beginPath(); c.arc(250, 160, 5, 0, 7); c.fill(); }, [len / 6, 1]) });
  box(g, len, Hh, 0.15, wall, 0, Hh / 2, -W / 2); box(g, len, Hh, 0.15, wall, 0, Hh / 2, W / 2);
  box(g, len, 0.15, W, M("#dcd8cc"), 0, Hh, 0);
  for (let x = -len / 2; x < len / 2; x += 2) box(g, 0.18, 0.18, W, M("#c9c3b2"), x, Hh - 0.1, 0);
  rod(g, v3(-len / 2, Hh - 0.25, -W / 2 + 0.2), v3(len / 2, Hh - 0.25, -W / 2 + 0.2), 0.06, M("#8a8a8a"));
  rod(g, v3(-len / 2, Hh - 0.4, -W / 2 + 0.2), v3(len / 2, Hh - 0.4, -W / 2 + 0.2), 0.04, M("#a08060"));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(len, W), M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = "#7a6650"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#5a4836"; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke(); } }, [len / 2, 1]) })); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const r = rnd(3);
  for (let x = -len / 2 + 2; x < len / 2; x += 4) { const on = !flicker || r() > 0.25; const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), on ? glowM(3, 2.2, 1.2) : M("#555")); b.position.set(x, Hh - 0.2, 0); b.layers.set(NOINK); g.add(b);
    if (on) { g.add(glowSprite(v3(x, Hh - 0.22, 0), [0.6, 0.45, 0.25], 1.3)); const l = new THREE.PointLight(new THREE.Color(1.3, 0.95, 0.6), 0.9, 6, 1.5); l.position.set(x, Hh - 0.35, 0); g.add(l); } }
  return g;
}
/** a sheet of shallow water over the floor: dark, glossy, catches the lamps */
export function floodWater(parent: THREE.Object3D, w: number, d: number, y: number, x = 0, z = 0) {
  const m = new THREE.MeshPhongMaterial({ color: new THREE.Color(0.05, 0.12, 0.2), transparent: true, opacity: 0.78, shininess: 120, specular: new THREE.Color(1.2, 1.0, 0.7) });
  const w2 = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 60, 12), m); w2.rotation.x = -Math.PI / 2; w2.position.set(x, y, z);
  const p = w2.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.015 * Math.sin(p.getX(i) * 3.1) * Math.cos(p.getY(i) * 4.3)); w2.geometry.computeVertexNormals();
  w2.layers.set(NOINK); parent.add(w2); return w2;
}
/** iron lattice gate across a passage (x = 0 plane), padlocked chain */
export function gate(parent: THREE.Object3D, W = 2.6, Hh = 2.5) {
  const g = new THREE.Group(); parent.add(g);
  const iron = M("#2a2a30");
  for (let z = -W / 2 + 0.1; z <= W / 2 - 0.05; z += 0.16) rod(g, v3(0, 0, z), v3(0, Hh, z), 0.018, iron);
  for (const y of [0.15, 1.1, 2.0, Hh - 0.05]) rod(g, v3(0, y, -W / 2), v3(0, y, W / 2), 0.03, iron);
  for (let k = -6; k < 6; k++) { rod(g, v3(0.02, 1.15, k * 0.22), v3(0.02, 1.95, k * 0.22 + 0.44), 0.012, iron); rod(g, v3(0.03, 1.15, k * 0.22 + 0.44), v3(0.03, 1.95, k * 0.22), 0.012, iron); }
  const chain = M("#7a7a82"); for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 12), chain); l.position.set(0.06, 1.05 - i * 0.05, 0.02 + (i % 2) * 0.01); l.rotation.y = (i % 2) * Math.PI / 2; g.add(l); }
  const lockB = box(g, 0.05, 0.11, 0.09, M("#5a5a62"), 0.08, 0.6, 0.03); void lockB;
  return g;
}

// ---------------- boat deck at night with a lifeboat swung out on its davits ----------------
export function boatDeck(parent: THREE.Object3D, len = 40) {
  const g = new THREE.Group(); parent.add(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(len, 9), M("#ffffff", { map: planks("#a88a6a", "#4a3a2a", 18, [len / 6, 1.5]) })); fl.rotation.x = -Math.PI / 2; fl.position.z = -1.5; fl.receiveShadow = true; g.add(fl);
  // deckhouse wall on the inboard side with lit windows
  const dh = M("#ffffff", { map: canvasTex(512, 256, (c) => { c.fillStyle = "#e4e2dc"; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 4; i++) { c.fillStyle = "#ffcf86"; c.fillRect(30 + i * 128, 60, 70, 90); c.strokeStyle = "#5a4a3a"; c.lineWidth = 4; c.strokeRect(30 + i * 128, 60, 70, 90); c.beginPath(); c.moveTo(65 + i * 128, 60); c.lineTo(65 + i * 128, 150); c.stroke(); } }, [len / 8, 1]), emissive: new THREE.Color(0.25, 0.16, 0.06) });
  box(g, len, 3, 0.3, dh, 0, 1.5, -6);
  // rail on the outboard edge (z = 3)
  for (let x = -len / 2; x <= len / 2; x += 1.5) rod(g, v3(x, 0, 3), v3(x, 1.05, 3), 0.03, M("#e8e4da"));
  for (const y of [0.5, 1.05]) rod(g, v3(-len / 2, y, 3), v3(len / 2, y, 3), 0.04, M("#e8e4da"));
  // davits and a lifeboat hanging outboard, falls running down
  const dav = M("#e8e2d6");
  for (const x of [-4.2, 4.2]) { const c = new THREE.CatmullRomCurve3([v3(x, 0, 2.2), v3(x, 2.8, 2.8), v3(x, 4.0, 4.4), v3(x, 3.6, 5.4)]); const d = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.14, 8), dav); d.castShadow = true; g.add(d);
    rope(g, [v3(x, 3.6, 5.4), v3(x, 2.2, 5.4)], 0.025, M("#c9b48a")); }
  const lb = lifeboat(); lb.position.set(0, 0.6, 5.4); lb.scale.setScalar(0.92); g.add(lb);
  for (const x of [-9, 0, 9]) lamp(g, v3(x, 2.6, -5.8), [2.4, 1.6, 0.8], 2.2, 14, 1.6, 0.1);
  return { g, boat: lb };
}
void cyl; void lantern;
