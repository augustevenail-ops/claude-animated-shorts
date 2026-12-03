// Corrections after the 16 s test: a full-bleed route map, the name going under on "Ils se trompaient",
// and three shots replacing the cutaway descent (grand staircase, a suite, a third-class cabin).
import { THREE, stage, finish, NIGHT_OUT, INTERIOR, G_NIGHT, G_WARM, sunFrom, lamp, lantern, box, cyl, rod, M, v3, glowSprite, rnd, canvasTex, Stage, NOINK, haze, planks } from "./env";
import { card, kv, variety } from "./cards";
import { nightSea, rug, palm, flowers } from "./sets";
import { hullWall } from "./sets2";
import { bergHQ, growlers } from "./ice";

type Shot = (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>;
const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3, roll = 0) => { s.cam.position.copy(p); s.cam.lookAt(l); if (roll) s.cam.rotateZ(roll); s.cam.updateMatrixWorld(); };
const T = (r: number, g: number, b: number): [number, number, number] => [r, g, b];
const WT = T(1.0, 0.9, 0.8), NT = T(0.74, 0.8, 1.0);
const pick = <X,>(a: X[], r: () => number) => a[Math.floor(r() * a.length) % a.length];
const glowM = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

// ---------------- route map, drawn procedurally and 1.5x larger than the frame so the bleed is real map ----------------
// coordinates are the 1080x1920 frame of the validated P04 drawing; the canvas covers [-270,1350] x [-480,2400]
export type MapTag = [number, number, string, number, number];
export function mapPlane(o: { tags: MapTag[]; route?: number }) {
  const K = 1.1, X0 = -400, Y0 = -1300, Wd = 1880, Hd = 3800;
  const t = canvasTex(Wd * K, Hd * K, (c) => {
    c.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K);
    c.fillStyle = "#060b22"; c.fillRect(X0, Y0, Wd, Hd);
    const g = c.createRadialGradient(540, 900, 0, 540, 900, 1400); g.addColorStop(0, "rgba(60,90,200,0.22)"); g.addColorStop(1, "rgba(60,90,200,0)"); c.fillStyle = g; c.fillRect(X0, Y0, Wd, Hd);
    c.strokeStyle = "rgba(143,166,255,0.08)"; c.lineWidth = 2;
    for (let x = -380; x < 1500; x += 110) { c.beginPath(); c.moveTo(x, Y0); c.quadraticCurveTo(x + 60, 960, x, Y0 + Hd); c.stroke(); }
    for (let y = -1240; y < 2500; y += 150) { c.beginPath(); c.moveTo(X0, y); c.quadraticCurveTo(540, y - 40, X0 + Wd, y); c.stroke(); }
    // land: Ireland, Great Britain, France / Europe to the right, North America bottom-left, all running off the edges
    c.fillStyle = "rgba(44,62,128,0.95)"; c.strokeStyle = "rgba(160,185,255,0.6)"; c.lineWidth = 4;
    const land = (pts: number[][]) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], [px, py] = pts[i - 1]; c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } c.closePath(); c.fill(); c.stroke(); };
    land([[640, 560], [690, 520], [735, 590], [728, 680], [660, 705], [608, 650], [640, 560]]);
    land([[770, 300], [840, 180], [900, 120], [960, 220], [940, 330], [1010, 420], [1060, 560], [1080, 700], [990, 760], [900, 760], [860, 700], [800, 640], [760, 560], [790, 470], [770, 300]]);
    land([[1360, 600], [1200, 700], [1110, 770], [990, 820], [930, 860], [960, 960], [1040, 1080], [1000, 1220], [1060, 1400], [1360, 1500]]);
    land([[-280, 900], [-120, 960], [40, 1040], [150, 1160], [230, 1260], [210, 1380], [140, 1470], [160, 1600], [90, 1760], [40, 1950], [-60, 2200], [-280, 2420]]);
    // route Southampton > Cherbourg > Queenstown > New York, dashed gold
    const route = new Path2D("M880,700 L905,800 Q820,720 700,640 C540,780 330,1080 200,1300");
    c.save(); c.filter = "blur(6px)"; c.strokeStyle = "rgba(245,185,66,0.35)"; c.lineWidth = 10; c.stroke(route); c.restore();
    c.setLineDash([16, 14]); c.lineCap = "round"; c.strokeStyle = "#f5b942"; c.lineWidth = 5; c.stroke(route); c.setLineDash([]);
    for (const [x, y, txt, tx, ty] of o.tags) {
      c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
      c.fillStyle = "#f5b942"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.stroke();
      if (!txt) continue;
      c.font = "800 30px Montserrat, Inter, Arial, sans-serif"; const w = c.measureText(txt).width + 46;
      c.fillStyle = "#0a0c16"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.roundRect(tx - w / 2, ty - 27, w, 54, 27); c.fill(); c.stroke();
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, tx, ty + 1);
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(Wd / 100, Hd / 100), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.15, 1.15, 1.2) }));
  m.rotation.x = -Math.PI / 2; m.position.set((X0 + Wd / 2) / 100 - 5.4, 0, (Y0 + Hd / 2) / 100 - 9.6); m.layers.set(NOINK);
  return m;
}
export const ROUTE_TAGS: MapTag[] = [[880, 700, "SOUTHAMPTON", 860, 560], [905, 800, "CHERBOURG", 880, 920], [700, 640, "QUEENSTOWN", 560, 480], [200, 1300, "NEW YORK", 300, 1460]];

export const SHOTS4: Record<string, Shot> = {
  // ---- P01x: "Ils se trompaient": the name on the bow slides under the black, icy water ----
  P01x: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 40);
    nightSea(s, { ship: false, seaTime: 4 });
    const g = new THREE.Group(); s.scene.add(g);
    hullWall(g, -30, 30, { lit: 0.55, top: 18 });
    // the name in gilded capitals near the stem
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.5), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1200, 200, (c) => { c.font = "700 150px Georgia, 'Times New Roman', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#e8c070"; c.strokeStyle = "#7a5420"; c.lineWidth = 5; c.fillText("TITANIC", 600, 104); c.strokeText("TITANIC", 600, 104); }), color: new THREE.Color(1.3, 1.15, 0.9) }));
    nm.position.set(14, 14.4, 0.05); g.add(nm);
    // the bow is going down: the whole side tilts, the sea already over the lower portholes
    g.rotation.z = -0.16; g.position.set(0, -6.5, 0);
    const r = rnd(4);
    for (let i = 0; i < 14; i++) { const sz = 0.3 + r() * 0.9, b = bergHQ(300 + i, sz, sz * 0.6, { res: 0.3, foam: false, glow: 2 }); b.position.set(-4 + r() * 30, -0.05, 2 + r() * 14); b.rotation.y = r() * 6; s.scene.add(b); }
    growlers(s.scene, 20, 14, 6, 10, 9);
    // foam where the water meets the plating
    const foam = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.9, 1.1), transparent: true, opacity: 0.55, depthWrite: false });
    for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.3 + r() * 0.8, 10).rotateX(-Math.PI / 2), foam); f.position.set(-10 + r() * 34, 0.12, 0.2 + r() * 1.2); f.layers.set(NOINK); s.scene.add(f); }
    for (let i = 0; i < 10; i++) haze(s.scene, v3(-5 + r() * 30, 0.6 + r(), 0.8 + r()), "#cfe0ff", 1.5 + r() * 2, 0.25);
    camAt(s, v3(4, 1.6, 16), v3(13, 5.2, 0), 0.02);
    sunFrom(s, v3(0.3, 1, 0.6), v3(10, 4, 0), 30);
    finish(s, G_NIGHT, 17, 1.0);
  },

  // ---- P04 rebuilt on the full-bleed map ----
  P04: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 52); s.scene.background = new THREE.Color("#02040e"); s.scene.fog = null;
    s.scene.add(mapPlane({ tags: ROUTE_TAGS }));
    const P = (px: number, py: number) => v3(px / 100 - 5.4, 0, py / 100 - 9.6);
    for (const [x, y] of [[880, 700], [905, 800], [700, 640], [200, 1300]] as const) s.scene.add(glowSprite(P(x, y).setY(0.05), [0.6, 0.42, 0.15], 0.5));
    camAt(s, v3(0.2, 13.5, 12), v3(0, 0, 0.6));
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 0, 0), 12);
    finish(s, G_NIGHT, 17, 0.5, { fadeNear: 30, fadeFar: 60 });
  },

  // ---- P07g: the grand staircase under its glass dome, first class coming down for dinner ----
  P07g: async (cv) => {
    const s = stage(cv, INTERIOR, 50); s.scene.background = new THREE.Color("#120c08");
    const g = s.scene, oak = M("#ffffff", { map: planks("#a8743e", "#6a4420", 8, [2, 2]) }), gold = M("#d8b060", { emissive: new THREE.Color(0.08, 0.05, 0.0) });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), M("#ffffff", { map: canvasTex(512, 512, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? "#e8e0cc" : "#7a2a22"; c.fillRect(i * 64, j * 64, 64, 64); } }, [6, 6]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const pan = canvasTex(512, 512, (c) => { c.fillStyle = "#b07a44"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#6a4420"; c.lineWidth = 8; for (let x = 0; x < 512; x += 128) { c.strokeRect(x + 14, 24, 100, 200); c.strokeRect(x + 14, 260, 100, 230); } c.strokeStyle = "rgba(255,220,160,0.25)"; c.lineWidth = 3; for (let x = 0; x < 512; x += 128) c.strokeRect(x + 22, 32, 84, 184); }, [4, 2]);
    box(g, 20, 9, 0.3, M("#ffffff", { map: pan }), 0, 4.5, -7); box(g, 0.3, 9, 14, M("#ffffff", { map: pan }), -8, 4.5, 0); box(g, 0.3, 9, 14, M("#ffffff", { map: pan }), 8, 4.5, 0);
    // the staircase: a wide lower flight to a landing, then splitting left and right
    for (let i = 0; i < 12; i++) { box(g, 5.2, 0.17, 0.32, oak, 0, 0.085 + i * 0.17, -1.2 - i * 0.3); box(g, 5.4, 0.04, 0.34, M("#7a2a22"), 0, 0.17 + i * 0.17 + 0.005, -1.2 - i * 0.3); }
    box(g, 9, 0.2, 2.2, oak, 0, 2.04, -5.9);
    for (const side of [-1, 1]) { for (let i = 0; i < 12; i++) box(g, 0.3, 0.17, 2.0, oak, side * (4.65 + i * 0.3), 2.14 + 0.085 + i * 0.17, -5.9); box(g, 1.6, 0.25, 3, oak, side * 8.4, 4.2, -5.6); }
    // balustrades: gilded wrought iron between oak posts, the cherub newel lamp
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 12; i++) rod(g, v3(side * 2.7, 0.17 * i + 0.17, -1.2 - i * 0.3), v3(side * 2.7, 0.17 * i + 1.05, -1.2 - i * 0.3), 0.018, gold);
      rod(g, v3(side * 2.7, 1.1, -1.1), v3(side * 2.7, 3.07, -4.9), 0.06, M("#6a4420"));
      box(g, 0.32, 1.25, 0.32, M("#8a5a2e"), side * 2.7, 0.62, -1.05);
      const lampP = v3(side * 2.7, 1.55, -1.05); cyl(g, 0.03, 0.03, 0.4, gold, lampP.x, 1.35, lampP.z, 8);
      const gb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), glowM(3, 2.4, 1.5)); gb.position.copy(lampP).setY(1.62); gb.layers.set(NOINK); g.add(gb); g.add(glowSprite(gb.position.clone(), [0.7, 0.5, 0.25], 1.4));
    }
    for (const side of [-1, 1]) { rod(g, v3(side * 4.5, 3.0, -4.85), v3(side * 8, 5.1, -4.85), 0.05, M("#6a4420")); for (let i = 0; i <= 12; i++) rod(g, v3(side * (4.5 + i * 0.3), 2.2 + i * 0.17, -4.85), v3(side * (4.5 + i * 0.3), 3.0 + i * 0.17, -4.85), 0.015, gold); }
    // carved clock panel on the landing wall
    const clk = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = "#8a5a2e"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#5a3818"; c.lineWidth = 10; c.strokeRect(10, 10, 236, 236); c.fillStyle = "#f2ead6"; c.beginPath(); c.arc(128, 118, 46, 0, 7); c.fill(); c.strokeStyle = "#2a2018"; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(128, 118); c.lineTo(128, 86); c.moveTo(128, 118); c.lineTo(150, 124); c.stroke(); c.fillStyle = "#c9a25a"; c.fillRect(40, 190, 176, 18); }) }));
    clk.position.set(0, 3.4, -6.84); g.add(clk);
    // the iron-and-glass dome overhead
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(1024, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#fff4d6"); gr.addColorStop(1, "#e2c48a"); c.fillStyle = gr; c.fillRect(0, 0, 1024, 256); c.strokeStyle = "#4a3820"; c.lineWidth = 6; for (let x = 0; x < 1024; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); } for (let y = 40; y < 256; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); } }), color: new THREE.Color(1.25, 1.15, 0.95) }));
    dome.position.set(0, 7.4, -2.5); dome.scale.set(1.2, 0.45, 1.2); dome.layers.set(NOINK); g.add(dome);
    box(g, 20, 0.3, 14, M("#efe6d2"), 0, 9.0, 0).visible = true;
    g.children[g.children.length - 1].position.y = 9.6;
    // chandelier
    const ch = v3(0, 5.6, -2.5); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glowM(3, 2.3, 1.4)); b.position.set(ch.x + Math.cos(a) * 0.7, ch.y, ch.z + Math.sin(a) * 0.7); b.layers.set(NOINK); g.add(b); }
    g.add(glowSprite(ch, [0.7, 0.5, 0.25], 3)); rod(g, ch, ch.clone().setY(9), 0.02, gold);
    for (const [x, y, z] of [[0, 6.4, -2.5], [-4, 3.5, -4], [4, 3.5, -4], [0, 3, 2]] as const) { const l = new THREE.PointLight(new THREE.Color(1.0, 0.75, 0.48), 2.4, 16, 1.3); l.position.set(x, y, z); g.add(l); }
    for (const [x, z] of [[-7.8, -2], [-7.8, 2], [7.8, -2], [7.8, 2], [-4, -6.8], [4, -6.8]] as const) { const p = v3(x, 2.6, z); const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glowM(3, 2.3, 1.3)); b.position.copy(p); b.layers.set(NOINK); g.add(b); g.add(glowSprite(p, [0.7, 0.48, 0.22], 1.6)); }
    // a door frame in the foreground of the cabin
    palm(g, -5.5, -1, 2.4, 3); palm(g, 5.5, -1, 2.4, 5);
    const c = v3(0.4, 1.1, 4.8); camAt(s, c, v3(0, 2.5, -3.5));
    const j: Promise<unknown>[] = [];
    j.push(card(g, { ...kv("LADY"), pose: "stand", expr: "soulage" }, v3(-0.6, 0.17 * 5, -1.2 - 5 * 0.3), 0.2, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("GENT"), pose: "stand", expr: "neutre" }, v3(0.4, 0.17 * 6, -1.2 - 6 * 0.3), 0.1, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("LADY", { torso: "#7a2a3a", sleeve: "#7a2a3a", skirt: "#6a2232", legs: "#6a2232", hairCol: "#a8783a", feather: false }), pose: "stand", expr: "soulage" }, v3(-5.6, 2.14 + 0.17 * 4 + 0.17, -5.9), 0.9, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(2001, "rich", "m"), pose: "point", expr: "soulage" }, v3(6.2, 2.14 + 0.17 * 6 + 0.17, -5.9), -0.9, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(2002, "rich", "f"), pose: "stand", expr: "neutre" }, v3(0.85, 0, 1.5), 2.6, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(2003, "rich", "m"), pose: "toast", expr: "soulage" }, v3(-0.7, 0, 1.9), 2.2, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(2004, "rich", "f"), pose: "stand", expr: "soulage" }, v3(1.3, 0.17 * 2, -1.2 - 2 * 0.3), 0, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(2005, "rich", "m"), pose: "stand", expr: "neutre" }, v3(-1.5, 0.17 * 9, -1.2 - 9 * 0.3), 0, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(2006, "rich", "f"), pose: "stand", expr: "neutre" }, v3(1.0, 0.17 * 10, -1.2 - 10 * 0.3), 0, s.cam, { tint: WT }));
    await Promise.all(j);
    sunFrom(s, v3(0.2, 1, 0.5), v3(0, 2, -3), 10);
    finish(s, G_WARM, c.distanceTo(v3(0, 1.4, -2.2)), 0.9);
  },

  // ---- P07s: a first-class suite: canopy bed, fireplace, panelling; she sits at her dressing table ----
  P07s: async (cv) => {
    const s = stage(cv, INTERIOR, 48); s.scene.background = new THREE.Color("#120c08");
    const g = s.scene, W = 6, D = 5, Hh = 2.9;
    rug(g, 0, 0, W, D, false, 9);
    const pan = canvasTex(512, 256, (c) => { c.fillStyle = "#3e5a4c"; c.fillRect(0, 0, 512, 186); c.fillStyle = "rgba(200,170,110,0.18)"; for (let x = 0; x < 512; x += 32) for (let y = 8; y < 180; y += 40) { c.beginPath(); c.ellipse(x + 16 + ((y / 40) % 2) * 16, y + 12, 6, 11, 0, 0, 7); c.fill(); } c.strokeStyle = "#c9a25a"; c.lineWidth = 5; for (let x = 0; x < 512; x += 128) c.strokeRect(x + 12, 18, 104, 150); c.fillStyle = "#7a4e2a"; c.fillRect(0, 186, 512, 70); c.strokeStyle = "#c9a25a"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 182); c.lineTo(512, 182); c.stroke(); }, [3, 1]);
    box(g, W, Hh, 0.12, M("#ffffff", { map: pan }), 0, Hh / 2, -D / 2); box(g, 0.12, Hh, D, M("#ffffff", { map: pan }), -W / 2, Hh / 2, 0); box(g, 0.12, Hh, D, M("#ffffff", { map: pan }), W / 2, Hh / 2, 0);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#f4eee2")); ce.rotation.x = Math.PI / 2; ce.position.y = Hh; g.add(ce);
    // canopy bed with gilt posts and a damask cover
    const bx = -1.3, bz = -1.2, brass = M("#d0a860", { emissive: new THREE.Color(0.06, 0.04, 0) });
    box(g, 1.7, 0.5, 2.1, M("#e8dcc6"), bx, 0.35, bz); box(g, 1.75, 0.12, 2.15, M("#8a2a3a"), bx, 0.62, bz + 0.05); box(g, 1.5, 0.16, 0.45, M("#f6f2ea"), bx, 0.72, bz - 0.75);
    for (const [dx, dz] of [[-0.85, -1.05], [0.85, -1.05], [-0.85, 1.05], [0.85, 1.05]] as const) cyl(g, 0.04, 0.04, 2.3, brass, bx + dx, 1.15, bz + dz, 10);
    box(g, 1.8, 0.25, 2.2, M("#8a2a3a"), bx, 2.3, bz); box(g, 1.7, 1.4, 0.05, M("#c9b48a"), bx, 1.4, bz - 1.07);
    // fireplace with a warm glow, a mirror above
    box(g, 1.3, 1.1, 0.3, M("#e6dccb"), 1.6, 0.55, -D / 2 + 0.16); box(g, 0.7, 0.55, 0.05, M("#1a0e08"), 1.6, 0.4, -D / 2 + 0.32);
    g.add(glowSprite(v3(1.6, 0.35, -D / 2 + 0.4), [0.9, 0.45, 0.15], 1.0)); const fire = new THREE.PointLight(new THREE.Color(1.2, 0.55, 0.2), 1.4, 5, 1.5); fire.position.set(1.6, 0.4, -D / 2 + 0.6); g.add(fire);
    const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), M("#9aa8b4", { emissive: new THREE.Color(0.1, 0.1, 0.12) })); mir.position.set(1.6, 1.65, -D / 2 + 0.08); g.add(mir); box(g, 1.0, 0.8, 0.03, brass, 1.6, 1.65, -D / 2 + 0.07);
    // dressing table with a lamp, a silver tray of breakfast, flowers
    box(g, 1.1, 0.06, 0.5, M("#8a5a2e"), 2.4, 0.76, 0.5); for (const dx of [-0.5, 0.5]) box(g, 0.06, 0.74, 0.45, M("#6a4420"), 2.4 + dx, 0.37, 0.5);
    flowers(g, 2.1, 0.79, 0.4, 4);
    lamp(g, v3(2.75, 1.15, 0.45), [2.4, 1.7, 1.0], 1.4, 5, 1.0, 0.05);
    for (const [x, z] of [[-1.5, 1.0], [0.6, -0.5]] as const) { const l = new THREE.PointLight(new THREE.Color(1.0, 0.78, 0.5), 0.55, 6, 1.4); l.position.set(x, Hh - 0.3, z); g.add(l); }
    // paintings in gilt frames, sconces, crown moulding, windows with drapes, a chandelier, settee, armchair, wardrobe
    const gilt = M("#c9a050", { emissive: new THREE.Color(0.08, 0.05, 0.0) });
    const paint = (seed: number) => canvasTex(256, 200, (c) => { const r = rnd(seed); const sky = c.createLinearGradient(0, 0, 0, 120); sky.addColorStop(0, pick(["#7a9ab8", "#c8a070", "#8aa0a8"], r)); sky.addColorStop(1, "#e8d8b0"); c.fillStyle = sky; c.fillRect(0, 0, 256, 200);
      c.fillStyle = pick(["#4a6a4a", "#5a6a3a", "#3a5a5a"], r); c.beginPath(); c.moveTo(0, 130); for (let x = 0; x <= 256; x += 32) c.lineTo(x, 110 + r() * 40); c.lineTo(256, 200); c.lineTo(0, 200); c.fill();
      c.fillStyle = "#2a3a2a"; for (let i = 0; i < 3; i++) { const x = 30 + r() * 200; c.beginPath(); c.arc(x, 120 + r() * 20, 14 + r() * 12, 0, 7); c.fill(); c.fillRect(x - 2, 125, 4, 30); }
      c.fillStyle = "rgba(60,40,20,0.25)"; c.fillRect(0, 0, 256, 200); });
    const frame = (w: number, h: number, seed: number, p: THREE.Vector3, ry: number) => { const f = new THREE.Group(); f.position.copy(p); f.rotation.y = ry; g.add(f); box(f, w + 0.12, h + 0.12, 0.04, gilt, 0, 0, 0); const pm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M("#ffffff", { map: paint(seed) })); pm.position.z = 0.025; f.add(pm); };
    frame(0.75, 0.55, 11, v3(-1.3, 2.05, -D / 2 + 0.25), 0); // above the bed, in front of the headboard
    frame(0.55, 0.7, 12, v3(0.35, 1.7, -D / 2 + 0.08), 0);
    frame(0.9, 0.65, 13, v3(-W / 2 + 0.08, 1.75, 0.55), Math.PI / 2);
    frame(0.4, 0.5, 14, v3(2.6, 1.7, -D / 2 + 0.08), 0);
    box(g, W, 0.12, 0.14, gilt, 0, Hh - 0.06, -D / 2 + 0.08); box(g, 0.14, 0.12, D, gilt, -W / 2 + 0.08, Hh - 0.06, 0);
    box(g, W, 0.1, 0.06, M("#c9b48a"), 0, 0.05, -D / 2 + 0.08); box(g, 0.06, 0.1, D, M("#c9b48a"), -W / 2 + 0.08, 0.05, 0);
    for (const p of [v3(-0.15, 1.85, -D / 2 + 0.1), v3(0.85, 1.85, -D / 2 + 0.1), v3(-W / 2 + 0.1, 1.85, -0.6), v3(-W / 2 + 0.1, 1.85, 1.7)]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glowM(3, 2.3, 1.3)); b.position.copy(p); b.layers.set(NOINK); g.add(b); g.add(glowSprite(p, [0.7, 0.48, 0.22], 0.9)); box(g, 0.08, 0.16, 0.04, gilt, p.x, p.y - 0.12, p.z); }
    // two windows on the side wall: night outside, heavy velvet drapes
    for (const z of [-0.9, 1.65]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.85), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.07, 0.14) })); win.position.set(-W / 2 + 0.07, 1.55, z); win.rotation.y = Math.PI / 2; g.add(win);
      for (let k = 0; k < 4; k++) box(g, 0.02, 0.02, 0.6, gilt, -W / 2 + 0.08, 1.15 + k * 0.28, z);
      for (const dz of [-0.42, 0.42]) { const dr = cyl(g, 0.09, 0.13, 2.2, M("#7a2232"), -W / 2 + 0.16, 1.4, z + dz, 10); void dr; }
      box(g, 0.08, 0.22, 1.1, M("#7a2232"), -W / 2 + 0.14, 2.45, z); }
    // chandelier
    const ch = v3(0.3, 2.35, -0.2); rod(g, ch, ch.clone().setY(Hh), 0.015, gilt); for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), glowM(3, 2.3, 1.4)); b.position.set(ch.x + Math.cos(an) * 0.3, ch.y, ch.z + Math.sin(an) * 0.3); b.layers.set(NOINK); g.add(b); }
    g.add(glowSprite(ch, [0.7, 0.5, 0.25], 1.6)); const cl = new THREE.PointLight(new THREE.Color(1.0, 0.78, 0.5), 0.8, 7, 1.3); cl.position.copy(ch).setY(ch.y - 0.2); g.add(cl);
    // bedside table with a lamp, mantel clock and candlesticks, a vase of flowers
    box(g, 0.45, 0.6, 0.4, M("#6a4420"), -0.15, 0.3, -1.95); lamp(g, v3(-0.15, 0.85, -1.95), [2.4, 1.7, 1.0], 1.0, 4, 0.8, 0.04);
    box(g, 1.5, 0.06, 0.36, M("#e6dccb"), 1.6, 1.13, -D / 2 + 0.2); box(g, 0.24, 0.3, 0.12, M("#6a4420"), 1.6, 1.31, -D / 2 + 0.22);
    for (const dx of [-0.55, 0.55]) cyl(g, 0.025, 0.04, 0.3, gilt, 1.6 + dx, 1.31, -D / 2 + 0.22, 8);
    flowers(g, 1.05, 1.16, -D / 2 + 0.24, 5);
    // settee by the windows, an armchair and a low table in the foreground
    const vel = M("#2e5a4a"), wood = M("#6a4420");
    box(g, 0.7, 0.4, 1.6, vel, -W / 2 + 0.5, 0.3, 0.45); box(g, 0.18, 0.55, 1.6, vel, -W / 2 + 0.22, 0.65, 0.45); for (const dz of [-0.8, 0.8]) box(g, 0.7, 0.3, 0.14, vel, -W / 2 + 0.5, 0.55, 0.45 + dz);
    for (const [dx, dz] of [[0.3, 0.75], [-0.3, 0.75], [0.3, -0.75], [-0.3, -0.75]]) cyl(g, 0.03, 0.02, 0.12, wood, -W / 2 + 0.5 + dx, 0.06, 0.45 + dz, 6);
    cyl(g, 0.4, 0.4, 0.04, wood, -1.3, 0.5, 0.9, 20); cyl(g, 0.05, 0.08, 0.5, wood, -1.3, 0.25, 0.9, 8); flowers(g, -1.3, 0.52, 0.9, 6);
    const tea = cyl(g, 0.06, 0.05, 0.1, M("#f2efe8"), -1.15, 0.57, 1.05, 10); void tea;
    const c = v3(1.2, 1.5, 3.5); camAt(s, c, v3(0.15, 1.2, -1.5));
    await card(g, { ...kv("LADY", { torso: "#7a2a4a", sleeve: "#7a2a4a", skirt: "#6a2240", legs: "#6a2240" }), pose: "stand", expr: "neutre" }, v3(-0.2, 0, -0.1), 0.5, s.cam, { tint: WT, act: "talk" });
    await card(g, { ...kv("SECOND", { torso: "#f2efe8", sleeve: "#f2efe8", inner: "#f2efe8", legs: "#18171d", moustache: undefined }), pose: "tray", expr: "neutre", tray: true }, v3(1.0, 0, -1.3), -0.5, s.cam, { tint: WT, act: "serve" });
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 1, 0), 5);
    finish(s, G_WARM, c.distanceTo(v3(-0.2, 1.2, -0.1)), 1.0);
  },

  // ---- P07t: a third-class cabin: two steel bunks, a washbasin, one bulb; a family squeezed in ----
  P07t: async (cv) => {
    const s = stage(cv, INTERIOR, 50); s.scene.background = new THREE.Color("#0c0a08");
    const g = s.scene, W = 2.9, D = 2.6, Hh = 2.4;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#ffffff", { map: planks("#7a5a3a", "#3a2a1a", 6, [1, 1]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const wallT = canvasTex(256, 256, (c) => { c.fillStyle = "#e6e1d2"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#8a7a62"; for (let x = 6; x < 256; x += 24) for (const y of [8, 248]) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); } c.fillStyle = "#cfc6b2"; c.fillRect(126, 0, 4, 256); }, [2, 1]);
    box(g, W, Hh, 0.1, M("#ffffff", { map: wallT }), 0, Hh / 2, -D / 2); box(g, 0.1, Hh, D, M("#ffffff", { map: wallT }), -W / 2, Hh / 2, 0); box(g, 0.1, Hh, D, M("#ffffff", { map: wallT }), W / 2, Hh / 2, 0);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#eeeae0")); ce.rotation.x = Math.PI / 2; ce.position.y = Hh; g.add(ce);
    // two bunk beds, white-painted steel, grey blankets
    const steel = M("#e8e6e0"), blank = M("#7a7468"), pil = M("#f2efe6");
    for (const side of [-1, 1]) { const x = side * 1.0;
      for (const [dx, dz] of [[-0.36, -1.2], [0.36, -1.2], [-0.36, 0.7], [0.36, 0.7]] as const) cyl(g, 0.025, 0.025, 1.9, steel, x + dx, 0.95, dz, 8);
      for (const y of [0.42, 1.42]) { box(g, 0.74, 0.1, 1.9, blank, x, y, -0.25); box(g, 0.5, 0.1, 0.3, pil, x, y + 0.1, -1.05); rod(g, v3(x - 0.37, y + 0.12, -1.2), v3(x - 0.37, y + 0.12, 0.7), 0.015, steel); } }
    // washbasin and a little mirror on the end wall, suitcase and bundles on the floor
    box(g, 0.4, 0.08, 0.3, M("#f2efe8"), 0, 0.9, -1.15); box(g, 0.3, 0.3, 0.02, M("#9aa8b4"), 0, 1.4, -1.25);
    box(g, 0.6, 0.3, 0.4, M("#6a4a2a"), 1.0, 0.16, 0.45).rotation.y = 0.1; const bd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M("#8a5a3a")); bd.scale.set(1, 0.7, 1); bd.position.set(-1.0, 0.14, 0.55); g.add(bd);
    for (const sx of [-1, 1]) box(g, 0.35, Hh, 0.1, M("#d8d2c2"), sx * (W / 2 - 0.17), Hh / 2, D / 2); box(g, W, 0.3, 0.1, M("#d8d2c2"), 0, Hh - 0.15, D / 2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glowM(3, 2.3, 1.3)); bulb.position.set(0, Hh - 0.15, -0.3); bulb.layers.set(NOINK); g.add(bulb); g.add(glowSprite(bulb.position.clone(), [0.6, 0.42, 0.2], 0.8));
    const l = new THREE.PointLight(new THREE.Color(1.0, 0.75, 0.5), 1.4, 5, 1.5); l.position.copy(bulb.position).setY(Hh - 0.3); g.add(l);
    const c = v3(0.3, 1.55, 2.9); camAt(s, c, v3(-0.2, 1.0, -0.6));
    const j: Promise<unknown>[] = [];
    // belongings: folded blankets, a coat and a hat on the bunks, bags on the top berths, coats on hooks, a lifebelt
    const cloth = (col: string) => M(col);
    for (const [x, y, z, col] of [[-1.0, 0.5, 0.35, "#5a6a7a"], [1.0, 0.5, 0.4, "#8a6a4a"], [-1.0, 1.5, 0.3, "#6a5a4a"], [1.0, 1.5, 0.25, "#5a4a3a"]] as const) { box(g, 0.55, 0.12, 0.4, cloth(col), x, y + 0.06, z); box(g, 0.55, 0.06, 0.4, cloth("#cfc6b2"), x, y + 0.15, z); }
    const coat = box(g, 0.5, 0.05, 0.8, cloth("#2e2a26"), -1.0, 0.5, -0.4); coat.rotation.y = 0.25;
    const hat = cyl(g, 0.1, 0.1, 0.09, cloth("#2a2420"), -0.9, 0.52, -0.75, 14); void hat; cyl(g, 0.16, 0.16, 0.015, cloth("#2a2420"), -0.9, 0.48, -0.75, 14);
    const shawl = box(g, 0.6, 0.04, 0.5, cloth("#8a3a2a"), 1.0, 0.5, -0.6); shawl.rotation.y = -0.3;
    const bag = (x: number, y: number, z: number, col: string, ry: number) => { const m = box(g, 0.42, 0.26, 0.24, cloth(col), x, y + 0.13, z); m.rotation.y = ry; rod(g, v3(x - 0.1, y + 0.27, z), v3(x + 0.1, y + 0.27, z), 0.02, cloth("#3a2a1a")); };
    bag(-1.0, 1.47, -0.55, "#6a4a2a", 0.2); bag(1.0, 1.47, -0.7, "#4a3a2a", -0.3); bag(1.0, 0.47, 0.05, "#7a5a3a", 0.5);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), cloth("#9a7a5a")); bun.scale.set(1, 0.7, 1.1); bun.position.set(-1.0, 1.58, 0.0); g.add(bun);
    // coats and a cap on hooks on the end wall, a small shelf with a tin mug and a framed photo
    for (const [x, col] of [[-0.55, "#3a3430"], [0.5, "#5a4a3a"]] as const) { rod(g, v3(x, 1.9, -D / 2 + 0.05), v3(x, 1.9, -D / 2 + 0.14), 0.012, steel); const cm = box(g, 0.32, 0.75, 0.06, cloth(col), x, 1.5, -D / 2 + 0.12); cm.rotation.z = 0.04; }
    box(g, 0.6, 0.03, 0.16, M("#8a6a4a"), 0, 1.75, -D / 2 + 0.1); cyl(g, 0.035, 0.035, 0.08, M("#9aa0a8"), 0.15, 1.81, -D / 2 + 0.1, 10);
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.16), M("#ffffff", { map: canvasTex(64, 84, (c) => { c.fillStyle = "#3a2a1a"; c.fillRect(0, 0, 64, 84); c.fillStyle = "#b8a88a"; c.fillRect(6, 6, 52, 72); c.fillStyle = "#5a4a3a"; c.beginPath(); c.arc(24, 36, 8, 0, 7); c.arc(40, 34, 8, 0, 7); c.fill(); c.fillRect(14, 46, 38, 28); }) })); ph.position.set(-0.12, 1.85, -D / 2 + 0.1); ph.rotation.x = -0.1; g.add(ph);
    const lb = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 20), M("#e8e2d6")); lb.position.set(W / 2 - 0.08, 1.75, 0.95); lb.rotation.y = Math.PI / 2; g.add(lb);
    for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.062, 6, 4, 0.35), M("#b83a2a")); st.position.copy(lb.position); st.rotation.set(0, Math.PI / 2, k * Math.PI / 2 - 0.17); g.add(st); }
    // the family, standing in the narrow aisle: mother and baby at the back, father with the boy in front
    j.push(card(g, { ...kv("WOMAN", { hat: "scarf", hatCol: "#6a5a4a" }), pose: "child", expr: "inquiet" }, v3(-0.05, 0, -0.75), 0, s.cam, { tint: WT, act: "rock" }));
    j.push(card(g, { ...kv("MAN"), pose: "stand", expr: "neutre" }, v3(0.3, 0, 0.15), 0, s.cam, { tint: WT, act: "father" }));
    j.push(card(g, { ...kv("KID"), pose: "stand", expr: "neutre" }, v3(-0.3, 0, 0.45), 0, s.cam, { tint: WT, act: "kid" }));
    await Promise.all(j);
    sunFrom(s, v3(0.2, 1, 0.4), v3(0, 1, -0.3), 3);
    finish(s, G_WARM, c.distanceTo(v3(-0.3, 1.0, -0.1)), 0.8);
  },
};
void lantern; void NT; void G_NIGHT;
