// TikTok cut (v2 of the Titanic story): the key hook, the officer leaving, the binocular view, the distress rockets,
// the Californian, its sleeping wireless operator, and the key at auction.
import { THREE, stage, finish, NIGHT_OUT, INTERIOR, G_NIGHT, G_WARM, sunFrom, lamp, lantern, box, cyl, rod, M, v3, glowSprite, rnd, canvasTex, Stage, NOINK, haze, planks } from "./env";
import { card, kv } from "./cards";
import { nightSea, crowsNest, NEST } from "./sets";
import { nightDock } from "./sets2";
import { bergAtHQ, growlers } from "./ice";
import { skyDome } from "../common";
type Shot = (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>;
type Tick = (u: number, t: number, e: number) => void;
const W = window as unknown as { __tick?: Tick };
const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3, roll = 0) => { s.cam.position.copy(p); s.cam.lookAt(l); if (roll) s.cam.rotateZ(roll); s.cam.updateMatrixWorld(); };
const sm = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

/** the crow's nest key: brass bow, shaft and bit, with its engraved brass tag on a ring */
function brassKey(tag = true) {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: new THREE.Color("#d9b366"), metalness: 0.9, roughness: 0.32, emissive: new THREE.Color(0.07, 0.045, 0.01) });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0045, 14, 36), brass); bow.position.set(0, 0, 0); g.add(bow);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.062, 14), brass); sh.rotation.z = Math.PI / 2; sh.position.set(0.047, 0, 0); g.add(sh);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 14), brass); col.rotation.z = Math.PI / 2; col.position.set(0.02, 0, 0); g.add(col);
  for (const [x, h] of [[0.068, 0.014], [0.074, 0.01], [0.0775, 0.016]] as const) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.004, h, 0.003), brass); b.position.set(x, -h / 2, 0); g.add(b); }
  if (tag) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0013, 8, 24), brass); ring.position.set(-0.024, 0, 0); ring.rotation.y = Math.PI / 2; g.add(ring);
    const tt = canvasTex(256, 128, (c) => { c.fillStyle = "#c99a3e"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#7a5a1e"; c.lineWidth = 6; c.strokeRect(8, 8, 240, 112); c.fillStyle = "#4a3410"; c.font = "800 30px Georgia, serif"; c.textAlign = "center"; c.fillText("CROW'S NEST", 128, 58); c.font = "700 24px Georgia, serif"; c.fillText("TITANIC", 128, 96); });
    const tm = new THREE.MeshStandardMaterial({ map: tt, metalness: 0.7, roughness: 0.35, emissive: new THREE.Color(0.12, 0.08, 0.02) });
    const fob = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, 0.002), [brass, brass, brass, brass, tm, tm]); fob.position.set(-0.024, -0.026, 0.003); fob.rotation.z = 0.12; g.add(fob);
  }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
}

export const SHOTS7: Record<string, Shot> = {
  // ---- KEY: the hook. The key swings on its ring in the foreground; the lit Titanic fills the background ----
  KEY: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, 30);
    s.scene.add(skyDome(["#1a2348", "#141c3c", "#0e1530", "#0a1026", "#070b1c"], [0, 3, 10, 25, 60], 900, 3));
    nightDock(s.scene);
    const K = v3(0.6, 1.62, 12.6), k = brassKey(); k.scale.setScalar(1.0); s.scene.add(k);
    // a gold key light from the lamp post side, a cold rim from the ship
    const kl = new THREE.PointLight(new THREE.Color(2.0, 1.5, 0.9), 1.1, 2, 1.4); kl.position.copy(K).add(v3(0.25, 0.25, 0.3)); s.scene.add(kl);
    const rl = new THREE.PointLight(new THREE.Color(0.5, 0.65, 1.4), 1.5, 2, 1.4); rl.position.copy(K).add(v3(-0.2, 0.1, -0.25)); s.scene.add(rl);
    s.scene.add(glowSprite(K.clone().add(v3(0.03, 0, -0.05)), [0.5, 0.33, 0.08], 0.22));
    const c0 = K.clone().add(v3(0.035, -0.05, 0.36));
    camAt(s, c0, K.clone().add(v3(0.03, 0.03, 0)));
    const set = (t: number) => { const a = 0.35 * Math.sin(t * 2.6) * Math.exp(-t * 0.25); k.position.copy(K); k.rotation.set(0.1 * Math.sin(t * 1.9), 0.5 + 0.45 * Math.sin(t * 1.1), a); };
    set(0); W.__tick = (u, t) => set(t);
    sunFrom(s, v3(0.3, 1, 0.6), K, 3);
    finish(s, G_NIGHT, 0.36, Number(q.get("blur") ?? 4), { widthNear: 3.2, widthFar: 1.6 });
  },
  // ---- KEYEND: "vendue aux enchères": the key on a red velvet cushion under a spotlight, the lot card beside it ----
  KEYEND: async (cv) => {
    const s = stage(cv, INTERIOR, 30); s.scene.background = new THREE.Color("#060508"); s.scene.fog = null;
    const g = s.scene;
    const velvet = M("#7a1424"); const cush = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.22, 8, 2, 8), velvet);
    const pos = cush.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i); if (y > 0) pos.setY(i, y + 0.02 * Math.cos(x / 0.15 * Math.PI / 2) * Math.cos(z / 0.11 * Math.PI / 2)); } cush.geometry.computeVertexNormals();
    cush.position.set(0, 0.9, 0); g.add(cush);
    box(g, 0.5, 0.9, 0.4, M("#1a1416"), 0, 0.45 - 0.026, 0); // plinth
    const k = brassKey(); k.rotation.set(-Math.PI / 2 + 0.05, 0, 0.5); k.position.set(-0.03, 0.948, 0.0); k.scale.setScalar(1.6); g.add(k);
    // the lot card
    const lt = canvasTex(512, 320, (c) => { c.fillStyle = "#f2ecdc"; c.fillRect(0, 0, 512, 320); c.strokeStyle = "#b89a5a"; c.lineWidth = 8; c.strokeRect(14, 14, 484, 292); c.fillStyle = "#2a2018"; c.textAlign = "center"; c.font = "700 34px Georgia, serif"; c.fillText("LOT 1912", 256, 80); c.font = "italic 28px Georgia, serif"; c.fillText("Crow's nest key, R.M.S. Titanic", 256, 136); c.fillStyle = "#8a1a1a"; c.font = "800 72px Georgia, serif"; c.fillText("£90 000", 256, 236); c.fillStyle = "#5a4a3a"; c.font = "26px Georgia, serif"; c.fillText("2007", 256, 285); });
    const card2 = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), M("#ffffff", { map: lt })); card2.position.set(0.16, 0.99, 0.12); card2.rotation.set(-0.5, -0.35, 0); g.add(card2);
    // spotlight cone and pool
    const sp = new THREE.SpotLight(new THREE.Color(2.6, 2.1, 1.5), 6, 4, 0.35, 0.6, 1.2); sp.position.set(0.1, 2.6, 0.4); sp.target.position.set(0, 0.92, 0); g.add(sp, sp.target); sp.castShadow = true;
    const coneT = canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,235,200,0.0)"); gr.addColorStop(0.2, "rgba(255,235,200,0.35)"); gr.addColorStop(1, "rgba(255,235,200,0.05)"); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.7, 32, 1, true), new THREE.MeshBasicMaterial({ map: coneT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.5 })); cone.position.set(0.05, 1.78, 0.2); cone.rotation.x = 0.13; cone.layers.set(NOINK); g.add(cone);
    for (const x of [-0.9, 0.9]) g.add(glowSprite(v3(x, 1.1, -2.5), [0.4, 0.3, 0.15], 1.2));
    const set = (u: number) => camAt(s, v3(0.5 - 0.22 * u, 1.22 - 0.04 * u, 0.74 - 0.04 * u), v3(0.08, 0.95, 0.07));
    set(0); W.__tick = (u) => set(sm(u));
    finish(s, G_WARM, 0.65, 1.8);
  },
  // ---- OFF: the officer strides down the gangway straight at the camera, coat flapping, and walks out past the lens ----
  OFF: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, 34);
    s.scene.add(skyDome(["#1a2348", "#141c3c", "#0e1530", "#0a1026", "#070b1c"], [0, 3, 10, 25, 60], 900, 3));
    const { gangA, gangB } = nightDock(s.scene);
    const pA = gangA.clone().lerp(gangB, 0.45), pB = gangB.clone().add(v3(0.4, 0, 2.6));
    const m = (await card(s.scene, { ...kv("OFFICER", { capLow: true }), pose: "walk", expr: "determine" }, pA, 0.0, s.cam, { tint: [0.8, 0.82, 0.98] })) as THREE.Mesh;
    const cam0 = v3(-0.9, 0.55, 14.2);
    const cl = q.get("cl") === "1";   // second angle: in front of him, chest-up, walking with him
    const set = (u: number) => { const e = cl ? 0.55 + 0.4 * u : u; const p = pA.clone().lerp(pB, e); m.userData.x0 = p.x; m.userData.y0 = p.y; m.userData.z0 = p.z;
      if (cl) { camAt(s, p.clone().add(v3(0.55 - 0.2 * u, 1.35, 2.3)), p.clone().add(v3(0, 1.2, 0)), 0.02); return; }
      const c = cam0.clone().add(v3(0.15 * u, 0.1 * u, -1.0 * u)); camAt(s, c, p.clone().add(v3(0, 1.25 - 0.25 * u, 0)), -0.04 + 0.06 * u); };
    set(0); W.__tick = (u) => set(u);
    sunFrom(s, v3(0.4, 1, 0.8), pB, 12);
    finish(s, G_NIGHT, 6, 1.4);
  },
  // ---- PWF: the operator seen from the front, buried under passengers' telegrams, tapping them out one after another ----
  PWF: async (cv) => {
    const s = stage(cv, INTERIOR, 40); s.scene.background = new THREE.Color("#07060a");
    const g = s.scene;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), M("#ffffff", { map: planks("#6a4a2e", "#3a2414", 10, [1, 1]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const pan = canvasTex(512, 256, (c) => { c.fillStyle = "#5a3a22"; c.fillRect(0, 0, 512, 256); c.strokeStyle = "#3a2414"; c.lineWidth = 6; for (let x = 0; x < 512; x += 128) c.strokeRect(x + 10, 14, 108, 228); }, [3, 1]);
    box(g, 6, 2.8, 0.1, M("#ffffff", { map: pan }), 0, 1.4, -1.5);
    // the desk between us and him, the apparatus on both sides so his face stays clear
    box(g, 2.2, 0.06, 0.9, M("#4e3220"), 0, 0.78, 0.1); box(g, 2.2, 0.74, 0.05, M("#5a3820"), 0, 0.38, 0.53);
    const ebon = M("#1c1a1c"), brass = M("#c9a24a", { emissive: new THREE.Color(0.05, 0.035, 0.0) });
    for (const x of [-0.78, 0.78]) { box(g, 0.5, 0.42, 0.35, M("#3a2a20"), x, 1.02, -0.05); box(g, 0.46, 0.38, 0.01, ebon, x, 1.02, 0.13);
      for (let i = 0; i < 2; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.065, 20), M("#efe8d8")); d.position.set(x - 0.11 + i * 0.22, 1.1, 0.136); g.add(d); } }
    box(g, 0.18, 0.03, 0.1, brass, 0.12, 0.825, 0.35); // morse key
    rod(g, v3(-0.72, 1.28, -0.05), v3(-0.66, 1.28, -0.05), 0.012, brass); rod(g, v3(-0.58, 1.28, -0.05), v3(-0.52, 1.28, -0.05), 0.012, brass);
    const spark = glowSprite(v3(-0.62, 1.28, -0.04), [1.2, 1.4, 2.0], 0.14); g.add(spark);
    const sp = new THREE.PointLight(new THREE.Color(0.4, 0.6, 1.4), 1.0, 3, 1.5); sp.position.set(-0.62, 1.3, 0.1); g.add(sp);
    // the passengers' telegrams: a pile on the desk, more pinned behind him
    const lines = ["ARRIVING NEW YORK\nWEDNESDAY. ALL WELL", "WONDERFUL VOYAGE.\nLOVE TO ALL", "MEET ME PIER 59\nWEDNESDAY MORNING", "WEATHER FINE.\nSEE YOU SOON", "BOOK ROOMS\nWALDORF ASTORIA", "KISSES TO\nTHE CHILDREN"];
    const form = (txt: string, k: number) => canvasTex(300, 220, (c) => { c.fillStyle = ["#f2ecd8", "#ebe3cc", "#f4efe0"][k % 3]; c.fillRect(0, 0, 300, 220); c.fillStyle = "#1c3a7a"; c.font = "800 20px Georgia, serif"; c.fillText("MARCONIGRAM", 16, 32); c.strokeStyle = "#a8987a"; c.lineWidth = 1.5; for (let y = 56; y < 210; y += 26) { c.beginPath(); c.moveTo(14, y); c.lineTo(286, y); c.stroke(); }
      c.fillStyle = "#2a2a2a"; c.font = "italic 700 19px Georgia, serif"; txt.split("\n").forEach((l, i) => c.fillText(l, 16, 92 + i * 30)); });
    const r = rnd(9), tex = lines.map((l, i) => form(l, i));
    for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), M("#ffffff", { map: tex[i % 6] })); p.rotation.set(-Math.PI / 2, 0, (r() - 0.5) * 0.9); p.position.set(0.42 + (r() - 0.5) * 0.12, 0.815 + i * 0.006, 0.2 + (r() - 0.5) * 0.1); g.add(p); }
    for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.25), M("#ffffff", { map: tex[(i + 2) % 6] })); p.position.set(-1.6 + i * 0.4, 1.75 + (i % 2) * 0.3, -1.44); p.rotation.z = (r() - 0.5) * 0.14; g.add(p); }
    // forms flying onto the pile, one after another
    const fly: THREE.Mesh[] = []; for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), M("#ffffff", { map: tex[i], side: THREE.DoubleSide })); g.add(p); fly.push(p); }
    lamp(g, v3(0.9, 1.7, 0.9), [2.0, 1.6, 1.0], 0.7, 5, 0.6, 0.04);
    const op = (await card(g, { ...kv("SECOND", { torso: "#1f2a44", sleeve: "#1f2a44", inner: "#1f2a44", hair: "crop", hairCol: "#3a2a20", moustache: undefined }), pose: "lever", expr: "inquiet" }, v3(0.05, 0, -0.45), 0, s.cam, { view: "front", tint: [1.0, 0.9, 0.8], sink: 0.3 })) as THREE.Mesh; void op;
    const set = (u: number, t: number) => {
      camAt(s, v3(0.35 - 0.5 * u, 1.4 + 0.05 * u, 2.6 - 0.3 * u), v3(0.02, 1.28, -0.3));
      fly.forEach((p, i) => { const k = ((t * 0.9 + i / 5) % 1); const a = Math.min(1, k * 1.6); p.position.set(1.4 - 1.0 * a, 1.6 - 0.8 * a * a, 0.6 - 0.4 * a); p.rotation.set(-Math.PI / 2 * a + 0.8 * (1 - a), 0, 3 * (1 - a) + i); p.visible = k < 0.75; });
      (spark.material as THREE.SpriteMaterial).opacity = 0.4 + 0.6 * Math.abs(Math.sin(t * 23)); };
    set(0, 0); W.__tick = (u, t) => set(u, t);
    sunFrom(s, v3(0.3, 1, 0.8), v3(0, 1, -0.3), 4);
    finish(s, G_WARM, 2.7, 0.8);
  },
  // ---- BINO: through the binoculars they did not have: the iceberg, sharp, far ahead, swaying with the ship ----
  BINO: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 9);
    nightSea(s);
    const { g } = crowsNest({}); g.position.copy(NEST); s.scene.add(g);
    s.scene.add(bergAtHQ(NEST.x + 900, 30, 60, 40, 90, { glow: 2.2 })); growlers(s.scene, NEST.x + 900, 30, 60, 14, 3);
    const c = NEST.clone().add(v3(0.4, 1.6, 0.2)), tgt = v3(NEST.x + 900, 18, 30);
    // binocular mask: two overlapping circles in front of the lens
    const mk = canvasTex(1080, 1920, (x) => { x.fillStyle = "#000"; x.fillRect(0, 0, 1080, 1920); x.globalCompositeOperation = "destination-out"; const gr = (cx: number) => { const r = x.createRadialGradient(cx, 960, 300, cx, 960, 420); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = r; x.beginPath(); x.arc(cx, 960, 420, 0, 7); x.fill(); }; gr(330); gr(750); });
    const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mk, transparent: true, depthTest: false, depthWrite: false, fog: false })); mask.renderOrder = 99; mask.layers.set(NOINK); s.cam.add(mask); s.scene.add(s.cam);
    const fit = () => { const d = 0.5, h = 2 * d * Math.tan(THREE.MathUtils.degToRad(s.cam.fov) / 2); mask.position.set(0, 0, -d); mask.scale.set(h * 1080 / 1920 * 1.02, h * 1.02, 1); };
    const set = (t: number, u: number) => { camAt(s, c, tgt.clone().add(v3(0, 4 * Math.sin(t * 1.3) + 3 - 4 * u, 8 * Math.sin(t * 0.9))), 0.03 * Math.sin(t * 1.1)); fit(); };
    set(0, 0); W.__tick = (u, t) => set(t, u);
    sunFrom(s, v3(0.4, 1, 0.5), NEST, 12);
    finish(s, G_NIGHT, 900, 0.05);
  },
  // ---- ROCKETS: the Titanic, bow down, fires white distress rockets that burst into falling stars ----
  ROCKETS: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, 36);
    const { ship } = nightSea(s, { lights: 1 });
    if (ship) { ship.rotation.z = -0.045; ship.position.y = -4; }
    const far = q.get("far") === "1";
    const c = far ? v3(-900, 6, 1700) : v3(-120, 6, 300); camAt(s, c, far ? v3(40, 60, 0) : v3(10, 55, 0));
    const r = rnd(5), rk: { t0: number; x: number; trail: THREE.Sprite; head: THREE.Sprite; stars: THREE.Sprite[]; v: THREE.Vector3[] }[] = [];
    const sz = far ? 3.2 : 1;
    for (let i = 0; i < 4; i++) {
      const x = -10 + i * 8, trail = glowSprite(v3(0, 0, 0), [1.4, 1.2, 1.0], 6 * sz), head = glowSprite(v3(0, 0, 0), [2.4, 2.2, 2.0], 3 * sz);
      const stars: THREE.Sprite[] = [], vv: THREE.Vector3[] = [];
      for (let j = 0; j < 22; j++) { const st = glowSprite(v3(0, 0, 0), [2.2, 2.1, 2.3], (2 + r() * 2.5) * sz); st.material.opacity = 0; s.scene.add(st); stars.push(st); const a = r() * Math.PI * 2, b = r() * Math.PI; vv.push(v3(Math.cos(a) * Math.sin(b), Math.cos(b) * 0.7 + 0.2, Math.sin(a) * Math.sin(b)).multiplyScalar(14 + r() * 10)); }
      s.scene.add(trail, head); rk.push({ t0: i * 0.75 - 0.4, x, trail, head, stars, v: vv });
    }
    const flash = new THREE.PointLight(new THREE.Color(1.6, 1.6, 1.8), 0, 600, 1.2); s.scene.add(flash);
    const set = (t: number) => { let fl = 0;
      rk.forEach((k) => { const tt = t - k.t0, up = 1.1;
        if (tt < 0) { k.head.material.opacity = 0; k.trail.material.opacity = 0; k.stars.forEach((st) => (st.material.opacity = 0)); return; }
        if (tt < up) { const y = 20 + 95 * sm(tt / up); k.head.position.set(k.x, y, 0); k.head.material.opacity = 1; k.trail.position.set(k.x, y - 8, 0); k.trail.scale.set(2.5 * sz, 22 * sz, 1); k.trail.material.opacity = 0.5; k.stars.forEach((st) => (st.material.opacity = 0)); }
        else { const tb = tt - up; k.head.material.opacity = 0; k.trail.material.opacity = 0; fl = Math.max(fl, Math.exp(-tb * 3));
          k.stars.forEach((st, j) => { const v = k.v[j]; st.position.set(k.x + v.x * tb, 115 + v.y * tb - 6 * tb * tb, v.z * tb); st.material.opacity = Math.max(0, 1 - tb / 2.4) * (0.7 + 0.3 * Math.sin(t * 30 + j)); }); }
      });
      flash.position.set(0, 115, 0); flash.intensity = 3.5 * fl; };
    set(0); W.__tick = (u, t) => set(t);
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 10, 0), 160);
    finish(s, G_NIGHT, c.length(), 0.5, { fadeNear: 900, fadeFar: 2600, distFar: 900 });
  },
  // ---- CAL: on the Californian's deck: an officer at the rail watches tiny white rockets on the horizon ----
  CAL: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 40);
    nightSea(s, { ship: false, calm: 1 });
    const g = new THREE.Group(); s.scene.add(g); g.position.set(0, 9, 0);
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), M("#ffffff", { map: planks("#5a4a3a", "#2a2018", 18, [3, 2]) })); deck.rotation.x = -Math.PI / 2; deck.position.set(0, 0, 2); deck.receiveShadow = true; g.add(deck);
    // bulwark rail along z = -1.6, a white deckhouse wall behind the camera side, a lamp
    box(g, 14, 1.0, 0.12, M("#e9e4d8"), 0, 0.5, -1.6); box(g, 14, 0.1, 0.3, M("#7a5a3a"), 0, 1.05, -1.6);
    for (let i = -6; i <= 6; i += 1.5) cyl(g, 0.04, 0.04, 1.0, M("#d9d4c8"), i, 0.5, -1.5, 8);
    box(g, 14, 3, 0.2, M("#efe8da"), 0, 1.5, 6);
    lamp(g, v3(3.2, 2.6, 5.7), [2.2, 1.5, 0.8], 2.2, 12, 1.4, 0.06);
    // the Titanic, about ten miles off: a low line of lights on the horizon, and the rockets bursting over it
    const H = v3(-250, 2, -1300); const r = rnd(8);
    for (let i = 0; i < 14; i++) s.scene.add(glowSprite(H.clone().add(v3(-70 + i * 10 + r() * 3, r() * 3, 0)), [1.7, 1.15, 0.5], 9));
    const bursts: THREE.Sprite[][] = [];
    for (let b = 0; b < 3; b++) { const arr: THREE.Sprite[] = []; for (let j = 0; j < 9; j++) { const st = glowSprite(v3(0, 0, 0), [2.6, 2.6, 2.8], 14); st.material.opacity = 0; s.scene.add(st); arr.push(st); } bursts.push(arr); }
    const officer = (await card(g, { ...kv("SECOND", { torso: "#1d2747", sleeve: "#1d2747", inner: "#1d2747", hair: "officer", hatCol: "#1a2240" }), pose: "rail", expr: "inquiet" }, v3(0.6, 0, -1.05), Math.PI, s.cam, { tint: [0.7, 0.75, 0.95] })) as THREE.Mesh; void officer;
    const set = (t: number, u: number) => {
      bursts.forEach((arr, b) => { const tb = t - b * 0.9 - 0.2; arr.forEach((st, j) => { if (tb < 0) { st.material.opacity = 0; return; } const a = j / 9 * Math.PI * 2; st.position.set(H.x - 20 + b * 22 + Math.cos(a) * 30 * tb, H.y + 110 + Math.sin(a) * 22 * tb - 30 * tb * tb, H.z); st.material.opacity = Math.max(0, 1 - tb / 1.6); }); });
      camAt(s, v3(2.0 - 0.5 * u, 9 + 1.55, 2.6 - 0.9 * u), v3(-1.6, 9 + 2.6, -8));
    };
    set(0, 0); W.__tick = (u, t) => set(t, u);
    sunFrom(s, v3(0.4, 1, 0.8), v3(0, 9, 0), 8);
    finish(s, G_NIGHT, 3.0, 0.35, { fadeNear: 900, fadeFar: 4000, distFar: 3000 });
  },
  // ---- SLEEP: the Californian's wireless cabin: the set is dark, the headphones hang on their hook, the operator asleep ----
  SLEEP: async (cv) => {
    const s = stage(cv, INTERIOR, 40); s.scene.background = new THREE.Color("#05060a");
    const g = s.scene;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), M("#ffffff", { map: planks("#4a3a2a", "#241810", 10, [1, 1]) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    const wall = M("#ffffff", { map: canvasTex(256, 256, (c) => { c.fillStyle = "#3e3a40"; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#2a262c"; c.lineWidth = 4; for (let x = 0; x < 256; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); } }, [3, 1]) });
    box(g, 4, 2.6, 0.1, wall, 0, 1.3, -1.2); box(g, 0.1, 2.6, 4, wall, -1.9, 1.3, 0.6);
    // porthole with moonlight
    const ph = new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.45, 0.8) })); ph.position.set(-1.84, 1.6, 0.4); ph.rotation.y = Math.PI / 2; ph.layers.set(NOINK); g.add(ph);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 10, 32), M("#a8843a")); ring.position.copy(ph.position); ring.rotation.y = Math.PI / 2; g.add(ring);
    const moon = new THREE.SpotLight(new THREE.Color(0.5, 0.65, 1.3), 4, 6, 0.5, 0.7, 1.2); moon.position.set(-1.7, 1.6, 0.4); moon.target.position.set(0.4, 0.5, 0.6); g.add(moon, moon.target); moon.castShadow = true;
    // the wireless set on its desk, dark: unlit dials, the key, the headphones hanging from a hook
    box(g, 1.6, 0.06, 0.7, M("#5a3a22"), 0.3, 0.78, -0.8); box(g, 1.6, 0.74, 0.05, M("#3a2616"), 0.3, 0.38, -0.46);
    for (const [x, w, h] of [[-0.15, 0.5, 0.45], [0.55, 0.55, 0.38]] as const) { box(g, w, h, 0.32, M("#2a2020"), x, 0.81 + h / 2, -0.98); for (let i = 0; i < 2; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), M("#6a665c")); d.position.set(x - w / 4 + i * w / 2, 0.81 + h * 0.6, -0.81); g.add(d); } }
    const hp = new THREE.Group(); hp.position.set(1.0, 1.55, -1.12); g.add(hp);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 8, 24, Math.PI), M("#2a2a2e")); hp.add(band);
    for (const x of [-0.09, 0.09]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 16), M("#1a1a1e")); cup.rotation.x = Math.PI / 2; cup.position.set(x, 0, 0.01); hp.add(cup); }
    cyl(g, 0.01, 0.01, 0.06, M("#a8843a"), 1.0, 1.66, -1.13, 6);
    // the bunk, and the operator asleep on it (a card lying on its side, eyes closed)
    box(g, 1.9, 0.35, 0.8, M("#4a3020"), 0.3, 0.18, 0.75); box(g, 1.8, 0.12, 0.72, M("#d8d2c4"), 0.3, 0.41, 0.75); box(g, 1.0, 0.08, 0.74, M("#3a4a6a"), 0.55, 0.49, 0.75);
    box(g, 0.32, 0.1, 0.4, M("#efeae0"), -0.45, 0.52, 0.75);
    const holder = new THREE.Group(); holder.position.set(1.12, 0.62, 1.16); holder.rotation.z = Math.PI / 2; g.add(holder);
    const sl = (await card(holder, { ...kv("SAILOR", { hair: "crop", hairCol: "#3a2a20", torso: "#e2ded4", sleeve: "#e2ded4" }), pose: "stand", expr: "neutre", blink: true }, v3(0, 0, 0), 0, s.cam, { view: "front", tint: [0.62, 0.7, 1.0], shadow: false })) as THREE.Mesh;
    sl.renderOrder = 2; sl.userData.kit = undefined; sl.rotation.y = 0;
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.34), M("#3a4a6a")); bl.position.set(0.62, 0.6, 1.2); g.add(bl); box(g, 1.15, 0.05, 0.06, M("#2a3654"), 0.62, 0.77, 1.2);
    lamp(g, v3(-0.9, 1.25, -0.6), [2.0, 1.3, 0.6], 1.6, 5, 0.5, 0.03); const fillL = new THREE.PointLight(new THREE.Color(0.5, 0.6, 1.0), 1.2, 6, 1.2); fillL.position.set(0.6, 1.8, 2.6); g.add(fillL);
    const zs: THREE.Sprite[] = []; const zt = canvasTex(128, 128, (c) => { c.fillStyle = "#e8eefc"; c.font = "900 110px Montserrat, Arial Black, sans-serif"; c.textAlign = "center"; c.fillText("Z", 64, 104); });
    for (let i = 0; i < 3; i++) { const z = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, depthWrite: false, fog: false })); z.layers.set(NOINK); z.renderOrder = 8; g.add(z); zs.push(z); }
    const set = (u: number, t = 0) => { camAt(s, v3(0.0 + 0.1 * u, 1.0 - 0.06 * u, 4.1 - 0.6 * u), v3(0.0, 0.8, 0.9));
      zs.forEach((z, i) => { const k = ((t * 0.55 + i / 3) % 1); z.position.set(-0.35 + 0.25 * k + 0.04 * Math.sin(t * 3 + i), 0.95 + 0.6 * k, 1.2); z.scale.setScalar(0.08 + 0.1 * k); z.material.opacity = Math.sin(Math.PI * k); }); };
    set(0); W.__tick = (u, t) => set(sm(u), t);
    sunFrom(s, v3(-0.8, 0.6, 0.2), v3(0, 0.5, 0.5), 3);
    finish(s, G_NIGHT, 2.3, 1.0);
  },
};
void haze; void lantern; void rod;
