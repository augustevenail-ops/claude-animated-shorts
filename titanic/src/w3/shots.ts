import { THREE, stage, finish, NIGHT_OUT, INTERIOR, G_NIGHT, G_WARM, sunFrom, lamp, lantern, box, planks, M, v3, puff, Stage, NOINK } from "./env";
import { figure, CAST, POSES, walk, variant, Pose, Look } from "./rig";
import { card, kv, variety } from "./cards";
import { SHOTS2 } from "./shots2";
import { nightSea, crowsNest, NEST, locker, bergAt, saloon, saloonTable, coupe, lockerHQ } from "./sets";

const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3, roll = 0) => { s.cam.position.copy(p); s.cam.lookAt(l); if (roll) s.cam.rotateZ(roll); s.cam.updateMatrixWorld(); };
const place = (parent: THREE.Object3D, L: Look, P: Pose, x: number, y: number, z: number, yaw: number) => { const f = figure(L, P); f.position.set(x, y, z); f.rotation.y = yaw; parent.add(f); return f; };
const LOOK1 = variant(CAST.SAILOR, { expr: "determine" }), LOOK2 = variant(CAST.SAILOR, { top: "#2e3446", scarf: "#c9b48a", hatCol: "#55433a", moustache: true, beardCol: "#4a3424", expr: "inquiet" });

function nestScene(s: Stage, o: { bellRing?: number; lantern?: boolean; locker?: boolean } = {}) {
  const env = nightSea(s);
  const { g, bell } = crowsNest({ lantern: o.lantern, locker: o.locker });
  g.position.copy(NEST); s.scene.add(g);
  if (o.bellRing) bell.rotation.z = o.bellRing;
  sunFrom(s, v3(0.4, 1, 0.5), NEST, 12);
  return { env, nest: g, bell };
}

export const SHOTS: Record<string, (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>> = {
  ...SHOTS2,
  FACE(cv) {
    const s = stage(cv, NIGHT_OUT, 30); const f = figure(CAST.MAN, {}); const head = f.J.skull as THREE.Mesh;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: (head.material as THREE.MeshLambertMaterial).map })); s.scene.add(pl); s.scene.background = new THREE.Color("#f0f");
    camAt(s, v3(0, 0, 3), v3(0, 0, 0)); s.renderer.render(s.scene, s.cam);
  },
  // ---- P10: lookout POV, nothing ahead but black ----
  P10(cv) {
    const s = stage(cv, NIGHT_OUT, 62);
    nestScene(s);
    const eye = NEST.clone().add(v3(0.82, 1.7, -0.2));
    puff(s.scene, eye.clone().add(v3(0.35, -0.16, 0.08)), v3(1, 0.1, 0.15), 0.14, 5, [0.12, 0.14, 0.2]);
    camAt(s, eye, eye.clone().add(v3(10, -4.8, 0.3)));
    finish(s, G_NIGHT, 40, 0.8);
  },
  // ---- P13: back to the present, the binocular locker, padlocked ----
  P13: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 34);
    const { env, nest } = nestScene(s, { locker: false, lantern: false } as never); void env;
    const { g: lk } = lockerHQ(); lk.position.set(-1.15 + 0.5, 0.2, -0.72); lk.rotation.y = Math.PI / 2 - 0.45; nest.add(lk);
    nest.updateMatrixWorld(true);
    const P = lk.localToWorld(v3(0, 0.0, 0.18)), side = lk.localToWorld(v3(0.32, 0.12, 0.62));
    camAt(s, side, P.clone().add(v3(0, -0.01, 0)));
    // lantern overhead-left: warm key with highlights on brass and steel; cold starlight rim from the right
    const L = lk.localToWorld(v3(-0.5, 0.75, 0.45)); lantern(s.scene, L, 0.5, 3);
    const key = new THREE.PointLight(new THREE.Color(1.5, 0.95, 0.5), 0.8, 3, 1.2); key.position.copy(L); s.scene.add(key);
    const rim = new THREE.PointLight(new THREE.Color(0.35, 0.45, 0.9), 0.9, 3, 1.2); rim.position.copy(lk.localToWorld(v3(0.7, 0.4, -0.1))); s.scene.add(rim);
    await card(nest, { ...kv("SAILOR"), pose: "rail" }, v3(0.3, 0, 0.42), Math.PI / 2 - 0.15, s.cam, { tint: [0.6, 0.66, 0.9] });
    await card(nest, { ...kv("SAILOR", { torso: "#2e3446", sleeve: "#2e3446", moustache: "walrus" }), pose: "hug" }, v3(0.25, 0, -0.05), Math.PI / 2 + 0.25, s.cam, { tint: [0.6, 0.66, 0.9] });
    finish(s, G_NIGHT, side.distanceTo(P), 3.2, { widthNear: 2.6, widthFar: 1.6 });
  },
  // ---- P14: over the lookout's shoulder: he strikes the bell, a dark mass ahead on the water ----
  P14: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 50);
    const { nest } = nestScene(s, { bellRing: 0.3 });
    const b = bergAt(NEST.x + 300, 14, 55, 36, 78); (b as THREE.Mesh).material = M("#8494c2", { flatShading: true, emissive: new THREE.Color(0.02, 0.03, 0.07) }); s.scene.add(b);
    const foam = new THREE.Mesh(new THREE.RingGeometry(50, 64, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.6, 0.85), transparent: true, opacity: 0.5, depthWrite: false })); foam.position.set(NEST.x + 300, 0.2, 14); foam.layers.set(NOINK); void foam;
    const S = NEST.clone().add(v3(-0.35, 1.5, 0.62)), B = v3(NEST.x + 300, 12, 14), d = B.clone().sub(S).normalize(), side = v3(-d.z, 0, d.x).normalize();
    const c = S.clone().addScaledVector(d, -2.6).addScaledVector(side, 0.7).add(v3(0, 0.45, 0));
    camAt(s, c, S.clone().addScaledVector(d, 30).add(v3(0, -0.6, 0)), 0.03);
    nest.updateMatrixWorld(true);
    await card(nest, { ...kv("SAILOR"), pose: "bell", expr: "crie" }, v3(-0.35, 0, 0.62), Math.PI / 2 - 0.3, s.cam, { tint: [0.72, 0.78, 1.0] });
    finish(s, G_NIGHT, 300, 0.18);
  },
  DBG(cv, q) {
    const s = stage(cv, NIGHT_OUT, 40); const ns = nestScene(s);
    if (q.get("nostars")) { const r: THREE.Object3D[] = []; ns.env.sky.traverse((o) => { if ((o as THREE.Points).isPoints) r.push(o); }); r.forEach((o) => o.parent!.remove(o)); }
    if (q.get("nomain")) s.cam.layers.disable(4);
    const c = (q.get("c") ?? "60,80,60").split(",").map(Number), l = (q.get("l") ?? "110,20,0").split(",").map(Number);
    camAt(s, v3(c[0], c[1], c[2]), v3(l[0], l[1], l[2])); finish(s, G_NIGHT, 80, 0);
  },
  // ---- P06: first-class dining saloon, the couple toasts; the camera arcs round them ----
  P06: async (cv, q) => {
    const s = stage(cv, INTERIOR, 46);
    s.scene.background = new THREE.Color("#1a120c");
    saloon(s.scene);
    const end = q.get("end") === "1";
    const c = end ? v3(4.4, 1.65, 5.6) : v3(-0.6, 1.55, 6.1), T = v3(1.6, 1.15, 2.6);
    camAt(s, c, T);
    const W: [number, number, number] = [1.0, 0.93, 0.85];
    const guests = [kv("GENT"), kv("LADY"), kv("LADY", { torso: "#7a2a3a", sleeve: "#7a2a3a", skirt: "#6a2232", legs: "#6a2232", hairCol: "#a8783a", feather: false }), kv("SECOND", { torso: "#18171d", sleeve: "#18171d", inner: "#18171d", legs: "#18171d" }), kv("LADY", { torso: "#2e5a4a", sleeve: "#2e5a4a", skirt: "#264a3e", legs: "#264a3e", hairCol: "#2a1a12", pearls: false }), kv("OLD", { torso: "#18171d", inner: "#18171d", legs: "#18171d", style: "tail" })];
    const tables: [number, number][] = [[-9, -6], [-4.5, -6], [0, -6.5], [4.5, -6], [9, -6], [-9, 0], [-4.5, 0.4], [4.5, 0.4], [9, 0], [-6, 6], [7.5, 6], [-6.5, -2.8], [7.5, -3]];
    let k = 0; const jobs: Promise<unknown>[] = [];
    tables.forEach(([x, z], i) => { saloonTable(s.scene, x, z, true, i * 0.7);
      // seated guests only on the far side of each table (legs hidden by the floor and the cloth)
      const away = Math.atan2(x - c.x, z - c.z);
      for (const da of [-0.9, 0.9]) { const a = away + da; const p = v3(x + Math.sin(a) * 0.85, 0, z + Math.cos(a) * 0.85);
        jobs.push(card(s.scene, { ...variety(k++, "rich"), expr: (["neutre", "soulage"] as const)[k % 2], pose: k % 3 ? "stand" : "toast" }, p, Math.atan2(x - p.x, z - p.z), s.cam, { sink: 0.42, tint: W })); } });
    for (const [x, z, r] of [[-2.4, -3.2, 0.4], [6.4, 2.9, -2.2], [-7.6, 3.1, 2.6]] as const) jobs.push(card(s.scene, { torso: "#f2efe6", style: "jacket", inner: "#f2efe6", shirt: "#ffffff", sleeve: "#f2efe6", legs: "#1c1d26", shoes: "#151515", hair: "crop", hairCol: "#2a1c14" }, v3(x, 0, z), r, s.cam, { tint: W }));
    // hero: the couple standing at their table, raising their coupes to each other
    saloonTable(s.scene, 1.6, 2.6, false, 0.2);
    jobs.push(card(s.scene, { ...kv("GENT"), pose: "toast", expr: "soulage" }, v3(0.95, 0, 3.15), Math.PI / 2 + 0.35, s.cam, { tint: W }));
    jobs.push(card(s.scene, { ...kv("LADY"), pose: "toast", expr: "soulage" }, v3(2.3, 0, 3.15), -Math.PI / 2 - 0.35, s.cam, { tint: W }));
    await Promise.all(jobs);
    s.scene.add(new THREE.PointLight(new THREE.Color(1.0, 0.65, 0.35), 1.2, 4, 1.5).translateX(1.6).translateY(1.3).translateZ(2.8));
    sunFrom(s, v3(-0.3, 1, 0.4), v3(0, 0, 0), 16);
    finish(s, G_WARM, c.distanceTo(T), 1.4);
  },
  TEST(cv) {
    const s = stage(cv, NIGHT_OUT, 30); s.scene.background = new THREE.Color("#203050");
    ["SAILOR", "MAN", "WOMAN", "OFFICER"].forEach((k, i) => { place(s.scene, CAST[k], {}, (i - 1.5) * 0.8, 0, 0, Math.PI); place(s.scene, CAST[k], {}, (i - 1.5) * 0.8, 0, -2, 0); });
    sunFrom(s, v3(0.3, 1, 0.8), v3(0, 1, 0), 6); camAt(s, v3(0, 1.6, 7), v3(0, 1.2, -1)); finish(s, G_NIGHT, 7, 0.1);
  },
  // ---- P09: the two lookouts, from behind, the camera starts its orbit (a) and ends in profile (b) ----
  P09: async (cv, q) => {
    const s = stage(cv, NIGHT_OUT, 58);
    const { nest } = nestScene(s);
    const end = q.get("end") === "1";
    if (!end) camAt(s, NEST.clone().add(v3(-2.6, 2.55, -1.25)), NEST.clone().add(v3(1.6, 0.9, 0.15)));
    else camAt(s, NEST.clone().add(v3(2.5, 1.75, -0.9)), NEST.clone().add(v3(0, 1.35, 0.1)));
    nest.updateMatrixWorld(true);
    const tint: [number, number, number] = [0.72, 0.78, 1.0];
    await card(nest, { ...kv("SAILOR", { neck: "#8a3a34" }), pose: "rail", expr: "determine" }, v3(0.25, 0, 0.42), Math.PI / 2 - 0.15, s.cam, { tint });
    await card(nest, { ...kv("SAILOR", { torso: "#2e3446", sleeve: "#2e3446", hatCol: "#3a2f2a", moustache: "walrus", hairCol: "#4a3424" }), pose: "hug", expr: "inquiet" }, v3(0.15, 0, -0.45), Math.PI / 2 + 0.25, s.cam, { tint });
    puff(s.scene, NEST.clone().add(v3(0.75, 1.62, 0.36)), v3(0.6, 0.15, 0.05), 0.22, 6);
    puff(s.scene, NEST.clone().add(v3(0.62, 1.6, -0.36)), v3(0.6, 0.12, -0.2), 0.22, 6);
    finish(s, G_NIGHT, end ? 3.5 : 4, 0.6);
  },
};
