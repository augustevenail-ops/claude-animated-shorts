import { G_FLASH, THREE, stage, finish, NIGHT_OUT, INTERIOR, DAY, G_NIGHT, G_WARM, G_COLD, G_DAY, FINISH_DAY, FINISH_COLD, FINISH_FLASH, sunFrom, lamp, lantern, box, rod, M, v3, puff, haze, glowSprite, rnd, canvasTex, Stage, NOINK, untone } from "./env";
import { card, kv, variety } from "./cards";
import { bergAtHQ, growlers, bergHQ } from "./ice";
import { nightSea, bergAt, NEST } from "./sets";
import { hullWall, quay, shed, crane, nightDock, cutaway, bridgeSet, boilerRoom, corridor, floodWater, gate, boatDeck } from "./sets2";
import { buildTitanic, HULL_H, DECK_BOAT, HALF, halfWidth, iceberg } from "../ship";
import { makeSea, lifeboat } from "../hook3d";
import { cloudSky, dayQuay, warehouse, craneHQ, lampPost, luggage, wagon, flagPole, gulls } from "./dock";
import { skyDome } from "../common";

type Shot = (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>;
const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3, roll = 0) => { s.cam.position.copy(p); s.cam.lookAt(l); if (roll) s.cam.rotateZ(roll); s.cam.updateMatrixWorld(); };
const T = (r: number, g: number, b: number): [number, number, number] => [r, g, b];
const NT = T(0.74, 0.8, 1.0), WT = T(1.0, 0.9, 0.8), CT = T(0.7, 0.8, 0.95);
const pick = <X,>(a: X[], r: () => number) => a[Math.floor(r() * a.length) % a.length];
const crowdLooks = [kv("MAN"), kv("WOMAN"), kv("OLD"), kv("SECOND"), kv("MAN", { torso: "#4a5a3a", sleeve: "#4a5a3a", hatCol: "#3a3a3a", moustache: undefined }), kv("WOMAN", { torso: "#7a4048", sleeve: "#7a4048", skirt: "#3a2a3a", legs: "#3a2a3a", shawl: "#8a6a4a", hairCol: "#3a2618" }), kv("KID"), kv("LADY", { torso: "#5a6a8a", sleeve: "#5a6a8a", skirt: "#4a5a7a", legs: "#4a5a7a", feather: false, pearls: false }), kv("GENT", { hair: "crop", hairCol: "#4a3a2e", beard: undefined })];
function crowd(parent: THREE.Object3D, s: Stage, n: number, area: (r: () => number) => THREE.Vector3, yaw: (p: THREE.Vector3, r: () => number) => number, poses: string[], exprs: string[], tint: [number, number, number], seed = 7, extra: Record<string, unknown> = {}, cls: "poor" | "mid" | "rich" | "mix" = "mix") {
  const r = rnd(seed), jobs: Promise<unknown>[] = [];
  for (let i = 0; i < n; i++) { const p = area(r); jobs.push(card(parent, { ...variety(seed * 1000 + i, cls === "mix" ? pick(["poor", "mid", "mid", "rich"] as const, r) : cls), pose: pick(poses, r), expr: pick(exprs, r), ...extra }, p, yaw(p, r), s.cam, { tint, scale: 0.94 + 0.12 * r() })); }
  return Promise.all(jobs);
}
function daySky(s: Stage) {
  const sky = skyDome(["#e4e9ee", "#cfdbe8", "#b0c6e0", "#8fb0d8", "#7aa0d0"], [0, 2, 8, 22, 60]); s.scene.add(sky);
  const r = rnd(21); for (let i = 0; i < 26; i++) { const a = r() * Math.PI - Math.PI, d = 900 + r() * 1200; haze(s.scene, v3(Math.cos(a) * d, 120 + r() * 260, Math.sin(a) * d - 200), "#f6f4f0", 300 + r() * 400, 0.55); }
}
function daySea(s: Stage) {
  const sea = makeSea(s.cam); const u = (sea.material as THREE.ShaderMaterial).uniforms;
  u.deep.value = untone("#2a4650"); u.mid.value = untone("#3a5862"); u.light.value = untone("#5a7882"); u.horizon.value = untone("#a9b9c6"); u.crest.value = untone("#e8eef2"); u.uTime.value = 2; u.uTrail.value = 0; u.uSpark.value = 0.3;
  s.scene.add(sea); return sea;
}
function darkShip(ship: THREE.Object3D) {
  const rm: THREE.Object3D[] = [];
  ship.traverse((o) => { if ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite) rm.push(o); const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial; if (m && (m as THREE.MeshBasicMaterial).isMeshBasicMaterial && !(m as THREE.Material).transparent) (o as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: 0x07080e }); });
  rm.forEach((o) => o.parent?.remove(o));
}

export const SHOTS2: Record<string, Shot> = {
  // ---- P04: the route map laid flat as a table of light; a tiny Titanic sails along the gold line ----
  P04: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 52); s.scene.background = new THREE.Color("#02040e"); s.scene.fog = null;
    const im = await new THREE.ImageLoader().loadAsync("../style2/frames/P04.png");
    const t = canvasTex(im.width, im.height, (c) => { c.drawImage(im, 0, 0); c.fillStyle = "#060b22"; c.fillRect(0, 0, 1000, 170); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.6; c.drawImage(im, 0, 0); c.fillStyle = "#000"; c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.fillStyle = "#060b22"; c.fillRect(0, 0, 1000, 170); });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const map = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 19.2), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.15, 1.15, 1.2) })); map.rotation.x = -Math.PI / 2; map.layers.set(NOINK); s.scene.add(map);
    const P = (px: number, py: number) => v3(px / 100 - 5.4, 0, py / 100 - 9.6);
    // the ship: a small model heading west past Queenstown, wake behind it
    const ship = buildTitanic({ lights: 1 }); { const rm: THREE.Object3D[] = []; ship.traverse((o) => { if ((o as THREE.Light).isLight || (o as THREE.Sprite).isSprite) rm.push(o); }); rm.forEach((o) => o.parent!.remove(o)); } ship.scale.setScalar(0.0045); const at = P(640, 700), next = P(560, 760);
    ship.position.copy(at).setY(0.05); ship.rotation.y = Math.atan2(-(next.z - at.z), next.x - at.x); s.scene.add(ship);
    for (let i = 1; i < 14; i++) s.scene.add(glowSprite(at.clone().lerp(P(700, 640), i / 14).setY(0.04), [0.5, 0.4, 0.2], 0.35 - i * 0.015));
    s.scene.add(glowSprite(at.clone().setY(0.12), [0.6, 0.45, 0.2], 0.45));
    // haze over the ocean and glowing ports
    for (const [x, y] of [[880, 700], [905, 800], [700, 640], [200, 1300]] as const) s.scene.add(glowSprite(P(x, y).setY(0.05), [0.6, 0.42, 0.15], 0.5));
    camAt(s, v3(0.2, 13.5, 12), v3(0, 0, 0.6));
    const amb = new THREE.AmbientLight(0xffffff, 0.0); s.scene.add(amb);
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 0, 0), 12);
    finish(s, G_NIGHT, 17, 0.5, { fadeNear: 30, fadeFar: 60 });
  },
  // ---- P03: Southampton, midday: crane shot from inside the crowd up to the funnels ----
  P03: async (cv, q) => {
    const s = stage(cv, DAY, 52); const end = q.get("end") === "1";
    if (!end) camAt(s, v3(22, 6.2, -16.9), v3(-10, 11, -20.5)); else camAt(s, v3(14, 46, -78), v3(10, 30, 0));
    cloudSky(s.scene, 5); daySea(s);
    const ship = buildTitanic({ lights: 0 }); s.scene.add(ship);
    const Y = 4; dayQuay(s.scene, -900, 220, -15.6, Y);
    // dock warehouses along the back of the quay, the White Star shed nearest; the town beyond, chimneys smoking
    warehouse(s.scene, 0, -58, 76, 24, 16, { sign: "WHITE STAR LINE", seed: 2, floors: 3 });
    warehouse(s.scene, 95, -58, 60, 24, 14, { col: "#7a4a3a", seed: 4 });
    [[-88, 64, 15, "#93543a"], [-166, 70, 18, "#7e4632"], [-248, 66, 13, "#8a5a40"], [-330, 70, 17, "#7a4a34"], [-420, 80, 15, "#865038"], [-520, 90, 19, "#7a4630"]].forEach(([x, w, h, col], i) => warehouse(s.scene, x as number, -58 - (i % 2) * 6, w as number, 26, h as number, { col: col as string, seed: 10 + i, floors: (h as number) > 16 ? 4 : 3, smoke: i % 2 === 1 }));
    { const r = rnd(77); for (let i = 0; i < 46; i++) { const x = -640 - r() * 420, z = -40 - r() * 260, w = 14 + r() * 26, h = 10 + r() * 22; warehouse(s.scene, x, z, w, 14 + r() * 10, h, { col: ["#8a5a44", "#7a6a5a", "#9a8a74", "#6a4a3a"][i % 4], seed: 40 + i, floors: Math.max(2, Math.round(h / 6)), smoke: i % 5 === 0 }); }
      const spire = new THREE.Mesh(new THREE.ConeGeometry(4, 40, 8), M("#6a6a72")); spire.position.set(-760, 48, -150); s.scene.add(spire); box(s.scene, 9, 30, 9, M("#9a8e7a"), -760, 15, -150); }
    // electric cranes along the quay edge, jibs luffed over the ship
    [[34, 0.5], [-24, 0.75], [-84, 0.4], [-150, 0.6], [-220, 0.5], [-300, 0.7]].forEach(([x, lf]) => craneHQ(s.scene, x, -21, 22, -Math.PI / 2, lf).position.y = Y);
    // rails with goods wagons, lamp posts, luggage piled for loading, gangways up to the shell doors
    [[-36, -37], [-43, -37], [-50, -37], [-14, -41.5], [-70, -41.5], [-77, -41.5]].forEach(([x, z], i) => wagon(s.scene, x, z, Y, ["#5a3a2a", "#6a2a22", "#4a4a3e"][i % 3], i));
    for (let x = 40; x > -300; x -= 16) lampPost(s.scene, x, -34.2, Y);
    luggage(s.scene, 12, -34.5, Y, 22, 1); luggage(s.scene, -14, -35, Y, 26, 2); luggage(s.scene, -52, -33, Y, 18, 3); luggage(s.scene, 26, -24, Y, 14, 4); luggage(s.scene, -100, -30, Y, 20, 5);
    for (const gx of [-6, -44]) { const p0 = v3(gx, Y + 0.1, -21), p1 = v3(gx, Y + 6.4, -15.2); const L = p0.distanceTo(p1);
      const gw = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, L), M("#ffffff", { map: canvasTex(64, 256, (c) => { c.fillStyle = "#8a6a4a"; c.fillRect(0, 0, 64, 256); c.fillStyle = "#5a4430"; for (let y = 0; y < 256; y += 12) c.fillRect(0, y, 64, 3); }) })); gw.position.copy(p0).lerp(p1, 0.5); gw.lookAt(p1); s.scene.add(gw);
      for (const sx of [-0.8, 0.8]) { rod(s.scene, p0.clone().add(v3(sx, 1, 0)), p1.clone().add(v3(sx, 1, 0)), 0.03, M("#e8e4dc")); for (let k = 0; k <= 6; k++) { const pp = p0.clone().lerp(p1, k / 6).add(v3(sx, 0, 0)); rod(s.scene, pp, pp.clone().add(v3(0, 1, 0)), 0.025, M("#e8e4dc")); } } }
    // mooring ropes from the bollards up to the ship
    for (const x of [-100, -40, 20, 70, 115]) { const p0 = v3(x, Y + 0.8, -16.9), p1 = v3(x + 6, 15, -12); const rp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p0.clone().lerp(p1, 0.5).add(v3(0, -2, 0)), p1]), 20, 0.08, 6), M("#d6c49a")); s.scene.add(rp); }
    // flags: the red ensign and the line's swallowtail house flag on the shed roof
    const ensign = (c: CanvasRenderingContext2D) => { c.fillStyle = "#b8202a"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#1e2a6a"; c.fillRect(0, 0, 120, 64); c.strokeStyle = "#ffffff"; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 0); c.lineTo(120, 64); c.moveTo(120, 0); c.lineTo(0, 64); c.moveTo(60, 0); c.lineTo(60, 64); c.moveTo(0, 32); c.lineTo(120, 32); c.stroke(); c.strokeStyle = "#c8202a"; c.lineWidth = 7; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, 64); c.moveTo(0, 32); c.lineTo(120, 32); c.stroke(); };
    const house = (c: CanvasRenderingContext2D) => { c.fillStyle = "#c0222a"; c.beginPath(); c.moveTo(0, 0); c.lineTo(256, 0); c.lineTo(190, 64); c.lineTo(256, 128); c.lineTo(0, 128); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 16 : 38; c.lineTo(80 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); };
    flagPole(s.scene, -20, -50, 16 + 8, 8, ensign, 1); flagPole(s.scene, 20, -50, 16 + 8, 8, house, 2); flagPole(s.scene, 60, -50, 14 + 8, 7, ensign, 3);
    gulls(s.scene, v3(-40, 50, -40), 14, 60, 3); gulls(s.scene, v3(-140, 70, -10), 9, 80, 4);
    if (q.get("smoke") !== "0") for (const fx of [42, 15, -12]) for (let k = 0; k < 7; k++) haze(s.scene, v3(fx - 6 - k * 9, DECK_BOAT + 22 + k * 5, k * 1.5), k < 2 ? "#5a5a60" : "#9a9aa0", 14 + k * 8, 0.5 - k * 0.05);
    await crowd(s.scene, s, 200, (r) => v3(-45 + r() * 64, Y, -17.6 - r() * 15), () => 0, ["help", "bell", "bell", "stand", "point"], ["soulage", "neutre"], T(1, 1, 1), 7);
    sunFrom(s, v3(0.5, 1, 0.7), v3(10, 10, -20), 120);
    finish(s, G_DAY, end ? 85 : 40, 0.6, {}, FINISH_DAY);
  },
  // ---- P05: fast lateral travelling along the lit hull, then the dive into one porthole: the saloon inside ----
  P05: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, q.get("end") ? 30 : 48); const end = q.get("end") === "1";
    nightSea(s, { ship: false });
    const inside = await new THREE.TextureLoader().loadAsync("w3out/P06.png"); inside.colorSpace = THREE.SRGBColorSpace; inside.repeat.set(1, 0.5625); inside.offset.set(0, 0.25);
    const g = new THREE.Group(); s.scene.add(g); hullWall(g, -80, 80, { lit: 0.8, inside, insideAt: v3(0.6, 8.2, 0) });
    if (!end) camAt(s, v3(9, 6.2, 5.2), v3(-6, 7.6, 0)); else camAt(s, v3(0.6, 8.2, 0.75), v3(0.6, 8.2, 0));
    sunFrom(s, v3(0.2, 1, 0.6), v3(0, 6, 0), 30);
    finish(s, G_NIGHT, end ? 0.75 : 6, end ? 0.6 : 1.4);
  },
  // ---- P07: the section of the ship, the camera descends deck by deck down to the third-class berth ----
  P07: async (cv, q) => {
    const s = stage(cv, INTERIOR, 50); const end = q.get("end") === "1";
    s.scene.background = new THREE.Color("#07070c");
    cutaway(s.scene);
    if (!end) camAt(s, v3(0.4, 11.2, 7.5), v3(0, 9.4, -3)); else camAt(s, v3(0.3, 1.0, 5.4), v3(0, 2.9, -3));
    const j: Promise<unknown>[] = [];
    j.push(card(s.scene, { ...kv("LADY"), pose: "stand", expr: "soulage" }, v3(1.0, 9, -2.6), 0.3, s.cam, { tint: WT }));
    j.push(card(s.scene, { ...kv("GENT"), pose: "toast", expr: "neutre" }, v3(2.6, 9, -3.4), -0.4, s.cam, { tint: WT }));
    // three small cabins under the suite, poorer passengers in each
    const cab: [number, number, string, string][] = [[-3.3, -3.6, "stand", "neutre"], [-2.4, -4.4, "hug", "triste"], [0.2, -3.8, "stand", "inquiet"], [2.6, -3.5, "hug", "neutre"], [3.3, -4.3, "stand", "soulage"]];
    cab.forEach(([x, z, po, ex], i) => j.push(card(s.scene, { ...variety(300 + i, "poor", i === 4 ? "k" : undefined), pose: po, expr: ex }, v3(x, 6, z), 0.1, s.cam, { tint: WT })));
    j.push(card(s.scene, { ...variety(310, "poor", "f"), pose: "hug" }, v3(-1.2, 3, -2.6), 0.2, s.cam, { tint: WT }));
    j.push(card(s.scene, { ...variety(311, "poor", "k"), pose: "stand", expr: "soulage" }, v3(-0.4, 3, -2.4), 0.1, s.cam, { tint: WT }));
    // the third-class passenger sitting on his bunk, his child asleep beside him
    j.push(card(s.scene, { ...kv("MAN"), pose: "hug", expr: "triste" }, v3(-0.6, 0.55, -4.3), 0, s.cam, { tint: WT, sink: 0.74 }));
    j.push(card(s.scene, { ...kv("KID"), pose: "stand", expr: "soulage" }, v3(0.05, 0.55, -4.45), -0.2, s.cam, { tint: WT, sink: 0.52 }));
    j.push(card(s.scene, { ...variety(320, "poor", "f"), pose: "hug", expr: "triste" }, v3(2.2, 0, -3.3), -0.3, s.cam, { tint: WT }));
    j.push(card(s.scene, { ...variety(321, "poor", "m"), pose: "stand", expr: "neutre" }, v3(-3.2, 0, -3.2), 0.3, s.cam, { tint: WT }));
    await Promise.all(j);
    sunFrom(s, v3(0.3, 1, 0.8), v3(0, 5, -3), 12);
    finish(s, G_WARM, end ? 9 : 10, 0.5);
  },
  // ---- P11: flash-back: the officer comes down the gangway at night, cap pulled over his eyes ----
  P11: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 44);
    s.scene.add(skyDome(["#1a2348", "#141c3c", "#0e1530", "#0a1026", "#070b1c"], [0, 3, 10, 25, 60], 900, 3));
    const { gangA, gangB } = nightDock(s.scene);
    const p = gangA.clone().lerp(gangB, 0.62);
    camAt(s, v3(1.6, 0.55, 13.5), v3(-1.6, 3.6, 3));
    // he walks down the gangway toward the quay (and toward us), ending where P12 picks him up
    const p0 = gangA.clone().lerp(gangB, 0.3);
    const m = (await card(s.scene, { ...kv("OFFICER", { capLow: true }), pose: "walk" }, p0, 0.15, s.cam, { tint: T(0.72, 0.76, 0.95) })) as THREE.Mesh;
    const b0 = m.position.clone(), dv = p.clone().sub(p0);
    (window as unknown as { __tick: (u: number, t: number) => void }).__tick = (u) => { const q = b0.clone().addScaledVector(dv, u); m.userData.x0 = q.x; m.userData.y0 = q.y; m.userData.z0 = q.z; };
    sunFrom(s, v3(4.6, 4.4, 0.5).sub(p).setY(3).normalize(), p, 14);
    finish(s, G_FLASH, 11, 0.9, {}, FINISH_FLASH);
  },
  // ---- P12: zoom into his jacket pocket: the key shows through the cloth, lit gold ----
  P12: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 30);
    s.scene.add(skyDome(["#1a2348", "#141c3c", "#0e1530", "#0a1026", "#070b1c"], [0, 3, 10, 25, 60], 900, 3));
    const { gangA, gangB } = nightDock(s.scene);
    const p = gangA.clone().lerp(gangB, 0.62);
    const U = 1.75 / 866; // kit unit
    const chest = p.clone().add(v3(0.05, 470 * U, 0));
    camAt(s, chest.clone().add(v3(0.25, 0.05, 1.05)), chest.clone().add(v3(0.02, -0.02, 0)));
    const m = await card(s.scene, { ...kv("OFFICER", { capLow: true }), pose: "stand" }, p, 0.15, s.cam, { tint: T(0.72, 0.76, 0.95), px: 3 });
    // the key: drawn in gold, glowing through the pocket
    const keyT = canvasTex(256, 128, (c) => { c.strokeStyle = "#ffd77a"; c.fillStyle = "#ffd77a"; c.lineWidth = 14; c.beginPath(); c.arc(56, 64, 30, 0, 7); c.stroke(); c.fillRect(84, 56, 140, 16); c.fillRect(190, 72, 14, 26); c.fillRect(214, 72, 12, 34); }, [1, 1]);
    keyT.wrapS = keyT.wrapT = THREE.ClampToEdgeWrapping; keyT.repeat.set(1, 1);
    const key = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.055), new THREE.MeshBasicMaterial({ map: keyT, transparent: true, opacity: 0.85, color: new THREE.Color(2.4, 1.8, 0.8), blending: THREE.AdditiveBlending, depthWrite: false }));
    key.position.copy(p).add(v3(0.06, 455 * U, 0.02)); key.rotation.y = m.rotation.y; key.rotation.z = 0.35; key.layers.set(NOINK); key.renderOrder = 5; s.scene.add(key);
    s.scene.add(glowSprite(key.position.clone().add(v3(0, 0, 0.03)), [0.9, 0.6, 0.2], 0.28));
    finish(s, G_FLASH, 1.08, 1.2, {}, FINISH_FLASH);
  },
  // ---- P15: the bridge: an officer slams the telegraph, the quartermaster spins the wheel ----
  P15: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 50);
    nightSea(s, { ship: false });
    const br = new THREE.Group(); br.position.set(0, 24, 0); br.rotation.y = Math.PI / 2; s.scene.add(br); // forward = +x
    const { wheel } = bridgeSet(br); wheel.rotation.z = 0.6;
    s.scene.add(bergAtHQ(380, 25, 40, 28, 78, { glow: 1.6 }));
    br.updateMatrixWorld(true);
    const c = br.localToWorld(v3(-2.4, 1.75, 3.0)), l = br.localToWorld(v3(0.6, 1.25, -3.2));
    camAt(s, c, l, -0.04);
    await card(br, { ...kv("OFFICER", { beard: undefined, moustache: "waxed", hairCol: "#3a2a20", beardCol: "#3a2a20" }), pose: "lever", expr: "crie" }, v3(1.8, 0, -1.75), Math.PI + 0.2, s.cam, { tint: T(0.85, 0.82, 0.85) });
    await card(br, { ...kv("SAILOR"), pose: "wheel", expr: "peur" }, v3(0, 0, -0.45), Math.PI, s.cam, { tint: T(0.85, 0.82, 0.85) });
    sunFrom(s, v3(0.3, 1, -0.2), br.localToWorld(v3(0, 1, 0)), 10);
    finish(s, G_NIGHT, c.distanceTo(br.localToWorld(v3(1, 1.2, -1.6))), 0.9);
  },
  // ---- P16: from straight above, the bow swings to port, the berg slides down the starboard side ----
  P16: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 36);
    const { ship } = nightSea(s, {}); ship!.rotation.y = 0.12;
    s.scene.add(bergAtHQ(118, 26, 19, 22, 79, { glow: 1.6 })); growlers(s.scene, 118, 24, 16, 18, 4);
    // wake: churned water curving away from the stern
    const r = rnd(4); const foam = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.6, 0.85), transparent: true, opacity: 0.45, depthWrite: false });
    for (let i = 0; i < 90; i++) { const t = i / 90, x = -HALF - t * 420, z = -t * t * 140 * 0.6 + (r() - 0.5) * (8 + t * 30); const f = new THREE.Mesh(new THREE.CircleGeometry(4 + t * 10, 12).rotateX(-Math.PI / 2), foam); f.position.set(x * Math.cos(0.12) , 0.2, -x * Math.sin(0.12) + z); f.layers.set(NOINK); s.scene.add(f); }
    s.cam.up.set(1, 0, 0); camAt(s, v3(-10, 520, 30), v3(-10, 0, 25));
    finish(s, G_NIGHT, 520, 0.2, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },
  // ---- P17: at the waterline: the ice grinds along the starboard bow, chunks fall onto the forward deck ----
  P17: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 54);
    nightSea(s, {});
    const b = bergAtHQ(96, 12.5 + 15, 17, 24, 81, { glow: 2.4, bright: 1.25, res: 2 }); s.scene.add(b); growlers(s.scene, 96, 27.5, 17, 10, 6);
    const r = rnd(8);
    for (let i = 0; i < 26; i++) { const sz = 0.5 + r() * 1.3, c = bergHQ(100 + i, sz, sz * 0.9, { res: 0.3, foam: false, skirt: false, glow: 3, bright: 1.3 }); c.position.set(80 + r() * 40, r() < 0.5 ? HULL_H + 0.5 + r() * 8 : r() * 0.3, 4 + r() * 8); c.rotation.set(r() * 6, r() * 6, r() * 6); s.scene.add(c); }
    for (let i = 0; i < 18; i++) haze(s.scene, v3(84 + r() * 24, 0.5 + r() * 4, 10 + r() * 4), "#cfe0ff", 3 + r() * 5, 0.35);
    camAt(s, v3(58, 2.2, 19), v3(104, 7, 9), 0.05);
    sunFrom(s, v3(0.3, 1, 0.6), v3(95, 8, 10), 60);
    finish(s, G_NIGHT, 42, 0.8);
  },
  // ---- P18a: boiler room: the sea bursts in through the plates, a stoker turns ----
  P18: async (cv) => {
    const s = stage(cv, INTERIOR, 50);
    s.scene.background = new THREE.Color("#050403");
    boilerRoom(s.scene, { dim: true });
    floodWater(s.scene, 30, 13, 0.14, 0, 0);
    // three jets through split seams in the starboard plating: solid cores, white sheaths, spray clouds, splashes
    const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.5, 1.7), transparent: true, opacity: 0.9, depthWrite: false });
    const sheath = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.8, 1.1), transparent: true, opacity: 0.45, depthWrite: false });
    const r = rnd(2);
    for (const [x, y, len, r0] of [[4.2, 1.15, 4.8, 0.13], [6.1, 0.75, 3.6, 0.1], [2.5, 1.55, 3.4, 0.08]] as const) {
      const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => v3(x + (r() - 0.5) * 0.1, y - t * t * 0.9, 6.25 - t * len));
      const cv2 = new THREE.CatmullRomCurve3(pts);
      for (const [m, rr] of [[core, r0], [sheath, r0 * 2.6]] as const) { const tb = new THREE.Mesh(new THREE.TubeGeometry(cv2, 30, rr, 12), m); tb.layers.set(NOINK); s.scene.add(tb); }
      for (let i = 0; i < 26; i++) { const t = r(); const p = cv2.getPoint(t); s.scene.add(glowSprite(p.add(v3((r() - 0.5) * 0.5, (r() - 0.5) * 0.4, (r() - 0.5) * 0.3)), [0.35, 0.5, 0.7], 0.2 + r() * 0.6)); }
      const end = pts[4]; for (let i = 0; i < 10; i++) haze(s.scene, end.clone().add(v3((r() - 0.5) * 1.4, 0.2 + r() * 0.8, (r() - 0.5) * 1.4)), "#c8e0ff", 0.6 + r() * 1.2, 0.4);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.9, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.0, 1.15), transparent: true, opacity: 0.55, depthWrite: false })); ring.position.copy(end).setY(0.16); ring.layers.set(NOINK); s.scene.add(ring);
      box(s.scene, 0.9, 0.05, 0.04, new THREE.MeshBasicMaterial({ color: 0x000000 }), x, y, 6.28);
    }
    // a single storm lantern hung on a stanchion near the leak: a warm pool, the rest of the room in shadow
    box(s.scene, 0.08, 2.4, 0.08, M("#2a2622"), 3.0, 1.2, 4.6);
    lantern(s.scene, v3(3.2, 2.0, 4.6), 2.6, 7);
    const c = v3(-3.0, 1.6, -0.1); camAt(s, c, v3(3.4, 1.0, 4.5));
    await card(s.scene, { ...kv("STOKER"), pose: "block", expr: "peur" }, v3(1.0, 0.14, 2.9), 0.9, s.cam, { tint: T(1.0, 0.82, 0.7) });
    await card(s.scene, { ...kv("STOKER", { hair: "cap", hatCol: "#2a2622", soot: true }), pose: "help", expr: "crie" }, v3(-4.8, 0.14, 0.6), 1.2, s.cam, { tint: T(0.9, 0.72, 0.6) });
    sunFrom(s, v3(-0.4, 1, -0.6), v3(2, 1, 3), 10);
    finish(s, G_WARM, c.distanceTo(v3(1.0, 1.2, 2.9)), 1.1);
  },
  // ---- P20: E-deck corridor: water over the floor, the lights flicker, passengers run toward us ----
  P20: async (cv) => {
    const s = stage(cv, INTERIOR, 58);
    s.scene.background = new THREE.Color("#050505");
    corridor(s.scene, 60); floodWater(s.scene, 60, 2.5, 0.16);
    const c = v3(-15, 0.42, 0.35); camAt(s, c, v3(4, 1.15, -0.1));
    const looks = [kv("MAN"), kv("WOMAN"), kv("KID"), kv("OLD"), kv("WOMAN", { torso: "#7a4048", sleeve: "#7a4048", skirt: "#3a2a3a", legs: "#3a2a3a" }), kv("MAN", { torso: "#4a5a3a", sleeve: "#4a5a3a" })];
    const j: Promise<unknown>[] = []; const r = rnd(5);
    for (let i = 0; i < 16; i++) { const x = -11 + i * 1.5 + r(), z = (r() - 0.5) * 1.6; j.push(card(s.scene, { ...variety(500 + i, "poor"), pose: pick(["run", "run", "run", "help"], r), expr: pick(["peur", "crie", "inquiet"], r) }, v3(x, 0.1, z), -Math.PI / 2 + (r() - 0.5) * 0.4, s.cam, { tint: WT })); }
    const runners = (await Promise.all(j)) as THREE.Mesh[];
    // they run toward us, each at their own pace
    runners.forEach((m, i) => { m.userData.bx = m.position.x; m.userData.sp = 1.4 + 0.25 * (i % 4); });
    (window as unknown as { __tick: (u: number, t: number) => void }).__tick = (u, t) => runners.forEach((m) => { m.userData.x0 = m.userData.bx - m.userData.sp * t; });
    finish(s, G_WARM, 5, 1.0);
  },
  // ---- P21: the gate: he shakes the bars, the crowd presses behind him ----
  P21: async (cv) => {
    const s = stage(cv, INTERIOR, 54);
    s.scene.background = new THREE.Color("#050505");
    corridor(s.scene, 30, false); gate(s.scene); floodWater(s.scene, 30, 2.5, 0.08);
    const c = v3(-1.5, 1.6, 1.0); camAt(s, c, v3(0.3, 1.35, -0.35), 0.06);
    await card(s.scene, { ...kv("MAN"), pose: "gate", expr: "crie" }, v3(-0.32, 0, -0.1), Math.PI / 2, s.cam, { tint: WT });
    await crowd(s.scene, s, 14, (r) => v3(-1.4 - r() * 8, 0, (r() - 0.5) * 1.8), () => Math.PI / 2, ["help", "stand", "point"], ["peur", "crie", "inquiet"], WT, 12, {}, "poor");
    finish(s, G_WARM, 1.7, 1.3);
  },
  // ---- P22: reverse angle from the free side: faces behind the bars, a lamp swinging, a mother holding her child ----
  P22: async (cv) => {
    const s = stage(cv, INTERIOR, 46);
    s.scene.background = new THREE.Color("#050505");
    corridor(s.scene, 30, false); gate(s.scene);
    lamp(s.scene, v3(-0.9, 2.25, 0.25), [2.4, 1.6, 0.8], 1.6, 6, 1.2, 0.07);
    const c = v3(2.2, 1.5, 0.25); camAt(s, c, v3(-0.6, 1.35, -0.05));
    await card(s.scene, { ...kv("WOMAN"), pose: "hug", expr: "triste" }, v3(-0.35, 0, 0.45), Math.PI / 2, s.cam, { tint: WT });
    await card(s.scene, { ...kv("KID"), pose: "hug", expr: "peur" }, v3(-0.25, 0, 0.62), Math.PI / 2, s.cam, { tint: WT });
    await card(s.scene, { ...kv("MAN"), pose: "gate", expr: "crie" }, v3(-0.32, 0, -0.55), Math.PI / 2, s.cam, { tint: WT });
    await crowd(s.scene, s, 12, (r) => v3(-1.3 - r() * 7, 0, (r() - 0.5) * 1.8), () => Math.PI / 2, ["help", "stand"], ["peur", "inquiet", "triste"], WT, 13, {}, "poor");
    finish(s, G_WARM, 2.6, 1.2);
  },
  // ---- P24: boat deck: the crowd surges at the davits, an officer holds them back, people climb the rail ----
  P24: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, 52); const end = q.get("end") === "1";
    nightSea(s, { ship: false });
    const d = new THREE.Group(); d.position.set(0, 18, 0); s.scene.add(d);
    boatDeck(d, 50);
    d.updateMatrixWorld(true);
    const c = d.localToWorld(end ? v3(7, 2.4, 6.6) : v3(-7, 2.4, 6.6)), l = d.localToWorld(v3(end ? 0 : -1, 1.2, -1.2));
    camAt(s, c, l);
    await card(d, { ...kv("OFFICER", { beard: undefined, moustache: "waxed" }), pose: "block", expr: "determine" }, v3(-0.5, 0, 2.3), Math.PI, s.cam, { tint: NT });
    await card(d, { ...kv("MAN"), pose: "help", expr: "crie" }, v3(2.4, 0.5, 2.9), 0, s.cam, { tint: NT });
    await card(d, { ...kv("WOMAN"), pose: "hug", expr: "peur" }, v3(-2.2, 0, 1.6), 0.2, s.cam, { tint: NT });
    await crowd(d, s, 110, (r) => v3(-22 + r() * 44, 0, 1.9 - r() * 7.2), (p, r) => Math.atan2(0 - p.x, 5 - p.z) * 0.6 + (r() - 0.5) * 0.5, ["help", "help", "point", "stand", "bell", "block"], ["peur", "crie", "inquiet"], NT, 31);
    sunFrom(s, v3(0.2, 1, 0.6), d.localToWorld(v3(0, 0, 0)), 30);
    finish(s, G_NIGHT, c.distanceTo(d.localToWorld(v3(0, 1, 2))), 0.9);
  },
  // ---- P25: along the hull: a passenger jumps, the fall toward the black water ----
  P25: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 62);
    nightSea(s, { ship: false });
    const g = new THREE.Group(); s.scene.add(g); hullWall(g, -80, 80, { lit: 0.6, top: 18 });
    const deck = new THREE.Group(); deck.position.set(0, 21, -0.2); s.scene.add(deck);
    for (let x = -30; x <= 30; x += 1.5) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), M("#e8e4da")); p.position.set(x, 0.5, 0); deck.add(p); }
    box(deck, 60, 0.06, 0.06, M("#e8e4da"), 0, 1.05, 0);
    camAt(s, v3(-2.6, 7.6, 7.6), v3(0.4, 5.6, 1.2));
    const faller = await card(s.scene, { ...kv("MAN"), pose: "fall", expr: "peur" }, v3(0.5, 6.8, 2.6), -0.3, s.cam, { tint: NT });
    const splash = new THREE.Mesh(new THREE.RingGeometry(0.2, 1.2, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.0, 1.2), transparent: true, opacity: 0, depthWrite: false })); splash.position.set(0.5, 0.2, 2.6); splash.layers.set(NOINK); s.scene.add(splash);
    // he falls (slowed down a little), then the splash
    (window as unknown as { __tick: (u: number, t: number) => void }).__tick = (u, t) => { const y = 6.8 + 0.4 * t - 2.6 * t * t; faller.userData.y0 = y; faller.visible = y > 0.1; const ts = Math.max(0, (6.8 - 0.1) > 0 ? t - 1.70 : 0); splash.material.opacity = ts > 0 ? Math.max(0, 0.9 - ts * 2.5) : 0; splash.scale.setScalar(1 + ts * 4); };
    await crowd(deck, s, 14, (r) => v3(-6 + r() * 14, 0, -0.6 - r() * 1.5), () => 0, ["help", "point", "stand"], ["peur", "crie"], NT, 41, {}, "poor");
    const r = rnd(3); const foam = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.9, 1.1), transparent: true, opacity: 0.6, depthWrite: false });
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.RingGeometry(0.4, 1.0 + r(), 20).rotateX(-Math.PI / 2), foam); f.position.set(-6 + r() * 12, 0.15, 2 + r() * 5); f.layers.set(NOINK); s.scene.add(f); }
    finish(s, G_NIGHT, 13, 0.8);
  },
  // ---- P26: at the surface: a survivor's head above the freezing water ----
  P26: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 40);
    nightSea(s, { ship: false, seaTime: 7 });
    camAt(s, v3(0.5, 0.42, 2.4), v3(-0.2, 0.25, 0));
    const U = 1.75 / 866;
    await card(s.scene, { ...kv("MAN", { hair: "crop", hairCol: "#3b2a20" }), pose: "hug", expr: "triste" }, v3(0, -766 * U + 0.3, 0), 0.3, s.cam, { tint: T(0.78, 0.86, 1.02), px: 2 });
    box(s.scene, 0.46, 0.1, 0.22, M("#f2efe6", { emissive: new THREE.Color(0.2, 0.22, 0.28) }), 0, 0.0, 0.14).rotation.y = 0.3; // cork lifejacket at the water line
    const r = rnd(6); for (let i = 0; i < 9; i++) { const p = v3(-12 + r() * 24, 0, -6 - r() * 40); await card(s.scene, { ...variety(600 + i, "mid"), pose: "hug", expr: "triste" }, v3(p.x, -766 * U + 0.1, p.z), 0, s.cam, { tint: T(0.6, 0.68, 0.9) }); box(s.scene, 0.5, 0.12, 0.3, M("#e9e6dc"), p.x, 0.02, p.z + 0.05); }
    puff(s.scene, v3(0.12, 0.25, 0.25), v3(0.4, 0.2, 0.5), 0.12, 5, [0.25, 0.28, 0.38]);
    for (const [x, z] of [[-80, -300], [60, -420]] as const) { const b = lifeboat(); b.position.set(x, -0.3, z); s.scene.add(b); lantern(b, v3(-3.5, 1.6, 0), 2, 30); }
    finish(s, G_COLD, 2.5, 1.4, {}, FINISH_COLD);
  },
  // ---- P27: wide at water level: lifejackets, a deckchair, the lanterns of the boats far away; it goes quiet ----
  P27: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 44);
    nightSea(s, { ship: false, seaTime: 9 });
    camAt(s, v3(0, 0.7, 8), v3(0, 0.6, -30));
    const r = rnd(12), U = 1.75 / 866;
    for (let i = 0; i < 40; i++) { const x = -20 + r() * 40, z = 4 - r() * 60; const lj = box(s.scene, 0.55, 0.16, 0.32, M("#f4f0e6", { emissive: new THREE.Color(0.12, 0.13, 0.18) }), x, 0.04, z); lj.rotation.y = r() * 6; }
    for (let i = 0; i < 6; i++) { const ch = new THREE.Group(); ch.position.set(-15 + r() * 30, 0.05, -r() * 40); ch.rotation.set(0.2, r() * 6, 0.1); box(ch, 0.6, 0.06, 1.6, M("#9a7a52"), 0, 0, 0); box(ch, 0.6, 0.06, 0.8, M("#9a7a52"), 0, 0.3, -0.9).rotation.x = 0.6; s.scene.add(ch); }
    for (let i = 0; i < 6; i++) { const p = v3(-14 + r() * 28, 0, -5 - r() * 35); await card(s.scene, { ...variety(700 + i, "mid"), pose: "hug", expr: "triste" }, v3(p.x, -766 * U + 0.05, p.z), 0, s.cam, { tint: T(0.55, 0.62, 0.85) }); }
    for (const [x, z] of [[-90, -320], [40, -500], [140, -380]] as const) { const b = lifeboat(); b.position.set(x, -0.3, z); b.rotation.y = r() * 3; s.scene.add(b); lantern(b, v3(-3.5, 1.6, 0), 2.5, 40); }
    finish(s, G_COLD, 30, 0.7, {}, FINISH_COLD);
  },
  // ---- P28: very wide: the boats in the foreground, the stern stands up, every light gone ----
  P28: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 38);
    const { ship } = nightSea(s, { lights: 0 }); darkShip(ship!);
    ship!.rotation.z = -1.42; ship!.traverse((o) => { const mm = (o as THREE.Mesh).material; for (const m of (Array.isArray(mm) ? mm : mm ? [mm] : []) as THREE.MeshLambertMaterial[]) if (m.emissive) { m.emissive = new THREE.Color(0, 0, 0); m.emissiveMap = null; m.needsUpdate = true; } }); ship!.position.set(80, 0, -520); ship!.updateMatrixWorld(true);
    const pt = v3(-30, 8, 0); ship!.localToWorld(pt); ship!.position.y -= pt.y;
    camAt(s, v3(0, 2.2, 40), v3(40, 40, -520));
    const boats: THREE.Object3D[] = [];
    for (const [x, z, yaw] of [[-6, 18, 0.3], [14, -8, -0.4]] as const) { const b = lifeboat(); b.position.set(x, -0.3, z); b.rotation.y = yaw; s.scene.add(b); lantern(b, v3(-3.5, 1.6, 0), 2.2, 18); boats.push(b); b.updateMatrixWorld(true); }
    const r = rnd(9);
    for (const b of boats) for (let i = 0; i < 6; i++) { const lp = v3(-3 + i * 1.2, 0.35, (r() - 0.5) * 1.2); await card(b, { ...variety(800 + boats.indexOf(b) * 10 + i, "mid"), pose: pick(["hug", "stand", "point"], r), expr: "triste" }, lp, Math.PI, s.cam, { tint: T(0.4, 0.45, 0.65), sink: 0.55 }); }
    finish(s, G_NIGHT, 520, 0.6, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },
  // ---- P29: the sea is flat again; the camera rises to the stars ----
  P29: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 50);
    nightSea(s, { ship: false, seaTime: 11 });
    const r = rnd(15);
    for (let i = 0; i < 50; i++) { const x = -60 + r() * 120, z = -20 - r() * 200; const p = box(s.scene, 1 + r() * 2, 0.1, 0.3 + r() * 0.3, M("#7a5a3e"), x, 0.03, z); p.rotation.y = r() * 6; }
    for (const [x, z] of [[-120, -400], [90, -600], [220, -350], [-260, -700]] as const) { const b = lifeboat(); b.position.set(x, -0.3, z); s.scene.add(b); lantern(b, v3(-3.5, 1.6, 0), 3, 60); }
    camAt(s, v3(0, 2.5, 20), v3(0, 70, -200));
    finish(s, G_NIGHT, 300, 0.2);
  },
};
void INTERIOR; void FINISH_COLD; void NEST; void halfWidth; void sunFrom;
