// Shots added for the final script: third-class room, wireless room, ice-warning map, captain, bow at speed,
// the owners' meeting, the lifeboat plan, the boat deck before the panic, a half-empty boat lowered, the stern going under.
import { G_FLASH, THREE, stage, finish, NIGHT_OUT, INTERIOR, G_NIGHT, G_WARM, FINISH_FLASH, sunFrom, lamp, lantern, box, cyl, rod, rope, M, v3, glowSprite, rnd, canvasTex, Stage, NOINK, haze, planks } from "./env";
import { card, kv, variety } from "./cards";
import { nightSea } from "./sets";
import { hullWall, bridgeSet, boatDeck } from "./sets2";
import { buildTitanic, HULL_H, HALF } from "../ship";
import { lifeboat } from "../hook3d";

type Shot = (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>;
const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3, roll = 0) => { s.cam.position.copy(p); s.cam.lookAt(l); if (roll) s.cam.rotateZ(roll); s.cam.updateMatrixWorld(); };
const T = (r: number, g: number, b: number): [number, number, number] => [r, g, b];
const NT = T(0.74, 0.8, 1.0), WT = T(1.0, 0.9, 0.8);
const pick = <X,>(a: X[], r: () => number) => a[Math.floor(r() * a.length) % a.length];
const glowM = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

function label(text: string, gold = false, scale = 1) {
  const fs = 34, pad = 20; const tmp = document.createElement("canvas").getContext("2d")!; tmp.font = `800 ${fs}px Inter, Arial, sans-serif`;
  const w = Math.ceil(tmp.measureText(text).width) + pad * 2, h = fs + pad;
  const t = canvasTex(w, h, (c) => { c.fillStyle = "rgba(6,10,30,0.92)"; c.strokeStyle = gold ? "#ffc83d" : "#e8eefc"; c.lineWidth = 3; const r = h / 2; c.beginPath(); c.moveTo(r, 1.5); c.lineTo(w - r, 1.5); c.arc(w - r, r, r - 1.5, -Math.PI / 2, Math.PI / 2); c.lineTo(r, h - 1.5); c.arc(r, r, r - 1.5, Math.PI / 2, Math.PI * 1.5); c.fill(); c.stroke();
    c.fillStyle = gold ? "#ffc83d" : "#f2f5ff"; c.font = `800 ${fs}px Inter, Arial, sans-serif`; c.textBaseline = "middle"; c.textAlign = "center"; c.fillText(text, w / 2, h / 2 + 1); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 100 * scale, h / 100 * scale), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false })); m.layers.set(NOINK); m.renderOrder = 10; return m;
}

export const SHOTS3: Record<string, Shot> = {
  // ---- P08: moonless night, a sea like oil; the camera tilts down from the stars to the lit ship far off ----
  P08: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 40);
    nightSea(s, { seaTime: 5 });
    camAt(s, v3(-40, 10, 820), v3(0, 34, 0));
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 10, 0), 160);
    finish(s, G_NIGHT, 520, 0.3, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },
  // ---- P06c: third-class general room: white steel walls, pine benches, bare bulbs, families with their bundles ----
  P06c: async (cv) => {
    const s = stage(cv, INTERIOR, 48); s.scene.background = new THREE.Color("#0c0a08");
    const g = s.scene, W = 9, D = 14, Hh = 2.7;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#ffffff", { map: planks("#8a6a48", "#4a3420", 12, [2, 3]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const wallT = canvasTex(512, 256, (c) => { c.fillStyle = "#e9e4d6"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#cfc6b2"; for (let x = 0; x < 512; x += 128) c.fillRect(x, 0, 4, 256); c.fillRect(0, 196, 512, 4); c.fillStyle = "#8a7a62"; for (let x = 8; x < 512; x += 32) for (const y of [10, 186]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
      const gr = c.createLinearGradient(0, 200, 0, 256); gr.addColorStop(0, "#b9ab90"); gr.addColorStop(1, "#8c7c62"); c.fillStyle = gr; c.fillRect(0, 200, 512, 56); }, [4, 1]);
    const wm = M("#ffffff", { map: wallT });
    box(g, W, Hh, 0.15, wm, 0, Hh / 2, -D / 2); box(g, 0.15, Hh, D, wm, -W / 2, Hh / 2, 0); box(g, 0.15, Hh, D, wm, W / 2, Hh / 2, 0);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M("#f2eee4")); ce.rotation.x = Math.PI / 2; ce.position.y = Hh; g.add(ce);
    for (let z = -6; z <= 6; z += 1.5) box(g, W, 0.16, 0.12, M("#e2dccd"), 0, Hh - 0.08, z); // deck beams
    // portholes on the side wall (black night outside)
    for (let z = -5.5; z <= 5; z += 2.2) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20), M("#9a7a42")); rim.position.set(W / 2 - 0.09, 1.7, z); rim.rotation.y = Math.PI / 2; g.add(rim); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), M("#0a0e1a")); gl.position.set(W / 2 - 0.08, 1.7, z); gl.rotation.y = -Math.PI / 2; g.add(gl); }
    // long pine tables with slatted benches
    const pine = M("#ffffff", { map: planks("#c49a62", "#8a6436", 5, [2, 1]) });
    for (const x of [-2.4, 1.6]) { box(g, 1.0, 0.06, 10, pine, x, 0.78, -0.5); for (let z = -5; z <= 4; z += 1.8) { box(g, 0.08, 0.76, 0.08, M("#7a5432"), x - 0.4, 0.38, z); box(g, 0.08, 0.76, 0.08, M("#7a5432"), x + 0.4, 0.38, z); }
      for (const dx of [-0.85, 0.85]) { box(g, 0.36, 0.05, 10, pine, x + dx, 0.46, -0.5); box(g, 0.05, 0.4, 10, pine, x + dx + Math.sign(dx) * 0.18, 0.72, -0.5); for (let z = -5; z <= 4; z += 1.8) box(g, 0.06, 0.46, 0.06, M("#7a5432"), x + dx, 0.23, z); } }
    // tin mugs, bread, a bundle tied in cloth
    const r = rnd(4);
    for (let i = 0; i < 18; i++) { const x = pick([-2.6, -2.2, 1.4, 1.8], r), z = -5 + r() * 9.5; cyl(g, 0.04, 0.035, 0.09, M("#a8acb4"), x, 0.855, z, 10); }
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M(pick(["#8a5a3a", "#5a6a7a", "#9a8a5a", "#6a3a3a"], r))); b.scale.set(1, 0.7, 1); b.position.set(pick([-3.6, 0.0, 3.6], r), 0.15, -4 + r() * 8); g.add(b); }
    for (const z of [-4.5, -1.5, 1.5, 4.5]) for (const x of [-2.4, 1.6]) { const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glowM(3, 2.3, 1.3)); bulb.position.set(x, Hh - 0.25, z); bulb.layers.set(NOINK); g.add(bulb); g.add(glowSprite(v3(x, Hh - 0.25, z), [0.6, 0.42, 0.2], 0.9)); rod(g, v3(x, Hh, z), v3(x, Hh - 0.2, z), 0.01, M("#2a2622")); }
    for (const [x, z] of [[-2.4, -3], [1.6, 1.5], [-2.4, 3.5]] as const) { const l = new THREE.PointLight(new THREE.Color(1.0, 0.75, 0.5), 1.6, 9, 1.4); l.position.set(x, Hh - 0.4, z); g.add(l); }
    const c = v3(0.2, 1.55, 6.2); camAt(s, c, v3(-0.6, 0.95, -2));
    const j: Promise<unknown>[] = [];
    // families at the tables: seated (sunk to bench height), some standing in the aisle
    const seats: [number, number, number][] = [[-3.25, 3.4, Math.PI / 2], [-1.55, 2.6, -Math.PI / 2], [-3.25, 1.0, Math.PI / 2], [-1.55, -0.4, -Math.PI / 2], [-3.25, -2.2, Math.PI / 2], [-1.55, -3.6, -Math.PI / 2], [0.75, 3.0, Math.PI / 2], [2.45, 1.6, -Math.PI / 2], [0.75, -1.0, Math.PI / 2], [2.45, -2.6, -Math.PI / 2], [0.75, -4.2, Math.PI / 2]];
    seats.forEach(([x, z, y], i) => j.push(card(g, { ...variety(900 + i, "poor", i % 4 === 3 ? "k" : undefined), pose: pick(["hug", "stand", "child", "stand"], r), expr: pick(["neutre", "soulage", "inquiet", "neutre"], r) }, v3(x, 0, z), y, s.cam, { tint: WT, sink: 0.36 })));
    j.push(card(g, { ...kv("WOMAN", { shawl: "#6a3a32", hat: "scarf", hatCol: "#6a5a4a" }), pose: "child", expr: "soulage" }, v3(-0.55, 0, 1.9), 0.4, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("KID"), pose: "stand", expr: "soulage" }, v3(-0.15, 0, 2.05), 0.2, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("MAN"), pose: "stand", expr: "neutre" }, v3(0.1, 0, -1.4), 0.0, s.cam, { tint: WT }));
    j.push(card(g, { ...variety(950, "poor", "m"), pose: "point", expr: "soulage" }, v3(3.3, 0, -1.8), -0.6, s.cam, { tint: WT }));
    await Promise.all(j);
    sunFrom(s, v3(0.2, 1, 0.4), v3(0, 1, 0), 9);
    finish(s, G_WARM, c.distanceTo(v3(-0.2, 1.2, 0.4)), 0.7);
  },

  // ---- PW: the Marconi room: the operator at his set, warnings pinned up, the spark crackling blue ----
  PW: async (cv) => {
    const s = stage(cv, INTERIOR, 46); s.scene.background = new THREE.Color("#07060a");
    const g = s.scene;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), M("#ffffff", { map: planks("#6a4a2e", "#3a2414", 10, [1, 1]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const pan = canvasTex(512, 256, (c) => { c.fillStyle = "#5a3a22"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#3a2414"; c.lineWidth = 6; for (let x = 0; x < 512; x += 128) c.strokeRect(x + 10, 14, 108, 228); c.strokeStyle = "rgba(255,210,150,0.12)"; c.lineWidth = 2; for (let x = 0; x < 512; x += 128) c.strokeRect(x + 16, 20, 96, 216); }, [2, 1]);
    box(g, 4, 2.6, 0.1, M("#ffffff", { map: pan }), 0, 1.3, -1.2); box(g, 0.1, 2.6, 4, M("#ffffff", { map: pan }), -1.6, 1.3, 0.6);
    // desk and the apparatus: tuner boxes with dials, brass knobs, the spark gap, the key
    box(g, 2.6, 0.06, 0.8, M("#7a5030"), 0, 0.78, -0.75); box(g, 2.6, 0.74, 0.05, M("#5a3820"), 0, 0.38, -0.36);
    const ebon = M("#1c1a1c"), brass = M("#c9a24a", { emissive: new THREE.Color(0.05, 0.035, 0.0) });
    for (const [x, w, h] of [[-0.85, 0.55, 0.4], [-0.2, 0.6, 0.55], [0.5, 0.5, 0.35]] as const) { box(g, w, h, 0.35, M("#3a2a20"), x, 0.81 + h / 2, -0.95); box(g, w - 0.04, h - 0.04, 0.01, ebon, x, 0.81 + h / 2, -0.77);
      for (let i = 0; i < 2; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), M("#efe8d8")); d.position.set(x - w / 4 + i * w / 2, 0.81 + h * 0.62, -0.764); g.add(d); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.03, 12), brass); n.rotation.x = Math.PI / 2; n.position.set(x - w / 4 + i * w / 2, 0.81 + h * 0.25, -0.75); g.add(n); } }
    // spark gap on top: a blue-white crackle
    rod(g, v3(-0.32, 1.42, -0.95), v3(-0.25, 1.42, -0.95), 0.012, brass); rod(g, v3(-0.15, 1.42, -0.95), v3(-0.08, 1.42, -0.95), 0.012, brass);
    g.add(glowSprite(v3(-0.2, 1.42, -0.94), [0.5, 0.7, 1.4], 0.5)); g.add(glowSprite(v3(-0.2, 1.42, -0.94), [1.2, 1.4, 2.0], 0.1));
    const sp = new THREE.PointLight(new THREE.Color(0.4, 0.6, 1.4), 1.2, 3, 1.5); sp.position.set(-0.2, 1.45, -0.9); g.add(sp);
    box(g, 0.18, 0.03, 0.1, brass, 0.3, 0.825, -0.5); // morse key
    // telegraph forms with the ice warnings, pinned on the panel and on the desk
    const msgs = ["CARONIA: ICEBERGS, GROWLERS\nAND FIELD ICE, 42°N", "BALTIC: ICEBERGS AND\nLARGE QUANTITIES OF FIELD ICE", "AMERIKA: TWO LARGE\nICEBERGS, 41°27'N", "MESABA: HEAVY PACK ICE AND\nGREAT NUMBER LARGE ICEBERGS", "CALIFORNIAN: THREE\nLARGE BERGS"];
    const form = (txt: string, k: number) => canvasTex(300, 220, (c) => { c.fillStyle = ["#f2ecd8", "#ebe3cc", "#f4efe0"][k % 3]; c.fillRect(0, 0, 300, 220); c.fillStyle = "#7a2a22"; c.font = "800 22px Georgia, serif"; c.fillText("MARCONI", 16, 32); c.fillStyle = "#5a4a3a"; c.font = "13px Georgia, serif"; c.fillText("INTERNATIONAL MARINE", 128, 30); c.strokeStyle = "#a8987a"; c.lineWidth = 1.5; for (let y = 56; y < 210; y += 26) { c.beginPath(); c.moveTo(14, y); c.lineTo(286, y); c.stroke(); }
      c.fillStyle = "#1c2a5a"; c.font = "italic 700 19px Georgia, serif"; txt.split("\n").forEach((l, i) => c.fillText(l, 16, 92 + i * 30)); c.fillStyle = "#c0392b"; c.font = "800 34px Georgia, serif"; c.save(); c.translate(200, 190); c.rotate(-0.12); c.fillText("ICE", 0, 0); c.restore(); });
    const r = rnd(3);
    msgs.forEach((m, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.31), M("#ffffff", { map: form(m, i), side: THREE.DoubleSide })); p.position.set(-0.9 + i * 0.46, 1.95 + (i % 2) * 0.28 - 0.1, -1.14); p.rotation.z = (r() - 0.5) * 0.12; g.add(p); const pin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M("#b8322a")); pin.position.set(p.position.x, p.position.y + 0.12, -1.13); g.add(pin); });
    const dsk = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.31), M("#ffffff", { map: form(msgs[3], 1) })); dsk.rotation.set(-Math.PI / 2, 0, 0.25); dsk.position.set(0.75, 0.815, -0.55); g.add(dsk);
    // green-shaded desk lamp
    cyl(g, 0.012, 0.012, 0.4, brass, 0.95, 1.0, -0.9, 8); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.12, 20, 1, true), M("#1f5a3a", { side: THREE.DoubleSide })); sh.position.set(0.95, 1.22, -0.82); sh.rotation.x = 0.4; g.add(sh);
    lamp(g, v3(0.95, 1.16, -0.78), [2.2, 1.7, 1.0], 1.4, 6, 0.6, 0.04);
    const c = v3(1.45, 1.62, 1.25); camAt(s, c, v3(-0.25, 1.35, -1.0));
    await card(g, { ...kv("SECOND", { torso: "#1f2a44", sleeve: "#1f2a44", inner: "#1f2a44", hair: "crop", hairCol: "#3a2a20", moustache: undefined }), pose: "lever", expr: "inquiet" }, v3(0.25, 0, -0.05), Math.PI + 0.25, s.cam, { tint: WT, sink: 0.3 });
    box(g, 0.45, 0.05, 0.45, M("#5a3820"), 0.25, 0.45, 0.1); // stool
    sunFrom(s, v3(0.5, 1, 0.6), v3(0, 1, -0.5), 4);
    finish(s, G_WARM, c.distanceTo(v3(0.2, 1.3, -0.2)), 1.0);
  },

  // ---- PM: the route map again; five ships ping their warnings; the ice zone lies across the route ahead ----
  PM: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 44); s.scene.background = new THREE.Color("#02040e"); s.scene.fog = null;
    const im = await new THREE.ImageLoader().loadAsync("../style2/frames/P04.png");
    const t = canvasTex(im.width, im.height, (c) => { c.drawImage(im, 0, 0); c.fillStyle = "#060b22"; c.fillRect(0, 0, 1000, 170); c.drawImage(im, 300, 880, 480, 400, 890, 880, 480, 400); c.drawImage(im, 900, 2632, 440, 380, 380, 2632, 440, 380); }); // only the essentials: no Queenstown tag, no ship names
    const map = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 19.2), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.0, 1.0, 1.05) })); map.rotation.x = -Math.PI / 2; map.layers.set(NOINK); s.scene.add(map);
    const P = (px: number, py: number) => v3(px / 100 - 5.4, 0, py / 100 - 9.6);
    const ship = buildTitanic({ lights: 1 }); { const rm: THREE.Object3D[] = []; ship.traverse((o) => { if ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite) rm.push(o); }); rm.forEach((o) => o.parent!.remove(o)); }
    ship.scale.setScalar(0.0045); const at = P(470, 990), next = P(400, 1080);
    ship.position.copy(at).setY(0.05); ship.rotation.y = Math.atan2(-(next.z - at.z), next.x - at.x); s.scene.add(ship);
    s.scene.add(glowSprite(at.clone().setY(0.12), [0.6, 0.45, 0.2], 0.45));
    // the ice field: small glowing white bergs scattered across the route
    const r = rnd(7);
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); const p = P(330 + Math.cos(a) * d * 110, 1110 + Math.sin(a) * d * 60);
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.03 + r() * 0.05, 0.05 + r() * 0.08, 4), glowM(1.2, 1.4, 1.7)); b.position.copy(p).setY(0.04); b.layers.set(NOINK); s.scene.add(b); }
    for (let i = 0; i < 10; i++) s.scene.add(glowSprite(P(300 + r() * 80, 1090 + r() * 50).setY(0.05), [0.25, 0.4, 0.7], 0.8 + r() * 0.6));
    const zone = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.6, 1.0), transparent: true, opacity: 0.12, depthWrite: false })); zone.scale.set(1.35, 1, 0.8); zone.position.copy(P(330, 1110)).setY(0.02); zone.layers.set(NOINK); s.scene.add(zone);
    const zr = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 0.85, 1.4), transparent: true, opacity: 0.8, depthWrite: false })); zr.scale.copy(zone.scale); zr.position.copy(zone.position).setY(0.03); zr.layers.set(NOINK); s.scene.add(zr);
    // the ships that warned: white dots with expanding radio rings and their names
    const ships: [string, number, number][] = [["CARONIA", 560, 930], ["BALTIC", 250, 930], ["AMERIKA", 520, 1210], ["MESABA", 190, 1080], ["CALIFORNIAN", 300, 1290]];
    for (const [n, x, y] of ships) { const p = P(x, y).setY(0.05); s.scene.add(glowSprite(p.clone(), [1.2, 1.3, 1.6], 0.18)); s.scene.add(glowSprite(p.clone(), [0.4, 0.5, 0.9], 0.6));
      for (const k of [0.22, 0.42, 0.62]) { const ring = new THREE.Mesh(new THREE.RingGeometry(k - 0.012, k, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.85, 0.4), transparent: true, opacity: 0.9 - k, depthWrite: false })); ring.position.copy(p); ring.layers.set(NOINK); s.scene.add(ring); }
      void n; }
    const zl = label("ZONE DES GLACES", true, 0.7); zl.rotation.x = -Math.PI / 2 + 0.55; zl.position.copy(P(330, 1110)).add(v3(0, 0.1, 0.75)); s.scene.add(zl);
    camAt(s, v3(-0.6, 6.4, 8.4), P(400, 1160));
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 0, 0), 12);
    finish(s, G_NIGHT, 6, 0.6, { fadeNear: 30, fadeFar: 60 });
  },

  // ---- PC: Captain Smith on the bridge, calm, looking ahead into the dark ----
  PC: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 44);
    nightSea(s, { ship: false });
    const br = new THREE.Group(); br.position.set(0, 24, 0); br.rotation.y = Math.PI / 2; s.scene.add(br);
    bridgeSet(br); br.updateMatrixWorld(true);
    const c = br.localToWorld(v3(5.9, 1.6, -1.6)), l = br.localToWorld(v3(1.9, 1.3, -3.6));
    camAt(s, c, l);
    await card(br, { ...kv("OFFICER", { hairCol: "#b8bcc6", beardCol: "#b4b8c2" }), pose: "stand", expr: "determine" }, v3(2.9, 0, -3.25), Math.PI - 0.15, s.cam, { tint: T(0.92, 0.88, 0.88) });
    await card(br, { ...kv("OFFICER", { beard: undefined, moustache: "waxed", hairCol: "#3a2a20", beardCol: "#3a2a20" }), pose: "stand", expr: "inquiet" }, v3(-1.2, 0, -1.9), Math.PI - 0.9, s.cam, { tint: T(0.85, 0.82, 0.85) });
    sunFrom(s, v3(0.3, 1, -0.2), br.localToWorld(v3(0, 1, 0)), 10);
    finish(s, G_NIGHT, c.distanceTo(br.localToWorld(v3(2.9, 1.6, -3.25))), 1.0);
  },

  // ---- PV: at the bow, water level: the stem cuts the black sea at full speed, a white bow wave ----
  PV: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 50);
    nightSea(s, { trail: 1 });
    const r = rnd(5); const foam = (o: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.95, 1.15), transparent: true, opacity: o, depthWrite: false });
    // bow wave: two sheets of foam peeling off the stem and running aft along each side
    for (const side of [1, -1]) for (let i = 0; i < 60; i++) { const t = i / 60, x = HALF + 1 - t * 70, z = side * (1.5 + t * 14 + (r() - 0.5) * 2); const f = new THREE.Mesh(new THREE.CircleGeometry(1.4 + t * 2.5 + r(), 10).rotateX(-Math.PI / 2), foam(0.7 - t * 0.45)); f.position.set(x, 0.25, z); f.layers.set(NOINK); s.scene.add(f); }
    for (let i = 0; i < 40; i++) s.scene.add(glowSprite(v3(HALF - r() * 30, 0.4 + r() * 2, 3 + r() * 9), [0.35, 0.42, 0.6], 0.3 + r() * 0.6));
    camAt(s, v3(HALF + 16, 1.6, 22), v3(HALF - 30, 9, 2), -0.03);
    sunFrom(s, v3(0.3, 1, 0.6), v3(HALF - 20, 8, 8), 50);
    finish(s, G_NIGHT, 30, 1.0);
  },

  // ---- PR: flash-back: the owners round the plans in a panelled office; one taps the boat deck ----
  PR: async (cv) => {
    const s = stage(cv, INTERIOR, 42); s.scene.background = new THREE.Color("#0b0806");
    const g = s.scene;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), M("#ffffff", { map: planks("#6a4628", "#3a2412", 14, [2, 2]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const pan = canvasTex(512, 256, (c) => { c.fillStyle = "#4a2e1a"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#2a180c"; c.lineWidth = 6; for (let x = 0; x < 512; x += 128) { c.strokeRect(x + 12, 16, 104, 100); c.strokeRect(x + 12, 132, 104, 108); } }, [3, 1]);
    box(g, 10, 3.2, 0.12, M("#ffffff", { map: pan }), 0, 1.6, -2.6);
    // tall window behind (grey daylight of Belfast)
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.0), new THREE.MeshBasicMaterial({ map: canvasTex(128, 192, (c) => { c.fillStyle = "#c8ccd0"; c.fillRect(0, 0, 128, 192); c.strokeStyle = "#3a2a1a"; c.lineWidth = 6; c.strokeRect(0, 0, 128, 192); c.beginPath(); c.moveTo(64, 0); c.lineTo(64, 192); c.moveTo(0, 64); c.lineTo(128, 64); c.moveTo(0, 128); c.lineTo(128, 128); c.stroke(); }), color: new THREE.Color(1.3, 1.3, 1.3) })); win.position.set(-2.4, 1.9, -2.53); win.layers.set(NOINK); g.add(win);
    // the big table with the general arrangement plan spread on it
    box(g, 3.2, 0.08, 1.6, M("#5a3418"), 0, 0.86, 0); for (const [x, z] of [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]] as const) box(g, 0.1, 0.84, 0.1, M("#4a2a12"), x, 0.42, z);
    const plan = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.2), M("#9aa4aa", { map: canvasTex(1024, 440, (c) => { c.fillStyle = "#dfe6ea"; c.fillRect(0, 0, 1024, 440); c.strokeStyle = "#1c3a6a"; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 220); c.quadraticCurveTo(80, 90, 300, 80); c.lineTo(900, 80); c.quadraticCurveTo(990, 90, 1000, 220); c.quadraticCurveTo(990, 350, 900, 360); c.lineTo(300, 360); c.quadraticCurveTo(80, 350, 60, 220); c.stroke();
      for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(380 + i * 150, 220, 34, 24, 0, 0, 7); c.stroke(); } c.lineWidth = 2; for (let i = 0; i < 8; i++) for (const y of [102, 316]) { c.strokeRect(330 + i * 70, y - 12, 54, 22); } c.fillStyle = "#2a4a7a"; c.font = "700 22px Georgia"; c.fillText("R.M.S. TITANIC — BOAT DECK", 360, 410); }) }));
    plan.rotation.x = -Math.PI / 2; plan.position.set(0, 0.905, 0); g.add(plan);
    // pendant lamp over the table
    rod(g, v3(0, 3.2, 0), v3(0, 2.2, 0), 0.01, M("#2a2622")); const shd = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 24, 1, true), M("#2a4a32", { side: THREE.DoubleSide })); shd.position.set(0, 2.15, 0); g.add(shd);
    lamp(g, v3(0, 2.05, 0), [2.0, 1.5, 0.9], 1.0, 6, 0.7, 0.05);
    const c = v3(0.5, 2.0, 2.7); camAt(s, c, v3(-0.1, 0.95, -0.5));
    const j: Promise<unknown>[] = [];
    j.push(card(g, { ...kv("GENT", { hair: "crop", hairCol: "#7a6a5a", beard: undefined, moustache: "big", beardCol: "#7a6a5a", style: "jacket", inner: "#18171d" }), pose: "point", expr: "determine" }, v3(-0.6, 0, -1.05), 0.15, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("OLD", { torso: "#22202a", inner: "#22202a", sleeve: "#22202a", legs: "#22202a", moustache: "walrus" }), pose: "stand", expr: "neutre" }, v3(0.7, 0, -1.0), -0.15, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("SECOND", { torso: "#2a2a30", sleeve: "#2a2a30", inner: "#2a2a30", legs: "#2a2a30", beard: "full", beardCol: "#3a2a20" }), pose: "stand", expr: "inquiet" }, v3(-1.85, 0, -0.2), 1.3, s.cam, { tint: WT }));
    j.push(card(g, { ...kv("GENT", { hair: "bowler", hat: "bowler", hatCol: "#1c1a1e", beard: "goatee" }), pose: "stand", expr: "neutre" }, v3(1.85, 0, -0.3), -1.2, s.cam, { tint: WT }));
    await Promise.all(j);
    sunFrom(s, v3(-0.4, 1, 0.4), v3(0, 1, 0), 5);
    finish(s, G_FLASH, c.distanceTo(v3(0, 1.1, -0.9)), 0.8, {}, FINISH_FLASH);
  },

  // ---- PP: top-down on the plan: 20 boats drawn in ink, the rest of the davit places crossed out in red ----
  PP: async (cv) => {
    const s = stage(cv, INTERIOR, 40); s.scene.background = new THREE.Color("#0b0806");
    const g = s.scene;
    const wood = new THREE.Mesh(new THREE.PlaneGeometry(6, 8), M("#ffffff", { map: planks("#5a3418", "#2a160a", 8, [1, 1]) })); wood.rotation.x = -Math.PI / 2; g.add(wood);
    // the boat deck seen from above, bow up: 16 boats in davits along the sides + 4 collapsibles; dashed places struck out
    const tex = canvasTex(1100, 2400, (c) => { c.fillStyle = "#e6ebee"; c.fillRect(0, 0, 1100, 2400);
      c.strokeStyle = "rgba(42,74,122,0.18)"; c.lineWidth = 1; for (let x = 0; x < 1100; x += 25) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 2400); c.stroke(); } for (let y = 0; y < 2400; y += 25) { c.beginPath(); c.moveTo(0, y); c.lineTo(1100, y); c.stroke(); }
      c.strokeStyle = "#2a4a7a"; c.lineWidth = 5; c.beginPath(); c.moveTo(550, 60); c.quadraticCurveTo(850, 260, 860, 700); c.lineTo(860, 2150); c.quadraticCurveTo(850, 2330, 550, 2350); c.quadraticCurveTo(250, 2330, 240, 2150); c.lineTo(240, 700); c.quadraticCurveTo(250, 260, 550, 60); c.stroke();
      c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(550, 760 + i * 380, 70, 50, 0, 0, 7); c.stroke(); } c.strokeRect(430, 560, 240, 120);
      const boat = (x: number, y: number, solid: boolean) => { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -70); c.quadraticCurveTo(28, -40, 26, 0); c.lineTo(26, 50); c.quadraticCurveTo(24, 70, 0, 72); c.quadraticCurveTo(-24, 70, -26, 50); c.lineTo(-26, 0); c.quadraticCurveTo(-28, -40, 0, -70); c.closePath();
        if (solid) { c.fillStyle = "#f6f8fa"; c.fill(); c.strokeStyle = "#1c3a6a"; c.lineWidth = 4; c.setLineDash([]); c.stroke(); c.lineWidth = 2; for (const yy of [-30, 0, 30]) { c.beginPath(); c.moveTo(-22, yy); c.lineTo(22, yy); c.stroke(); } }
        else { c.strokeStyle = "#6a7a9a"; c.lineWidth = 3; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]); c.strokeStyle = "#c0392b"; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, -50); c.lineTo(30, 50); c.moveTo(30, -50); c.lineTo(-30, 50); c.stroke(); }
        c.restore(); };
      const ys = [380, 540, 700, 860, 1640, 1800, 1960, 2120];
      ys.forEach((y, i) => { boat(300, y, true); boat(800, y, true); boat(360, y + (i < 4 ? 0 : 0), false); boat(740, y, false); });
      for (const y of [1060, 1220, 1380, 1520]) { boat(300, y, false); boat(800, y, false); }
      for (const [x, y] of [[440, 420], [660, 420], [440, 2060], [660, 2060]] as const) { c.save(); c.translate(x, y); c.fillStyle = "#f6f8fa"; c.strokeStyle = "#1c3a6a"; c.lineWidth = 4; c.fillRect(-22, -50, 44, 100); c.strokeRect(-22, -50, 44, 100); c.restore(); }
      c.fillStyle = "#1c3a6a"; c.font = "700 40px Georgia"; c.fillText("BOAT DECK", 440, 1210); c.font = "italic 30px Georgia"; c.fillText("lifeboats: 14 + 2 cutters + 4 collapsibles", 260, 2290);
      c.fillStyle = "#c0392b"; c.font = "italic 700 44px Georgia"; c.save(); c.translate(560, 1360); c.rotate(-0.1); c.fillText("= 20", 0, 0); c.restore(); });
    const plan = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.8), M("#ffffff", { map: tex })); plan.rotation.x = -Math.PI / 2; plan.rotation.z = 0.04; plan.position.y = 0.002; plan.receiveShadow = true; g.add(plan);
    // a red pencil and a ruler lying across
    const pen = new THREE.Group(); cyl(pen, 0.012, 0.012, 0.5, M("#b8322a"), 0, 0, 0, 6); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.05, 6), M("#e8c8a0")); tip.position.y = 0.275; pen.add(tip); pen.rotation.set(Math.PI / 2, 0, 0.8); pen.position.set(0.35, 0.015, 0.4); g.add(pen);
    box(g, 0.08, 0.008, 1.4, M("#c9a46a"), -0.7, 0.006, -0.2).rotation.y = 0.15;
    lamp(g, v3(0.3, 1.6, 0.2), [2.2, 1.7, 1.1], 1.2, 5, 0.01, 0.0);
    camAt(s, v3(0.05, 3.3, 0.35), v3(0, 0, 0.1));
    sunFrom(s, v3(-0.3, 1, 0.3), v3(0, 0, 0), 3);
    finish(s, G_FLASH, 3.3, 0.5, {}, FINISH_FLASH);
  },

  // ---- PA: boat deck before the panic: passengers wait quietly round one boat, the deck too full for so few boats ----
  PA: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 48);
    nightSea(s, { ship: false });
    const d = new THREE.Group(); d.position.set(0, 18, 0); s.scene.add(d);
    boatDeck(d, 60); d.updateMatrixWorld(true);
    const c = d.localToWorld(v3(9, 9.5, 12)), l = d.localToWorld(v3(-2, 0.6, -0.5));
    camAt(s, c, l);
    const r = rnd(44);
    const jobs: Promise<unknown>[] = [];
    for (let i = 0; i < 150; i++) { const p = v3(-28 + r() * 46, 0, 2.4 - r() * 7.8); if (Math.abs(p.x) < 2 && p.z > 1.2) continue;
      jobs.push(card(d, { ...variety(1200 + i, pick(["poor", "mid", "mid", "rich"] as const, r)), pose: pick(["stand", "stand", "hug", "child", "point"], r), expr: pick(["inquiet", "neutre", "inquiet", "peur"], r) }, p, Math.atan2(0 - p.x, 5 - p.z) * 0.7 + (r() - 0.5) * 0.6, s.cam, { tint: NT, scale: 0.94 + 0.12 * r() })); }
    jobs.push(card(d, { ...kv("OFFICER", { beard: undefined, moustache: "waxed" }), pose: "point", expr: "determine" }, v3(1.2, 0, 2.5), Math.PI + 0.5, s.cam, { tint: NT }));
    await Promise.all(jobs);
    sunFrom(s, v3(0.2, 1, 0.6), d.localToWorld(v3(0, 0, 0)), 30);
    finish(s, G_NIGHT, c.distanceTo(d.localToWorld(v3(0, 0.8, 1))), 0.7);
  },

  // ---- PH: looking down the black hull: a boat goes down on its falls with only a handful of people in it ----
  PH: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 52);
    nightSea(s, { ship: false });
    const g = new THREE.Group(); s.scene.add(g); hullWall(g, -80, 80, { lit: 0.7, top: 18 });
    // boat deck edge above, davits and falls
    const deck = new THREE.Group(); deck.position.set(0, 21, -0.2); s.scene.add(deck);
    for (let x = -30; x <= 30; x += 1.5) rod(deck, v3(x, 0, 0), v3(x, 1.05, 0), 0.03, M("#e8e4da"));
    rod(deck, v3(-30, 1.05, 0), v3(30, 1.05, 0), 0.04, M("#e8e4da"));
    const dav = M("#e8e2d6");
    for (const x of [-4.4, 4.4]) { const cu = new THREE.CatmullRomCurve3([v3(x, 0, -0.5), v3(x, 2.8, 0.2), v3(x, 3.8, 1.8), v3(x, 3.4, 2.6)]); deck.add(new THREE.Mesh(new THREE.TubeGeometry(cu, 16, 0.14, 8), dav)); }
    const by = 9.5;
    for (const x of [-4.4, 4.4]) rope(s.scene, [v3(x, 21 + 3.4, 2.4), v3(x, by + 1.6, 2.4)], 0.03, M("#d8c49a"));
    const b = lifeboat(); b.position.set(0, by, 2.4); b.rotation.z = 0.03; s.scene.add(b); b.updateMatrixWorld(true);
    // nine people in a boat built for sixty-five
    const r = rnd(12);
    for (const [lx, lz] of [[-2.6, 0.4], [-2.2, -0.5], [-0.8, 0.5], [0.1, -0.4], [1.4, 0.3], [2.6, -0.3], [3.0, 0.5], [-3.4, -0.2]] as const)
      await card(b, { ...variety(1400 + Math.round(lx * 10 + lz * 3), pick(["rich", "rich", "mid"] as const, r)), pose: pick(["hug", "stand", "child"], r), expr: pick(["peur", "inquiet", "triste"], r) }, v3(lx, 0.35, lz), Math.PI / 2, s.cam, { tint: NT, sink: 0.55 });
    await card(b, { ...kv("SAILOR"), pose: "rail", expr: "determine" }, v3(-4.0, 0.35, 0), Math.PI / 2, s.cam, { tint: NT, sink: 0.4 });
    lantern(b, v3(3.6, 1.2, 0), 0.6, 5);
    // the crowd at the rail above, seen from behind, in the foreground
    const c = v3(-5.5, 15.0, 13.5); camAt(s, c, v3(0.8, by - 3.0, 1.5));
    await card(deck, { ...variety(1450, "mid", "m"), pose: "rail", expr: "peur" }, v3(-4.6, 0, -0.5), Math.PI / 2 + 1.2, s.cam, { tint: NT });
    for (let i = 0; i < 12; i++) await card(deck, { ...variety(1460 + i, pick(["poor", "mid"] as const, r)), pose: pick(["rail", "point", "help"], r), expr: pick(["peur", "crie", "inquiet"], r) }, v3(-9 + i * 1.6 + r() * 0.5, 0, -0.5 - r() * 0.8), 0.3, s.cam, { tint: NT });
    await card(deck, { ...variety(1451, "poor", "f"), pose: "point", expr: "crie" }, v3(-1.8, 0, -0.6), 1.2, s.cam, { tint: NT });
    const foam = new THREE.Mesh(new THREE.RingGeometry(0.4, 3.0, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 0.7, 0.9), transparent: true, opacity: 0.25, depthWrite: false })); foam.position.set(0, 0.15, 3); foam.layers.set(NOINK); s.scene.add(foam);
    finish(s, G_NIGHT, c.distanceTo(v3(0, by, 2.4)), 0.8);
  },

  // ---- P28b: the stern, almost gone: only the last of the poop and the rudder above the water ----
  P28b: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 38);
    const { ship } = nightSea(s, { lights: 0 });
    { const rm: THREE.Object3D[] = []; ship!.traverse((o) => { if ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite) rm.push(o); const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial; if (m && m.isMeshBasicMaterial && !m.transparent) (o as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: 0x07080e }); }); rm.forEach((o) => o.parent?.remove(o)); }
    ship!.traverse((o) => { const mm = (o as THREE.Mesh).material; for (const m of (Array.isArray(mm) ? mm : mm ? [mm] : []) as THREE.MeshLambertMaterial[]) if (m.emissive) { m.emissive = new THREE.Color(0, 0, 0); m.emissiveMap = null; m.needsUpdate = true; } });
    ship!.rotation.z = -1.5; ship!.position.set(60, 0, -420); ship!.updateMatrixWorld(true);
    const pt = v3(-HALF + 40, 0, 0); ship!.localToWorld(pt); ship!.position.y -= pt.y; ship!.updateMatrixWorld(true);
    const r = rnd(19); const foam = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.65, 0.9), transparent: true, opacity: 0.4, depthWrite: false });
    for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(3 + r() * 9, 12).rotateX(-Math.PI / 2), foam); f.position.set(60 + (r() - 0.5) * 70, 0.3, -420 + (r() - 0.5) * 50); f.layers.set(NOINK); s.scene.add(f); }
    camAt(s, v3(20, 2.4, -180), v3(58, 22, -420));
    const boats: THREE.Object3D[] = [];
    for (const [x, z, yaw] of [[8, -205, 0.5], [34, -232, -0.2]] as const) { const b = lifeboat(); b.position.set(x, -0.3, z); b.rotation.y = yaw; s.scene.add(b); lantern(b, v3(-3.5, 1.6, 0), 2.2, 18); boats.push(b); b.updateMatrixWorld(true); }
    for (const b of boats) for (let i = 0; i < 6; i++) await card(b, { ...variety(1600 + boats.indexOf(b) * 10 + i, "mid"), pose: pick(["hug", "stand", "point"], r), expr: "triste" }, v3(-3 + i * 1.2, 0.35, (r() - 0.5) * 1.2), Math.PI, s.cam, { tint: T(0.4, 0.45, 0.65), sink: 0.55 });
    finish(s, G_NIGHT, 240, 0.6, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },
};
void HULL_H; void FINISH_FLASH;
