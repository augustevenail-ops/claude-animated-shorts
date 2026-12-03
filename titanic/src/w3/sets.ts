import { twoTone } from "../shade";
// Detailed set pieces for close shots, plus the open-sea night environment around the ship.
import { THREE, M, NOINK, box, cyl, rod, rope, v3, lantern, lamp, plates, planks, canvasTex, rnd, Stage, sunFrom, glowSprite } from "./env";
import { buildTitanic, HULL_H, DECK_BOAT, HALF, halfWidth } from "../ship";
import { makeSea, makeSky, berg } from "../hook3d";

/** night at sea: sky (stars, milky way), faceted reflecting sea, optional ship (bow toward +x, centre at x 0) */
export function nightSea(s: Stage, opts: { ship?: boolean; seaTime?: number; lights?: number; spark?: number; trail?: number; calm?: number } = {}) {
  const dir = new THREE.Vector3(1, 0.05, 0).normalize();
  const sky = makeSky(s.cam.position, dir, 0.3, false); s.scene.add(sky);
  const sea = makeSea(s.cam); (sea.material as THREE.ShaderMaterial).uniforms.uTime.value = opts.seaTime ?? 3; s.scene.add(sea);
  // stars only in the sky, not smeared in the sea's reflection
  const stars: THREE.Object3D[] = []; sky.traverse((o) => { if ((o as THREE.Points).isPoints) stars.push(o); });
  const obr = sea.onBeforeRender.bind(sea);
  sea.onBeforeRender = (...a: Parameters<THREE.Object3D["onBeforeRender"]>) => { stars.forEach((o) => (o.visible = false)); obr(...a); stars.forEach((o) => (o.visible = true)); }; (sea.material as THREE.ShaderMaterial).uniforms.uSpark.value = opts.spark ?? 0; (sea.material as THREE.ShaderMaterial).uniforms.uTrail.value = opts.trail ?? 0; (sea.material as THREE.ShaderMaterial).uniforms.uCalm.value = opts.calm ?? 0;
  let ship: THREE.Group | null = null;
  if (opts.ship !== false) {
    ship = buildTitanic({ lights: opts.lights ?? 1 });
    // the model's simple crow's nest is replaced by the detailed one in the close shots
    const rm: THREE.Object3D[] = []; ship.traverse((o) => { if (o.position.distanceTo(v3(93.2, HULL_H + 28, 0)) < 0.01 || o.position.distanceTo(v3(95, HULL_H + 25, 0)) < 0.01) rm.push(o); }); rm.forEach((o) => o.parent!.remove(o));
    const rm2: THREE.Object3D[] = []; ship.traverse((o) => { if (o.position.distanceTo(v3(112, HULL_H + 0.5, 0)) < 0.01) rm2.push(o); }); rm2.forEach((o) => o.parent!.remove(o));
    ship.add(bowDressing());
    s.scene.add(ship);
  }
  return { sky, sea, ship };
}
export const NEST = v3(93.9, HULL_H + 27.2, 0); // floor centre of the crow's nest (on the forward face of the foremast)

/** crow's nest: riveted steel barrel, rim, mast behind, bell, phone box, binocular locker, a hanging storm lantern */
export function crowsNest(opts: { lantern?: boolean; locker?: boolean } = {}) {
  const g = new THREE.Group();
  const steel = M("#ffffff", { map: plates("#e9e6de", "#a7a39a", "#c9c4b8", [3, 1], 2, 6), side: THREE.DoubleSide });
  const R = 1.15, Hn = 1.15;
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.92, Hn, 40, 1, true), steel); shell.position.y = Hn / 2; shell.castShadow = shell.receiveShadow = true; g.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 8, 48), M("#d8d2c4")); rim.rotation.x = Math.PI / 2; rim.position.y = Hn; g.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R * 0.92, 40).rotateX(-Math.PI / 2), M("#ffffff", { map: planks("#7a5a3e", "#3a2616", 7, [2, 2]) })); floor.position.y = 0.02; floor.receiveShadow = true; g.add(floor);
  const under = new THREE.Mesh(new THREE.ConeGeometry(R * 0.92, 0.5, 40, 1, true), M("#d8d2c4", { side: THREE.DoubleSide })); under.rotation.x = Math.PI; under.position.y = -0.25; g.add(under);
  // mast: through the back of the nest, raked aft 5 deg
  const mast = cyl(g, 0.3, 0.4, 44, M("#a88a5e"), -R + 0.5, -5.5, 0, 16); mast.rotation.z = THREE.MathUtils.degToRad(5); // down to the deck
  const mastTop = cyl(g, 0.22, 0.28, 14, M("#a88a5e"), -R - 0.6, 9, 0, 14); mastTop.rotation.z = THREE.MathUtils.degToRad(5);
  // iron ladder rungs on the mast
  for (let i = 0; i < 14; i++) rod(g, v3(-R + 0.22, -6 + i * 0.4, -0.18), v3(-R + 0.22, -6 + i * 0.4, 0.18), 0.015, M("#3a3a42"));
  // bell on a bracket at the front-left of the rim
  const bell = new THREE.Group(); bell.position.set(-0.55, Hn + 0.62, 0.72); g.add(bell);
  rod(g, v3(-R + 0.1, Hn + 0.92, 0.35), v3(-0.55, Hn + 0.92, 0.72), 0.025, M("#2a2a30"));
  const bm = M("#b8923e", { emissive: new THREE.Color(0.05, 0.03, 0.01) });
  const bb = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.26], [0.06, 0.26], [0.1, 0.2], [0.115, 0.06], [0.16, -0.02], [0.17, -0.05], [0.001, -0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 24), bm); bb.castShadow = true; bell.add(bb);
  const clap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M("#3a3030")); clap.position.y = -0.03; bell.add(clap);
  rope(bell, [v3(0, -0.03, 0), v3(0.05, -0.3, 0.05), v3(0.12, -0.5, 0.02)], 0.01, M("#d6c49a"));
  // telephone to the bridge: small wooden box on the mast
  box(g, 0.13, 0.24, 0.17, M("#5a3a24"), -R + 0.25, Hn + 0.75, 0.32, 0);
  // binocular locker under the rim, against the mast, padlocked
  if (opts.locker !== false) { const lk = locker(); lk.scale.setScalar(0.72); lk.position.set(-R + 0.5, 0.16, -0.72); lk.rotation.y = Math.PI / 2 - 0.45; g.add(lk); }
  // lantern hanging from a hook on the mast
  if (opts.lantern !== false) { rod(g, v3(-R + 0.2, Hn + 1.3, -0.1), v3(-R + 0.5, Hn + 1.3, -0.1), 0.015, M("#2a2a30")); lantern(g, v3(-R + 0.5, Hn + 0.95, -0.1), 0.7, 6); }
  // stays: fore stay to the stem, shrouds down to the deck edges (go far below the frame)
  const rig = M("#2c2a34");
  rod(g, v3(-R + 0.2, 6, 0), v3(HALF - NEST.x - 0.5, HULL_H - NEST.y + 1.2, 0), 0.035, rig);
  for (const z of [-1, 1]) for (const dx of [-4, 0, 4]) rod(g, v3(-R - 0.4, 6, z * 0.3), v3(-R + dx, -26, z * 10.5), 0.03, rig);
  return { g, bell };
}

/** wooden binocular locker with brass corners, hasp and a heavy padlock */
export function locker() {
  const g = new THREE.Group();
  const wood = M("#ffffff", { map: planks("#7a4a2a", "#3a2010", 5, [1, 1], 7) }), brass = M("#6e5a36");
  box(g, 0.56, 0.36, 0.3, wood, 0, 0, 0);
  box(g, 0.6, 0.06, 0.34, wood, 0, 0.2, 0); // lid
  for (const x of [-0.27, 0.27]) for (const y of [-0.16, 0.19]) box(g, 0.05, 0.05, 0.31, brass, x, y, 0);
  box(g, 0.06, 0.12, 0.02, brass, 0, 0.12, 0.165); // hasp
  const lock = new THREE.Group(); lock.position.set(0, 0.03, 0.19); g.add(lock);
  const body = box(lock, 0.1, 0.1, 0.04, M("#5a5a62"), 0, 0, 0);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 16, Math.PI), M("#8a8a92")); shackle.position.y = 0.05; lock.add(shackle);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: 0x050505 })); hole.position.set(0, -0.01, 0.021); lock.add(hole);
  const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.025), new THREE.MeshBasicMaterial({ color: 0x050505 })); slot.position.set(0, -0.026, 0.021); lock.add(slot);
  void body; void lamp; void sunFrom; void glowSprite; void canvasTex; void rnd; void DECK_BOAT; void NOINK;
  return g;
}

export function bergAt(x: number, z: number, R: number, H: number, seed = 77) { const b = berg(seed, R, H); b.position.set(x, -H * 0.08, z); return b; }

/** forecastle: planked deck following the hull lines, bulwark rail, anchor cranes, capstans, hatches, bollards, bow lamp */
export function bowDressing() {
  const g = new THREE.Group(), y0 = HULL_H;
  const shape = new THREE.Shape(); const xs: number[] = []; for (let x = 78; x <= HALF; x += 1.5) xs.push(x); xs.push(HALF);
  shape.moveTo(78, -halfWidth(78) + 0.1); xs.forEach((x) => shape.lineTo(x, -halfWidth(x) * 0.98)); [...xs].reverse().forEach((x) => shape.lineTo(x, halfWidth(x) * 0.98));
  const deckG = new THREE.ShapeGeometry(shape); deckG.rotateX(Math.PI / 2); // shape y -> world z
  const deck = new THREE.Mesh(deckG, M("#ffffff", { map: planks("#a07a56", "#4a3420", 14, [6, 6], 5), side: THREE.DoubleSide })); deck.position.y = y0 + 0.05; deck.receiveShadow = true; g.add(deck);
  // fix uv: planks along x
  const uv = deckG.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 8, uv.getY(i) / 8);
  const white = M("#e9e6de"), dark = M("#26242c"), rail = M("#d9d4c8");
  // bulwark: a low solid wall along the edge, rail on top, toward the stem
  for (const sgn of [1, -1]) {
    const pts: THREE.Vector3[] = []; for (let x = 80; x <= HALF - 0.5; x += 1) pts.push(v3(x, y0 + 1.1, sgn * halfWidth(x) * 0.97));
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
      const w = new THREE.Mesh(new THREE.BoxGeometry(L + 0.05, 1.1, 0.12), white); w.position.set(m.x, y0 + 0.55, m.z); w.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); w.castShadow = w.receiveShadow = true; g.add(w);
    }
    rope(g, pts, 0.07, rail);
    for (let x = 98; x < 128; x += 7) { cyl(g, 0.22, 0.22, 0.5, dark, x, y0 + 0.3, sgn * (halfWidth(x) - 1.3)); cyl(g, 0.22, 0.22, 0.5, dark, x + 0.8, y0 + 0.3, sgn * (halfWidth(x) - 1.3)); } // bollards
  }
  // capstans and windlass gear near the stem
  for (const [x, z] of [[122, 2.2], [122, -2.2], [117, 0]] as const) { cyl(g, 0.55, 0.7, 0.9, dark, x, y0 + 0.45, z, 18); cyl(g, 0.35, 0.35, 0.35, M("#8a8a92"), x, y0 + 1.05, z, 14); }
  // anchor crane (centreline, near the stem)
  rod(g, v3(127, y0, 0), v3(127, y0 + 3.2, 0), 0.25, dark); rod(g, v3(127, y0 + 3.0, 0), v3(132.5, y0 + 4.2, 0), 0.16, dark);
  // hatches with tarpaulins, ventilator cowls, the forward well-deck cargo cranes
  box(g, 5, 0.7, 4.2, M("#5c5a52"), 104, y0 + 0.35, 0); box(g, 4, 0.6, 3.6, M("#5c5a52"), 86, y0 + 0.3, 0);
  for (const [x, z] of [[110, 4], [110, -4], [92, 4.5], [92, -4.5]] as const) { cyl(g, 0.35, 0.35, 1.6, white, x, y0 + 0.8, z, 12); const cowl = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 8, 14, Math.PI), white); cowl.position.set(x, y0 + 1.7, z); cowl.rotation.y = Math.PI / 2; g.add(cowl); }
  for (const z of [3.5, -3.5]) { rod(g, v3(83, y0, z), v3(83, y0 + 5, z), 0.2, dark); rod(g, v3(83, y0 + 4.6, z), v3(90, y0 + 2.4, z * 0.6), 0.12, dark); }
  // two lamps on the foremast base and the bow light glow
  lamp(g, v3(95.5, y0 + 4.5, 1.2), [2.2, 1.5, 0.75], 3.5, 22, 1.4, 0.1);
  lamp(g, v3(118, y0 + 2.6, 0), [2.2, 1.5, 0.75], 2.2, 16, 1.0, 0.08);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// ================= first-class dining saloon =================
export function coupe(parent: THREE.Object3D, y = -0.07) {
  const g = new THREE.Group(); g.position.y = y; parent.add(g);
  const gl = M("#dfe8ef", { transparent: true, opacity: 0.6, emissive: new THREE.Color(0.15, 0.12, 0.08) });
  const bowl = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.04, 0.02], [0.055, 0.045]].map(([r, yy]) => new THREE.Vector2(r, yy)), 16), gl); bowl.position.y = 0.11; g.add(bowl);
  const wine = new THREE.Mesh(new THREE.CircleGeometry(0.048, 16).rotateX(-Math.PI / 2), M("#f2d27a", { emissive: new THREE.Color(0.5, 0.35, 0.08) })); wine.position.y = 0.148; g.add(wine);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.11, 6), gl); stem.position.y = 0.055; g.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.005, 14), gl); g.add(foot);
  return g;
}
const panelTex = (base: string, line: string, light: string, w = 4, h = 2) => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const pw = 512 / w, ph = 512 / h;
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const x = i * pw + 14, y = j * ph + 14, ww = pw - 28, hh = ph - 28;
    g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(x, y, ww, hh);
    g.strokeStyle = light; g.lineWidth = 3; g.strokeRect(x + 7, y + 7, ww - 14, hh - 14);
    g.strokeStyle = line; g.lineWidth = 2; g.strokeRect(x + 16, y + 16, ww - 32, hh - 32);
    // carved rosette
    g.fillStyle = line; g.beginPath(); g.arc(x + ww / 2, y + hh / 2, 10, 0, 7); g.fill(); g.fillStyle = light; g.beginPath(); g.arc(x + ww / 2 - 2, y + hh / 2 - 2, 5, 0, 7); g.fill();
  }
});
const tileTex = () => canvasTex(512, 512, (g) => {
  const c = ["#6a3430", "#cdbfa2", "#34484c", "#cdbfa2"]; const n = 8, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = c[(i + j) % 2 === 0 ? 1 : (i % 2 ? 0 : 2)]; g.fillRect(i * s, j * s, s, s); g.strokeStyle = "rgba(40,20,10,0.5)"; g.lineWidth = 2; g.strokeRect(i * s, j * s, s, s); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = "#a08a5a"; g.beginPath(); g.moveTo(i * s + s / 2, j * s + 10); g.lineTo(i * s + s - 10, j * s + s / 2); g.lineTo(i * s + s / 2, j * s + s - 10); g.lineTo(i * s + 10, j * s + s / 2); g.closePath(); if ((i + j) % 2) g.fill(); }
}, [24, 16]);
export function saloonTable(parent: THREE.Object3D, x: number, z: number, lampOn = true, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.32, 28, 1, true), M("#f4f1ea", { side: THREE.DoubleSide })); cloth.position.y = 0.6; g.add(cloth);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2), M("#f7f4ee")); top.position.y = 0.76; g.add(top);
  cyl(g, 0.08, 0.2, 0.5, M("#4a2e1c"), 0, 0.25, 0, 10);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4 + seed; const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.015, 18), M("#ffffff")); pl.position.set(Math.cos(a) * 0.42, 0.77, Math.sin(a) * 0.42); g.add(pl);
    const c = coupe(g, 0); c.position.set(Math.cos(a + 0.35) * 0.4, 0.765, Math.sin(a + 0.35) * 0.4); }
  if (lampOn) { cyl(g, 0.012, 0.03, 0.28, M("#b08a4a"), 0, 0.9, 0, 8); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 0.13, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.8), side: THREE.DoubleSide })); sh.position.y = 1.08; sh.layers.set(NOINK); g.add(sh);
    g.add(glowSprite(v3(0, 1.08, 0), [0.9, 0.5, 0.3], 0.9)); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4 + seed; chair(g, Math.cos(a) * 1.0, Math.sin(a) * 1.0, a); }
  return g;
}
export function chair(parent: THREE.Object3D, x: number, z: number, a: number) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -a - Math.PI / 2; parent.add(g); // faces the table centre
  const wood = M("#5a3622"), leather = M("#3f5a3a");
  box(g, 0.46, 0.08, 0.44, leather, 0, 0.47, 0);
  box(g, 0.46, 0.55, 0.06, leather, 0, 0.8, -0.22);
  box(g, 0.5, 0.06, 0.08, wood, 0, 1.1, -0.22);
  for (const [lx, lz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) cyl(g, 0.025, 0.02, 0.45, wood, lx, 0.22, lz, 6);
  return g;
}
export function saloon(parent: THREE.Object3D) {
  const g = new THREE.Group(); parent.add(g);
  const W = 28, D = 18, Hh = 3.6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#ffffff", { map: tileTex() })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const ceilT = canvasTex(512, 512, (c) => { c.fillStyle = "#efe9dc"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#b9ae98"; c.lineWidth = 10; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, 512); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(512, i * 128); c.stroke(); }
    c.strokeStyle = "#d8cfbc"; c.lineWidth = 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 128 + 64, j * 128 + 64, 34, 0, 7); c.stroke(); } }, [7, 4.5]);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#ffffff", { map: ceilT, side: THREE.DoubleSide })); ce.rotation.x = Math.PI / 2; ce.position.y = Hh; g.add(ce);
  const wallT = panelTex("#ebe4d4", "#b3a68c", "#fffaf0", 6, 2); wallT.repeat.set(4, 1);
  const wm = M("#ffffff", { map: wallT });
  // walls: back wall with leaded windows (warm light behind), side walls panelled
  box(g, W, Hh, 0.2, wm, 0, Hh / 2, -D / 2);
  box(g, 0.2, Hh, D, wm, -W / 2, Hh / 2, 0); box(g, 0.2, Hh, D, wm, W / 2, Hh / 2, 0);
  box(g, W, Hh, 0.2, wm, 0, Hh / 2, D / 2);
  const leadT = canvasTex(256, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#ffe2a8"); gr.addColorStop(1, "#ffb860"); c.fillStyle = gr; c.fillRect(0, 0, 256, 512);
    c.strokeStyle = "#5a4630"; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, 512); c.stroke(); } for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(0, j * 64); c.lineTo(256, j * 64); c.stroke(); }
    c.lineWidth = 3; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { c.beginPath(); c.moveTo(i * 64 + 32, j * 64); c.lineTo(i * 64 + 64, j * 64 + 32); c.lineTo(i * 64 + 32, j * 64 + 64); c.lineTo(i * 64, j * 64 + 32); c.closePath(); c.stroke(); } });
  const winM = new THREE.MeshBasicMaterial({ map: leadT, color: new THREE.Color(1.5, 1.25, 1.0) });
  for (let x = -12; x <= 12; x += 3) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), winM); w.position.set(x, 1.95, -D / 2 + 0.11); w.layers.set(NOINK); g.add(w);
    box(g, 1.3, 0.12, 0.15, M("#d8cfbc"), x, 0.9, -D / 2 + 0.12); box(g, 1.3, 0.16, 0.15, M("#d8cfbc"), x, 3.0, -D / 2 + 0.12); }
  // columns with capitals
  for (const x of [-7, 0, 7]) for (const z of [-3.5, 3.5]) { box(g, 0.45, Hh, 0.45, M("#f0eadc"), x, Hh / 2, z); box(g, 0.62, 0.25, 0.62, M("#e0d6c2"), x, Hh - 0.2, z); box(g, 0.6, 0.18, 0.6, M("#e0d6c2"), x, 0.09, z); }
  // ceiling lights: clusters of bulbs, a few real lights
  for (let x = -10.5; x <= 10.5; x += 3.5) for (const z of [-6, 0, 6]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.2, 1.3) })); b.position.set(x, Hh - 0.12, z); b.layers.set(NOINK); g.add(b); g.add(glowSprite(v3(x, Hh - 0.15, z), [0.7, 0.5, 0.3], 1.2)); }
  for (const [x, z] of [[-7, -5], [0, -5], [7, -5], [-4, 3], [4, 3]] as const) { const l = new THREE.PointLight(new THREE.Color(1.0, 0.72, 0.45), 2.2, 14, 1.4); l.position.set(x, Hh - 0.5, z); g.add(l); }
  return g;
}

// ---------------- binocular locker, close-up quality: bevelled planks, brass with highlights, a real padlock ----------------
const phong = (c: string, shin: number, spec: string, o: THREE.MeshPhongMaterialParameters = {}) => twoTone(new THREE.MeshPhongMaterial({ color: c, shininess: shin, specular: new THREE.Color(spec), ...o }));
function rrect(w: number, h: number, r: number) { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; }
export function lockerHQ() {
  const g = new THREE.Group();
  const r = rnd(17);
  const woodT = (k: number) => canvasTex(256, 64, (c) => { c.fillStyle = ["#6e4126", "#7a4a2c", "#664024"][k % 3]; c.fillRect(0, 0, 256, 64); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(30,12,4,${0.08 + 0.12 * r()})`; c.lineWidth = 1 + r() * 2; c.beginPath(); const y = r() * 64; c.moveTo(0, y); c.bezierCurveTo(80, y + (r() - 0.5) * 10, 170, y + (r() - 0.5) * 10, 256, y + (r() - 0.5) * 6); c.stroke(); } c.fillStyle = "rgba(255,230,190,0.06)"; c.fillRect(0, 0, 256, 6); }, [1, 1]);
  const W = 0.56, H = 0.36, D = 0.3, n = 5;
  for (let i = 0; i < n; i++) { const pg = new THREE.ExtrudeGeometry(rrect(W, H / n - 0.006, 0.008), { depth: 0.02, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }); const m = new THREE.Mesh(pg, phong("#ffffff", 18, "#3a2a1a", { map: woodT(i) })); m.position.set(0, -H / 2 + (i + 0.5) * (H / n), D / 2 - 0.02); m.castShadow = m.receiveShadow = true; g.add(m); }
  box(g, W - 0.01, H, D - 0.03, phong("#4a2c18", 10, "#000000"), 0, 0, -0.01);
  const lid = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(W + 0.04, D + 0.04, 0.012), { depth: 0.04, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3 }), phong("#ffffff", 22, "#4a3420", { map: woodT(1) })); lid.rotation.x = -Math.PI / 2; lid.position.set(0, H / 2, D / 2 + 0.02); g.add(lid);
  // brass corner straps with rivets
  const brass = phong("#ffffff", 34, "#8a7240", { map: canvasTex(256, 256, (c) => { const q = rnd(9); c.fillStyle = "#76602e"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 16; i++) { const x = q() * 256, y = q() * 256, rr = 20 + q() * 60, gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, q() < 0.3 ? "rgba(84,112,92,0.16)" : "rgba(38,28,12,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, [10, 10]) });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const st = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(0.05, 0.11, 0.008), { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 2 }), brass); st.position.set(sx * (W / 2 - 0.028), sy * (H / 2 - 0.06), D / 2 + 0.008); g.add(st);
    for (const dy of [-0.03, 0.03]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), brass); rv.position.set(sx * (W / 2 - 0.028), sy * (H / 2 - 0.06) + dy, D / 2 + 0.018); g.add(rv); }
  }
  // hasp plate hinged on the lid, staple through it
  const hasp = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(0.06, 0.14, 0.01), { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 2 }), brass); hasp.position.set(0, H / 2 - 0.05, D / 2 + 0.012); g.add(hasp);
  const staple = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 16, Math.PI), phong("#5e4a3a", 20, "#3a3a3a")); staple.position.set(0, H / 2 - 0.09, D / 2 + 0.03); staple.rotation.y = Math.PI / 2; staple.rotation.z = Math.PI / 2; g.add(staple);
  // padlock: an old laminated steel lock, years at sea: rust bloom, pitting, keys' scratches round the hole, dull brass cover
  const lock = new THREE.Group(); lock.position.set(0, H / 2 - 0.17, D / 2 + 0.035); g.add(lock);
  const rustT = (base: string, sd: number, scr = 0) => canvasTex(512, 512, (c) => { const q = rnd(sd); c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) { const v = q() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${0.03 + q() * 0.05})`; c.fillRect(q() * 512, q() * 512, 1 + q() * 2, 1 + q() * 2); }
    for (let i = 0; i < 46; i++) { const x = q() * 512, y = q() * 512, rr = 8 + q() * 46, gr = c.createRadialGradient(x, y, 0, x, y, rr); const dk = q() < 0.35; gr.addColorStop(0, dk ? `rgba(30,24,20,${0.25 + q() * 0.2})` : `rgba(${112 + q() * 24},${60 + q() * 14},${30 + q() * 8},${0.38 + q() * 0.25})`); gr.addColorStop(0.6, dk ? "rgba(30,24,20,0.1)" : "rgba(112,60,30,0.18)"); gr.addColorStop(1, "rgba(104,62,34,0)"); c.fillStyle = gr; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${70 + q() * 50},${40 + q() * 24},${22},${0.35 + q() * 0.35})`; c.beginPath(); c.arc(q() * 512, q() * 512, 0.5 + q() * 1.4, 0, 7); c.fill(); }
    for (let i = 0; i < 20 + scr; i++) { c.strokeStyle = `rgba(210,210,214,${0.06 + q() * 0.12})`; c.lineWidth = 0.6; const x = q() * 512, y = q() * 512, a = q() * 6.3, l = 4 + q() * 18; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }, [6, 6]);
  const steelT = rustT("#5a5853", 31, 30); steelT.wrapS = steelT.wrapT = THREE.RepeatWrapping;
  const steel = phong("#ffffff", 22, "#4a4a50", { map: steelT });
  // body: six laminated plates riveted together, each a touch out of line
  const BW = 0.078, BH = 0.066, NL = 6;
  for (let i = 0; i < NL; i++) { const pl = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(BW, BH, 0.012), { depth: 0.032 / NL - 0.0006, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0008, bevelSegments: 2 }), steel); pl.position.set((r() - 0.5) * 0.0012, (r() - 0.5) * 0.001 - 0.008, -0.016 + i * (0.032 / NL)); pl.castShadow = true; lock.add(pl); }
  for (const [x, y] of [[-0.03, 0.017], [0.03, 0.017], [-0.03, -0.033], [0.03, -0.033]]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 10, 6), steel); rv.scale.z = 0.5; rv.position.set(x, y, 0.0175); lock.add(rv); }
  // shackle: thick, worn dull, rust at the joints
  const shT = rustT("#66635e", 47, 10); shT.repeat.set(1, 1);
  const shm = phong("#ffffff", 30, "#5a5a60", { map: shT });
  const sh = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0068, 12, 28, Math.PI), shm); sh.position.set(0, 0.046, 0.0); lock.add(sh);
  for (const sx of [-0.026, 0.026]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.03, 12), shm); leg.position.set(sx, 0.031, 0); lock.add(leg); }
  // brass keyhole cover, patinated, swung aside on its pivot
  const brassT = (sd: number, rep: number) => canvasTex(256, 256, (c) => { const q = rnd(sd); c.fillStyle = "#7a6232"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 14; i++) { const x = q() * 256, y = q() * 256, rr = 20 + q() * 60, gr = c.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, q() < 0.3 ? "rgba(84,112,92,0.18)" : "rgba(38,28,12,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); } for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + q() * 0.05})`; c.fillRect(q() * 256, q() * 256, 1, 1); } }, [rep, rep]);
  const pat = phong("#ffffff", 30, "#6a5a30", { map: brassT(5, 30) });
  const cov = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(0.016, 0.028, 0.007), { depth: 0.002, bevelEnabled: true, bevelSize: 0.0008, bevelThickness: 0.0006, bevelSegments: 1 }), pat); cov.geometry.translate(0, -0.011, 0); cov.position.set(0, 0.002, 0.0172); cov.rotation.z = 0.95; lock.add(cov);
  const piv = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.003, 10), pat); piv.rotation.x = Math.PI / 2; piv.position.set(0, 0.002, 0.0195); lock.add(piv);
  // keyhole: worn bright round the edge from the keys, black inside
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.0058, 0.0085, 24), phong("#9a9890", 60, "#cfcfd4")); ring.position.set(0, -0.012, 0.01735); lock.add(ring);
  const kh = new THREE.Shape(); kh.absarc(0, 0.0, 0.0058, 0, Math.PI * 2, false); const kh2 = new THREE.Shape(); kh2.moveTo(-0.0026, -0.002); kh2.lineTo(0.0026, -0.002); kh2.lineTo(0.004, -0.016); kh2.lineTo(-0.004, -0.016);
  for (const k of [kh, kh2]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(k, 16), new THREE.MeshBasicMaterial({ color: 0x030303 })); m.position.set(0, -0.012, 0.0176); lock.add(m); }
  // a rust streak running down the front of the locker from the staple
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(110,48,18,0.55)"); gr.addColorStop(1, "rgba(110,48,18,0)"); c.fillStyle = gr; for (let i = 0; i < 9; i++) c.fillRect(20 + Math.sin(i * 3) * 10, 0, 3 + (i % 3) * 3, 160 + i * 10); }), transparent: true, depthWrite: false })); streak.position.set(0.01, H / 2 - 0.24, D / 2 + 0.0105); streak.layers.set(NOINK); g.add(streak);
  // frost along the top edges
  for (let i = 0; i < 70; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.002 + r() * 0.003, 4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.85, 1.1) })); f.position.set((r() - 0.5) * W, H / 2 + 0.045 + r() * 0.004, D / 2 + 0.02 + (r() - 0.5) * 0.04); f.layers.set(NOINK); g.add(f); }
  return { g, lock };
}

// ---------------- saloon dressing: red carpet runner, rugs, potted palms, flowers ----------------
export function rug(parent: THREE.Object3D, x: number, z: number, w: number, d: number, runner = false, seed = 3) {
  const t = canvasTex(runner ? 256 : 512, runner ? 1024 : 512, (c) => { const W = c.canvas.width, Hc = c.canvas.height, q = rnd(seed);
    c.fillStyle = "#7a1018"; c.fillRect(0, 0, W, Hc);
    c.strokeStyle = "#c89a3a"; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, Hc - 28); c.lineWidth = 4; c.strokeRect(34, 34, W - 68, Hc - 68);
    c.fillStyle = "#5a0a12"; c.fillRect(40, 40, W - 80, Hc - 80);
    // repeating medallions
    const step = runner ? 72 : 46, sz = runner ? 22 : 15;
    for (let y = 70; y < Hc - 50; y += step) for (let x = runner ? W / 2 : 66; x < W - 50; x += runner ? W : step) {
      c.fillStyle = "#9a1c24"; c.beginPath(); c.moveTo(x, y - sz); c.lineTo(x + sz, y); c.lineTo(x, y + sz); c.lineTo(x - sz, y); c.closePath(); c.fill();
      c.strokeStyle = "#b8903e"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#1e2a4a"; c.beginPath(); c.arc(x, y, sz * 0.3, 0, 7); c.fill(); }
    if (runner) { c.strokeStyle = "#b8903e"; c.lineWidth = 3; for (const x of [60, W - 60]) { c.beginPath(); for (let y = 50; y < Hc - 50; y += 16) c.lineTo(x + (y % 32 ? 8 : -8), y); c.stroke(); } }
    for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(0,0,0,${q() * 0.08})`; c.fillRect(q() * W, q() * Hc, 2, 2); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), [M("#5a0a12"), M("#5a0a12"), M("#ffffff", { map: t }), M("#5a0a12"), M("#5a0a12"), M("#5a0a12")]); m.position.set(x, 0.006, z); m.receiveShadow = true; parent.add(m);
  return m;
}
export function palm(parent: THREE.Object3D, x: number, z: number, h = 2.2, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g); const q = rnd(seed);
  const pot = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.2, 0], [0.26, 0.1], [0.3, 0.5], [0.33, 0.55], [0.001, 0.55]].map(([a, b]) => new THREE.Vector2(a, b)), 24), phong("#9a7a3a", 60, "#ffe2a0")); g.add(pot);
  cyl(g, 0.03, 0.05, h * 0.55, M("#5a4a2a"), 0, 0.55 + h * 0.27, 0, 8);
  const leafT = canvasTex(64, 256, (c) => { c.strokeStyle = "#3a5a2a"; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 250); c.lineTo(32, 6); c.stroke(); c.fillStyle = "#4e7a36"; for (let y = 16; y < 240; y += 10) { const l = 28 * Math.sin((y / 256) * Math.PI); c.beginPath(); c.moveTo(32, y); c.lineTo(32 - l, y + 14); c.lineTo(32 - l + 4, y + 18); c.closePath(); c.fill(); c.beginPath(); c.moveTo(32, y); c.lineTo(32 + l, y + 14); c.lineTo(32 + l - 4, y + 18); c.closePath(); c.fill(); } });
  leafT.wrapS = leafT.wrapT = THREE.ClampToEdgeWrapping;
  const lm = new THREE.MeshLambertMaterial({ map: leafT, alphaTest: 0.5, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.3), lm); lf.geometry.translate(0, 0.65, 0); lf.position.y = 0.55 + h * 0.52; lf.rotation.y = (i / 9) * Math.PI * 2 + q() * 0.4; lf.rotation.x = 0.7 + q() * 0.6; lf.rotation.order = "YXZ"; lf.layers.set(NOINK); g.add(lf); }
  return g;
}
export function flowers(parent: THREE.Object3D, x: number, y: number, z: number, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const q = rnd(seed);
  const vase = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.04, 0], [0.05, 0.06], [0.03, 0.14], [0.045, 0.17], [0.001, 0.17]].map(([a, b]) => new THREE.Vector2(a, b)), 16), phong("#e8eef4", 90, "#ffffff")); g.add(vase);
  const cols = ["#f2e6e0", "#e8a0a8", "#f6d8c8", "#c84050"];
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M(cols[Math.floor(q() * 4)])); f.position.set((q() - 0.5) * 0.14, 0.2 + q() * 0.1, (q() - 0.5) * 0.14); g.add(f); }
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), M("#4a6a3a")); l.scale.set(1.4, 0.5, 0.8); l.position.set((q() - 0.5) * 0.18, 0.18 + q() * 0.05, (q() - 0.5) * 0.18); g.add(l); }
  return g;
}
