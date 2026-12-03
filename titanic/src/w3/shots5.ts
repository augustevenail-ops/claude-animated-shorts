// Second full pass: animated maps, the newspaper, real ship to hologram transitions, the new ending.
import { THREE, stage, finish, NIGHT_OUT, INTERIOR, G_NIGHT, G_WARM, sunFrom, lamp, lantern, box, cyl, rod, M, v3, glowSprite, rnd, canvasTex, Stage, NOINK, haze, planks } from "./env";
import { card, kv, variety } from "./cards";
import { nightSea } from "./sets";
import { buildTitanic, HULL_H, HALF } from "../ship";
import { lifeboat, berg } from "../hook3d";
import { GOLDEN } from "../common";
import { G_DAY } from "./env";
import { bergHQ } from "./ice";
import { ROUTE_TAGS } from "./shots4";

type Shot = (cv: HTMLCanvasElement, q: URLSearchParams) => void | Promise<void>;
type Tick = (u: number, t: number, e: number) => void;
const W = window as unknown as { __tick?: Tick };
const camAt = (s: Stage, p: THREE.Vector3, l: THREE.Vector3, roll = 0) => { s.cam.position.copy(p); s.cam.lookAt(l); if (roll) s.cam.rotateZ(roll); s.cam.updateMatrixWorld(); };
const num = (q: URLSearchParams, k: string, d: number[]) => (q.get(k) ? q.get(k)!.split(",").map(Number) : d);
const sm = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const T3 = (r: number, g: number, b: number): [number, number, number] => [r, g, b];
const lerpA = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);


const glowM = (r: number, g: number, b: number, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), transparent: op < 1, opacity: op, depthWrite: op >= 1 });
/** a plane carrying a canvas that is redrawn every frame */
function livePlane(wPx: number, hPx: number, wM: number, hM: number) {
  const cv = document.createElement("canvas"); cv.width = wPx; cv.height = hPx;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), new THREE.MeshBasicMaterial({ map: t, fog: false }));
  m.layers.set(NOINK); return { m, cv, g: cv.getContext("2d")!, t };
}
const pill = (c: CanvasRenderingContext2D, txt: string, x: number, y: number, al: number, col = "#fff", fs = 30) => {
  if (al <= 0) return; c.save(); c.globalAlpha = Math.min(1, al); const k = 0.7 + 0.3 * sm(al) + 0.08 * Math.sin(Math.min(1, al) * Math.PI); c.translate(x, y); c.scale(k, k);
  c.font = `800 ${fs}px Montserrat, Inter, Arial, sans-serif`; const w = c.measureText(txt).width + fs * 1.5, h = fs * 1.8;
  c.fillStyle = "rgba(8,10,22,0.94)"; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill(); c.stroke();
  c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 1); c.restore(); };
const ramp = (t: number, a: number, b: number) => sm((t - a) / (b - a));

// ---------- the route map with the line drawn progressively and the ports popping as it reaches them ----------
function routeSegs() {
  const pts: number[][] = [], marks: number[] = [];
  const push = (x: number, y: number) => pts.push([x, y]);
  push(880, 700); for (let i = 1; i <= 20; i++) { const t = i / 20; push(880 + 25 * t, 700 + 100 * t); } marks.push(pts.length - 1);
  for (let i = 1; i <= 40; i++) { const t = i / 40, a = 1 - t; push(a * a * 905 + 2 * a * t * 820 + t * t * 700, a * a * 800 + 2 * a * t * 720 + t * t * 640); } marks.push(pts.length - 1);
  for (let i = 1; i <= 120; i++) { const t = i / 120, a = 1 - t; push(a ** 3 * 700 + 3 * a * a * t * 540 + 3 * a * t * t * 330 + t ** 3 * 200, a ** 3 * 640 + 3 * a * a * t * 780 + 3 * a * t * t * 1080 + t ** 3 * 1300); } marks.push(pts.length - 1);
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, L, marks: [0, ...marks].map((i) => L[i] / L[L.length - 1]) };
}
export function routeMapLive() {
  const K = 1.1, X0 = -400, Y0 = -1300, Wd = 1880, Hd = 3800;
  const base = document.createElement("canvas"); base.width = Wd * K; base.height = Hd * K;
  { const c = base.getContext("2d")!; c.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K);
    c.fillStyle = "#060b22"; c.fillRect(X0, Y0, Wd, Hd);
    const g = c.createRadialGradient(540, 900, 0, 540, 900, 1400); g.addColorStop(0, "rgba(60,90,200,0.22)"); g.addColorStop(1, "rgba(60,90,200,0)"); c.fillStyle = g; c.fillRect(X0, Y0, Wd, Hd);
    c.strokeStyle = "rgba(143,166,255,0.08)"; c.lineWidth = 2;
    for (let x = -380; x < 1500; x += 110) { c.beginPath(); c.moveTo(x, Y0); c.quadraticCurveTo(x + 60, 960, x, Y0 + Hd); c.stroke(); }
    for (let y = -1240; y < 2500; y += 150) { c.beginPath(); c.moveTo(X0, y); c.quadraticCurveTo(540, y - 40, X0 + Wd, y); c.stroke(); }
    c.fillStyle = "rgba(44,62,128,0.95)"; c.strokeStyle = "rgba(160,185,255,0.6)"; c.lineWidth = 4;
    const land = (pts: number[][]) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], [px, py] = pts[i - 1]; c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } c.closePath(); c.fill(); c.stroke(); };
    land([[640, 560], [690, 520], [735, 590], [728, 680], [660, 705], [608, 650], [640, 560]]);
    land([[770, 300], [840, 180], [900, 120], [960, 220], [940, 330], [1010, 420], [1060, 560], [1080, 700], [990, 760], [900, 760], [860, 700], [800, 640], [760, 560], [790, 470], [770, 300]]);
    land([[1360, 600], [1200, 700], [1110, 770], [990, 820], [930, 860], [960, 960], [1040, 1080], [1000, 1220], [1060, 1400], [1360, 1500]]);
    land([[-280, 900], [-120, 960], [40, 1040], [150, 1160], [230, 1260], [210, 1380], [140, 1470], [160, 1600], [90, 1760], [40, 1950], [-60, 2200], [-280, 2420]]);
    // the whole route, very faint, so the eye knows where the light is going
    c.setLineDash([16, 14]); c.lineCap = "round"; c.strokeStyle = "rgba(245,185,66,0.16)"; c.lineWidth = 4; c.stroke(new Path2D("M880,700 L905,800 Q820,720 700,640 C540,780 330,1080 200,1300")); c.setLineDash([]); }
  const lp = livePlane(Wd * K, Hd * K, Wd / 100, Hd / 100); const c = lp.g;
  const R = routeSegs();
  const draw = (p: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.setTransform(K, 0, 0, K, -X0 * K, -Y0 * K);
    const Lp = p * R.L[R.L.length - 1]; let n = 0; while (n < R.pts.length - 1 && R.L[n + 1] <= Lp) n++;
    const pts = R.pts.slice(0, n + 1); if (n < R.pts.length - 1) { const a = R.pts[n], b = R.pts[n + 1], k = (Lp - R.L[n]) / (R.L[n + 1] - R.L[n]); pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    if (pts.length > 1) { const path = new Path2D(); path.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) path.lineTo(q[0], q[1]);
      c.save(); c.filter = "blur(8px)"; c.strokeStyle = "rgba(255,190,70,0.55)"; c.lineWidth = 14; c.lineCap = "round"; c.stroke(path); c.restore();
      c.setLineDash([16, 14]); c.lineCap = "round"; c.strokeStyle = "#ffc14d"; c.lineWidth = 6; c.stroke(path); c.setLineDash([]);
      const hd = pts[pts.length - 1]; const gg = c.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], 46); gg.addColorStop(0, "rgba(255,240,200,1)"); gg.addColorStop(0.3, "rgba(255,190,70,0.7)"); gg.addColorStop(1, "rgba(255,170,40,0)"); c.fillStyle = gg; c.fillRect(hd[0] - 46, hd[1] - 46, 92, 92); }
    ROUTE_TAGS.forEach(([x, y, txt, tx, ty], i) => { const al = sm((p - R.marks[i] + 0.002) / 0.07); if (al <= 0) return;
      c.save(); c.globalAlpha = al; c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (tx - x) * al, y + (ty - y) * al); c.stroke();
      c.fillStyle = "#f5b942"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + 8 * Math.sin(Math.min(1, al) * Math.PI), 0, 7); c.fill(); c.stroke(); c.restore();
      pill(c, txt, tx, ty, al, "#fff", 30); });
    lp.t.needsUpdate = true;
  };
  draw(0);
  lp.m.material = new THREE.MeshBasicMaterial({ map: lp.t, color: new THREE.Color(1.15, 1.15, 1.2), fog: false });
  lp.m.rotation.x = -Math.PI / 2; lp.m.position.set((X0 + Wd / 2) / 100 - 5.4, 0, (Y0 + Hd / 2) / 100 - 9.6);
  return { mesh: lp.m, draw };
}

// ---------- the ship in two pieces (clipping planes), lights that can flicker and die ----------
const BX = -25, BY = 10;
function piece(s: Stage, keep: "bow" | "stern", lights = 1) {
  s.renderer.localClippingEnabled = true;
  const ship = buildTitanic({ lights }), piv = new THREE.Group(); piv.add(ship); ship.position.set(-BX, -BY, 0);
  const local = keep === "bow" ? new THREE.Plane(v3(1, 0, 0), -BX) : new THREE.Plane(v3(-1, 0, 0), BX), world = new THREE.Plane();
  const em: [THREE.MeshLambertMaterial, number][] = [], bas: [THREE.MeshBasicMaterial, THREE.Color][] = [], spr: [THREE.SpriteMaterial, number][] = [], lts: [THREE.Light, number][] = [];
  ship.traverse((o) => {
    if ((o as THREE.Light).isLight) { lts.push([o as THREE.Light, (o as THREE.Light).intensity]); return; }
    const m = o as THREE.Mesh; if (!m.material) return;
    const conv = (mt: THREE.Material) => { const c = mt.clone(); c.clippingPlanes = [world]; c.clipShadows = true;
      const L = c as THREE.MeshLambertMaterial; if (L.emissive && (L.emissive.r + L.emissive.g + L.emissive.b) > 0) em.push([L, L.emissiveIntensity]);
      if ((c as THREE.SpriteMaterial).isSpriteMaterial) spr.push([c as THREE.SpriteMaterial, c.opacity]);
      else if ((c as THREE.MeshBasicMaterial).isMeshBasicMaterial) bas.push([c as THREE.MeshBasicMaterial, (c as THREE.MeshBasicMaterial).color.clone()]);
      return c; };
    m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material);
    m.layers.set(NOINK);
  });
  const upd = () => { piv.updateMatrixWorld(true); world.copy(local).applyMatrix4(ship.matrixWorld); };
  const light = (k: number) => { em.forEach(([m, b]) => (m.emissiveIntensity = b * k)); bas.forEach(([m, c]) => { const l = c.r + c.g + c.b; if (l > 1.2) m.color.copy(c).multiplyScalar(Math.max(0.04, k)); }); spr.forEach(([m, b]) => (m.opacity = b * k)); lts.forEach(([l, b]) => (l.intensity = b * k)); };
  s.scene.add(piv); upd();
  return { piv, ship, upd, light };
}
/** lights dying: a few hard flickers, then out */
const flick = (t: number, t0: number, t1: number) => t < t0 ? 1 : t > t1 ? 0 : (Math.sin(t * 61) > 0.1 ? 1 : 0.25) * (Math.sin(t * 23) > -0.5 ? 1 : 0.1) * (1 - 0.6 * (t - t0) / (t1 - t0));
async function boatOfPeople(s: Stage, pos: THREE.Vector3, yaw: number, n: number, seed: number, exprs: string[], poses: string[], tint: [number, number, number], lit = 1.6) {
  const b = lifeboat(); b.position.copy(pos); b.rotation.y = yaw; s.scene.add(b); lantern(b, v3(-3.6, 1.4, 0), lit, 14); b.updateMatrixWorld(true);
  const r = rnd(seed);
  for (let i = 0; i < n; i++) await card(b, { ...variety(1700 + seed * 10 + i, i % 3 ? "mid" : "poor"), pose: poses[Math.floor(r() * poses.length)], expr: exprs[Math.floor(r() * exprs.length)] }, v3(-3 + i * (6 / Math.max(1, n - 1)), 0.35, (r() - 0.5) * 1.1), yaw + Math.PI / 2, s.cam, { tint, sink: 0.55 });
  return b;
}

export const SHOTS5: Record<string, Shot> = {
  // ---- SX: the real ship at sea, camera on the same path as a schema shot (cp/tp/fov in ship metres) ----
  SX: async (cv, q) => {
    const fov = num(q, "fov", [36])[0], fov2 = num(q, "fov2", [fov])[0];
    const s = stage(cv, NIGHT_OUT, fov);
    const { ship } = nightSea(s, { seaTime: 4 });
    const yo = Number(q.get("yo") ?? 0);
    const cp = num(q, "cp", [-280, 170, 150]), tp = num(q, "tp", [8, 6, 0]), cp2 = num(q, "cp2", cp), tp2 = num(q, "tp2", tp);
    const set = (e: number) => { const c = lerpA(cp, cp2, e), t = lerpA(tp, tp2, e), f = fov + (fov2 - fov) * e;
      camAt(s, v3(c[0], c[1] + yo, c[2]), v3(t[0], t[1] + yo, t[2])); s.cam.fov = f; s.cam.updateProjectionMatrix(); };
    set(0); void ship;
    W.__tick = (u) => set(sm(u));
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 10, 0), 160);
    finish(s, G_NIGHT, Math.hypot(cp[0] - tp[0], cp[1] - tp[1], cp[2] - tp[2]), 0.3, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },
  // ---- P04L: the route map, the light running from Southampton to New York, each port lighting as it is reached ----
  P04L: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 52); s.scene.background = new THREE.Color("#02040e"); s.scene.fog = null;
    await document.fonts.load("800 30px Montserrat");
    const map = routeMapLive(); s.scene.add(map.mesh);
    const P = (px: number, py: number) => v3(px / 100 - 5.4, 0, py / 100 - 9.6);
    const R = routeSegs();
    const glows = ([[880, 700], [905, 800], [700, 640], [200, 1300]] as const).map(([x, y]) => { const g = glowSprite(P(x, y).setY(0.05), [0.6, 0.42, 0.15], 0.5); s.scene.add(g); return g; });
    camAt(s, v3(0.2, 13.5, 12), v3(0, 0, 0.6));
    const set = (u: number) => { const p = sm(Math.min(1, u / 0.86)) ; map.draw(p); glows.forEach((g, i) => { g.material.opacity = sm((p - R.marks[i]) / 0.07); }); };
    set(0); W.__tick = (u) => set(u);
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 0, 0), 12);
    finish(s, G_NIGHT, 17, 0.5, { fadeNear: 30, fadeFar: 60 });
  },

  // ---- PM2: the North Atlantic off Newfoundland, centred: the Titanic's light moves west, five ships send their warnings,
  //      then the ice field lights up across the route ahead ----
  PM2: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 46); s.scene.background = new THREE.Color("#02040e"); s.scene.fog = null;
    await document.fonts.load("800 30px Montserrat"); await document.fonts.load("600 24px Oswald");
    const ZM = 0.76, Wp = 1600, Hp = 2600, K = 1.25, lp = livePlane(Wp * K, Hp * K, Wp / 100, Hp / 100), c = lp.g;
    lp.m.rotation.x = -Math.PI / 2; s.scene.add(lp.m);
    // map coordinates: x 0..1600 (west to east), y 0..2600 (north to south); the frame centre is (800,1300)
    const base = document.createElement("canvas"); base.width = Wp * K; base.height = Hp * K;
    const r = rnd(11);
    { const b = base.getContext("2d")!; b.scale(K, K);
      const bg = b.createRadialGradient(800, 1250, 50, 800, 1300, 1500); bg.addColorStop(0, "#14245e"); bg.addColorStop(0.5, "#0a1440"); bg.addColorStop(1, "#030616"); b.fillStyle = bg; b.fillRect(0, 0, Wp, Hp);
      // graticule with real degrees: the collision happened at 41°46'N 50°14'W
      b.strokeStyle = "rgba(150,175,255,0.13)"; b.lineWidth = 2; b.font = "600 22px Oswald, Inter"; b.fillStyle = "rgba(170,190,255,0.45)";
      b.translate(800, 1300); b.scale(ZM, ZM); b.translate(-840, -1260);
      for (let i = -3; i < 13; i++) { const x = 100 + i * 180; b.beginPath(); b.moveTo(x, -1200); b.lineTo(x, Hp + 1200); b.stroke(); b.fillText(`${56 - i * 2}°O`, x + 8, 840); }
      for (let i = -6; i < 18; i++) { const y = 200 + i * 200; b.beginPath(); b.moveTo(-1200, y); b.lineTo(Wp + 1200, y); b.stroke(); b.fillText(`${48 - i}°N`, 108, y - 8); }
      // Newfoundland and Nova Scotia to the north-west
      b.fillStyle = "rgba(44,62,128,0.95)"; b.strokeStyle = "rgba(160,185,255,0.6)"; b.lineWidth = 4;
      const land = (pts: number[][]) => { b.beginPath(); b.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], [px, py] = pts[i - 1]; b.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } b.closePath(); b.fill(); b.stroke(); };
      land([[-900, -500], [700, -500], [700, -50], [760, 120], [720, 260], [640, 380], [600, 560], [520, 720], [430, 640], [360, 760], [250, 700], [160, 560], [60, 520], [-900, 560]]);
      land([[-900, 1000], [60, 1000], [130, 1060], [80, 1180], [-900, 1300]]);
      b.font = "600 26px Oswald, Inter"; b.fillStyle = "rgba(190,205,255,0.7)"; b.font = "600 40px Oswald, Inter"; b.fillText("TERRE-NEUVE", 150, 420); }
    // the route: from Europe (east, right) to New York (west, bottom left), with the corner where the Titanic turned west
    const route = [[1700, 1000], [1300, 1130], [1060, 1200], [700, 1300], [300, 1410], [-100, 1520]];
    const at = (k: number) => { let L = 0; const seg: number[] = []; for (let i = 1; i < route.length; i++) { seg.push(Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1])); L += seg[i - 1]; }
      let d = k * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const a = route[i], b = route[i + 1], u = d / seg[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } d -= seg[i]; } return route[route.length - 1]; };
    const SHIPS = [[1120, 930, 0.05], [560, 1010, 0.25], [1130, 1560, 0.42], [430, 1450, 0.58], [800, 1640, 0.72]];
    const ICE = Array.from({ length: 90 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return [720 + Math.cos(a) * d * 270, 1310 + Math.sin(a) * d * 140, r()]; });
    const draw = (t: number) => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.setTransform(K, 0, 0, K, 0, 0); c.translate(800, 1300); c.scale(ZM, ZM); c.translate(-840, -1260);
      const pr = new Path2D(); pr.moveTo(route[0][0], route[0][1]); for (const q of route.slice(1)) pr.lineTo(q[0], q[1]);
      c.setLineDash([16, 14]); c.lineCap = "round"; c.strokeStyle = "rgba(245,185,66,0.35)"; c.lineWidth = 5; c.stroke(pr); c.setLineDash([]);
      const k = 0.31 + 0.035 * t, me = at(k);
      const done = new Path2D(); done.moveTo(route[0][0], route[0][1]); for (const q of route.slice(1)) { if (q[0] < me[0]) break; done.lineTo(q[0], q[1]); } done.lineTo(me[0], me[1]);
      c.save(); c.filter = "blur(8px)"; c.strokeStyle = "rgba(255,190,70,0.6)"; c.lineWidth = 14; c.stroke(done); c.restore(); c.strokeStyle = "#ffc14d"; c.lineWidth = 6; c.stroke(done);
      // the warning ships: a dot, radio rings, a pulse running to the Titanic
      for (const [x, y, t0] of SHIPS) { const a = ramp(t, t0, t0 + 0.15); if (a <= 0) continue;
        for (let j = 0; j < 3; j++) { const ph = ((t - t0) * 1.6 + j / 3) % 1; c.strokeStyle = `rgba(255,220,140,${(1 - ph) * 0.8 * a})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 14 + ph * 110, 0, 7); c.stroke(); }
        const pu = Math.min(1, Math.max(0, (t - t0 - 0.05) / 0.35)); if (pu > 0 && pu < 1) { const px = x + (me[0] - x) * pu, py = y + (me[1] - y) * pu; c.strokeStyle = `rgba(255,255,255,${0.5 * a})`; c.lineWidth = 2; c.setLineDash([6, 10]); c.beginPath(); c.moveTo(x, y); c.lineTo(px, py); c.stroke(); c.setLineDash([]);
          const g = c.createRadialGradient(px, py, 0, px, py, 26); g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(px - 26, py - 26, 52, 52); }
        const g = c.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.35, `rgba(200,215,255,${0.6 * a})`); g.addColorStop(1, "rgba(150,170,255,0)"); c.fillStyle = g; c.fillRect(x - 40, y - 40, 80, 80); }
      // the ice field across the route ahead
      const zi = ramp(t, 0.95, 1.35);
      if (zi > 0) { const zg = c.createRadialGradient(720, 1310, 20, 720, 1310, 320); zg.addColorStop(0, `rgba(90,200,255,${0.38 * zi})`); zg.addColorStop(1, "rgba(90,200,255,0)");
        c.save(); c.translate(720, 1310); c.scale(1, 0.52); c.translate(-720, -1310); c.fillStyle = zg; c.beginPath(); c.arc(720, 1310, 320, 0, 7); c.fill();
        c.setLineDash([14, 12]); c.strokeStyle = `rgba(150,225,255,${0.9 * zi})`; c.lineWidth = 4; c.beginPath(); c.arc(720, 1310, 290 * (0.9 + 0.1 * zi), 0, 7); c.stroke(); c.setLineDash([]); c.restore();
        ICE.forEach(([x, y, d]) => { const a = ramp(t, 0.95 + d * 0.35, 1.05 + d * 0.35); if (a <= 0) return; const sz = 7 + 7 * d; c.fillStyle = `rgba(235,248,255,${a})`; c.beginPath(); c.moveTo(x, y - sz * 1.3); c.lineTo(x + sz, y + sz * 0.6); c.lineTo(x - sz, y + sz * 0.6); c.closePath(); c.fill(); }); }
      // the Titanic, gold, with its name
      const tg = c.createRadialGradient(me[0], me[1], 0, me[0], me[1], 60); tg.addColorStop(0, "rgba(255,245,210,1)"); tg.addColorStop(0.3, "rgba(255,190,70,0.8)"); tg.addColorStop(1, "rgba(255,170,40,0)"); c.fillStyle = tg; c.fillRect(me[0] - 60, me[1] - 60, 120, 120);
      c.setTransform(K, 0, 0, K, 0, 0); const X = (x: number) => 800 + (x - 840) * ZM, Y = (y: number) => 1300 + (y - 1260) * ZM;
      pill(c, "TITANIC", X(me[0]) + 10, Y(me[1]) - 70, ramp(t, 0, 0.2), "#ffc83d", 28);
      pill(c, "ZONE DES GLACES", 805, Y(1310) + 330, ramp(t, 1.15, 1.4), "#9fe2ff", 34);
      lp.t.needsUpdate = true;
    };
    draw(0); W.__tick = (u, t) => draw(t);
    camAt(s, v3(0, 10.8, 3.4), v3(0, 0, 0.35));
    finish(s, G_NIGHT, 16, 0.4, { fadeNear: 30, fadeFar: 60 });
  },

  // ---- NEWS: a French evening paper of Sunday 14 April 1912 on a table under a lamp: "UNE NUIT SANS LUNE" ----
  NEWS: async (cv) => {
    const s = stage(cv, INTERIOR, 40); s.scene.background = new THREE.Color("#0a0604"); s.scene.fog = null;
    for (const f of ["400 40px Fraktur", "400 30px OldStd", "700 30px OldStd", "italic 400 30px OldStd", "900 60px Playfair", "700 40px Caslon"]) await document.fonts.load(f);
    const tbl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), M("#ffffff", { map: planks("#5a3622", "#2e1a10", 10, [2, 2], 9) })); tbl.rotation.x = -Math.PI / 2; tbl.receiveShadow = true; s.scene.add(tbl);
    const PW = 1600, PH = 2300;
    const np = canvasTex(PW, PH, (c) => {
      c.fillStyle = "#e9dfc6"; c.fillRect(0, 0, PW, PH);
      const rr = rnd(4); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${90 + rr() * 60},${70 + rr() * 40},${40},${0.03 + rr() * 0.05})`; c.fillRect(rr() * PW, rr() * PH, 1 + rr() * 5, 1 + rr() * 5); }
      const ink = "#1d1712"; c.fillStyle = ink; c.strokeStyle = ink; c.textAlign = "center"; c.textBaseline = "alphabetic";
      c.font = "400 190px Fraktur"; c.fillText("Le Petit Courrier", PW / 2, 230);
      c.lineWidth = 5; c.beginPath(); c.moveTo(60, 280); c.lineTo(PW - 60, 280); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(60, 292); c.lineTo(PW - 60, 292); c.stroke();
      c.font = "700 34px OldStd"; c.textAlign = "left"; c.fillText("DIMANCHE 14 AVRIL 1912", 70, 340); c.textAlign = "right"; c.fillText("5 CENTIMES", PW - 70, 340); c.textAlign = "center"; c.font = "italic 400 30px OldStd"; c.fillText("Journal quotidien du soir — Édition de Paris", PW / 2, 340);
      c.lineWidth = 2; c.beginPath(); c.moveTo(60, 365); c.lineTo(PW - 60, 365); c.stroke();
      c.font = "900 168px Playfair"; c.fillText("UNE NUIT", PW / 2, 545); c.fillText("SANS LUNE", PW / 2, 715);
      c.font = "italic 400 50px OldStd"; c.fillText("sur l'Atlantique Nord", PW / 2, 790);
      c.lineWidth = 3; c.beginPath(); c.moveTo(380, 825); c.lineTo(PW - 380, 825); c.stroke();
      c.font = "700 46px Caslon"; c.fillText("Ciel pur, mer d'huile : le paquebot « Titanic »", PW / 2, 890); c.fillText("file à toute vapeur vers New-York", PW / 2, 945);
      // the engraving: the ship at night, in hatched ink
      const ex = 240, ey = 990, ew = PW - 480, eh = 560; c.lineWidth = 4; c.strokeRect(ex, ey, ew, eh); c.save(); c.beginPath(); c.rect(ex, ey, ew, eh); c.clip();
      c.fillStyle = "#d8ccb0"; c.fillRect(ex, ey, ew, eh); c.strokeStyle = "rgba(29,23,18,0.55)"; c.lineWidth = 2; for (let y = ey + 6; y < ey + eh * 0.62; y += 7) { c.beginPath(); c.moveTo(ex, y); c.lineTo(ex + ew, y); c.stroke(); }
      for (let i = 0; i < 60; i++) { c.fillStyle = "#efe6cf"; c.beginPath(); c.arc(ex + rr() * ew, ey + rr() * eh * 0.5, 1.5 + rr() * 2, 0, 7); c.fill(); }
      c.fillStyle = ink; const wy = ey + eh * 0.72, sx0 = ex + 110, sx1 = ex + ew - 90;
      c.beginPath(); c.moveTo(sx0, wy - 70); c.lineTo(sx1, wy - 92); c.lineTo(sx1 - 60, wy + 10); c.lineTo(sx0 + 30, wy + 10); c.closePath(); c.fill();
      c.fillRect(sx0 + 120, wy - 118, sx1 - sx0 - 300, 40);
      for (let i = 0; i < 4; i++) { const fx = sx0 + 230 + i * 150; c.beginPath(); c.moveTo(fx, wy - 115); c.lineTo(fx + 28, wy - 250); c.lineTo(fx + 82, wy - 250); c.lineTo(fx + 60, wy - 115); c.closePath(); c.fill(); }
      c.fillStyle = "#f1e1a8"; for (let i = 0; i < 46; i++) c.fillRect(sx0 + 60 + i * 21, wy - 50 - i * 0.4, 6, 6);
      c.strokeStyle = "rgba(29,23,18,0.7)"; c.lineWidth = 3; for (let y = wy + 22; y < ey + eh; y += 12) { c.beginPath(); for (let x = ex; x <= ex + ew; x += 20) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); c.stroke(); }
      c.restore(); c.fillStyle = ink; c.font = "italic 400 30px OldStd"; c.fillText("Le « Titanic », plus grand navire du monde, en route pour sa première traversée.", PW / 2, ey + eh + 46);
      // columns of small text
      const words = "Le temps est d'une clarté remarquable et la mer parfaitement calme sur toute la route des grands paquebots. Aucune lune ne se lèvera avant l'aube : les vigies ne verront que les étoiles. Les passagers de première classe dînent au salon tandis que les émigrants gagnent leurs couchettes. Le commandant Smith maintient l'allure. On signale des glaces flottantes au large de Terre-Neuve. La traversée doit s'achever mercredi à New-York.".split(" ");
      c.textAlign = "left"; c.font = "400 26px OldStd"; const col = (x0: number, y0: number, w: number, lines: number, o: number) => { let i = o, y = y0; for (let l = 0; l < lines; l++) { let line = ""; while (true) { const wd = words[i % words.length]; if (c.measureText(line + wd + " ").width > w) break; line += wd + " "; i++; } c.fillText(line, x0, y); y += 33; } };
      const cy0 = ey + eh + 110; c.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) { const x0 = 70 + k * 370; c.font = "700 30px OldStd"; c.fillText(["DERNIÈRE HEURE", "LA MÉTÉO", "À BORD", "DÉPÊCHES"][k], x0, cy0); c.font = "400 26px OldStd"; col(x0, cy0 + 44, 340, 18, k * 13); if (k) { c.beginPath(); c.moveTo(x0 - 15, cy0 - 30); c.lineTo(x0 - 15, PH - 60); c.stroke(); } }
      // the moon box: phases of the week with tonight's empty disc
      const bx = PW - 420, by = 380; void bx; void by;
    }, [1, 1]);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.3, 24, 24), M("#e8e4da", { map: np }));
    { const pp = paper.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, 0.025 * Math.sin((x + 0.8) * 2.2) + 0.03 * Math.max(0, (x - 0.5)) ** 2 * 8 + 0.01 * Math.sin(y * 3)); } paper.geometry.computeVertexNormals(); }
    paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.06; paper.position.y = 0.01; paper.receiveShadow = true; s.scene.add(paper);
    // a cup of coffee, a pair of spectacles and a pocket watch, warm lamp light from the left
    const cup = new THREE.Group(); cyl(cup, 0.075, 0.06, 0.12, M("#f2eee6"), 0, 0.06, 0, 24); cyl(cup, 0.065, 0.065, 0.005, M("#2a1608"), 0, 0.115, 0, 24); cyl(cup, 0.14, 0.14, 0.012, M("#f2eee6"), 0, 0.006, 0, 24); cup.position.set(1.05, 0, -0.55); s.scene.add(cup);
    const wt = new THREE.Group(); cyl(wt, 0.07, 0.07, 0.02, M("#c9a24a"), 0, 0.01, 0, 28); cyl(wt, 0.06, 0.06, 0.004, M("#f4f0e4"), 0, 0.022, 0, 28); wt.position.set(-1.0, 0, 0.75); s.scene.add(wt);
    lamp(s.scene, v3(-1.4, 1.3, -0.9), [1.6, 1.45, 1.2], 0.8, 6, 0, 0.0);
    s.scene.add(new THREE.AmbientLight(new THREE.Color(0.35, 0.25, 0.2), 0.5));
    const A = v3(-0.3, 1.15, -0.2), At = v3(-0.3, 0, -0.85), B = v3(0.0, 2.05, 0.95), Bt = v3(0, 0, -0.42);
    const set = (e: number) => { camAt(s, A.clone().lerp(B, e), At.clone().lerp(Bt, e), 0.05 * (1 - e)); };
    set(0); W.__tick = (u) => set(sm(Math.min(1, u * 1.08)));
    sunFrom(s, v3(-0.5, 1, -0.3), v3(0, 0, 0), 2);
    finish(s, { ...G_WARM, sat: [0.8, 0.85, 0.85] }, 1.5, 0.35);
  },

  // ---- E1: "Trois heures plus tard": seen from a lifeboat, the stern climbs, the lights flicker and die, the hull breaks ----
  E1: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 34);
    nightSea(s, { ship: false, seaTime: 6 });
    const bow = piece(s, "bow"), st = piece(s, "stern");
    const c = v3(-230, 5, 330); camAt(s, c, v3(-70, 34, 0));
    await boatOfPeople(s, v3(-250, -0.3, 270), 0.25, 5, 1, ["peur", "inquiet", "crie"], ["stand", "stand", "point"], T3(0.5, 0.55, 0.8), 1.4);
    const sparks: THREE.Sprite[] = []; const r = rnd(8);
    for (let i = 0; i < 26; i++) { const g = glowSprite(v3(0, 0, 0), [1.6, 0.9, 0.4], 0.8 + r() * 2.2); g.userData.v = v3((r() - 0.5) * 12, 4 + r() * 14, (r() - 0.5) * 10); g.material.opacity = 0; s.scene.add(g); sparks.push(g); }
    const set = (t: number) => {
      const tb = 1.0, a0 = -0.3 - 0.08 * Math.min(t, tb) / tb;
      const k = flick(t, 0.35, 0.85); bow.light(k); st.light(k);
      if (t < tb) { bow.piv.rotation.z = a0; st.piv.rotation.z = a0; bow.piv.position.set(0, 1.5, 0); st.piv.position.set(0, 1.5, 0); }
      else { const u = sm((t - tb) / 0.75); bow.piv.rotation.z = a0 - 0.35 * u; bow.piv.position.set(6 * u, 1.5 - 14 * u, 0); st.piv.rotation.z = a0 + 0.16 * u; st.piv.position.set(-3 * u, 1.5 - 3 * u, 0); }
      bow.upd(); st.upd();
      sparks.forEach((g, i) => { const tt = t - tb - (i % 5) * 0.03; if (tt < 0) { g.material.opacity = 0; return; } const v = g.userData.v as THREE.Vector3; g.position.set(v.x * tt, 2 + v.y * tt - 9 * tt * tt, v.z * tt); g.material.opacity = Math.max(0, 1 - tt * 1.3); });
    };
    set(0); W.__tick = (u, t) => set(t);
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 10, 0), 160);
    finish(s, G_NIGHT, 330, 0.5, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },

  // ---- E2: "disparaît dans l'Atlantique Nord": the stern stands straight up, black against the stars, and slides under ----
  E2: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 40);
    nightSea(s, { ship: false, seaTime: 7 });
    const st = piece(s, "stern", 0); st.light(0);
    const c = v3(-40, 2.4, 190); camAt(s, c, v3(-10, 42, 0));
    await boatOfPeople(s, v3(-36, -0.3, 168), -0.15, 6, 2, ["peur", "triste", "crie", "inquiet"], ["stand", "hug", "point", "stand"], T3(0.45, 0.5, 0.75), 1.6);
    const r = rnd(3), foams: THREE.Mesh[] = [];
    for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(2 + r() * 6, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 0.7, 0.95), transparent: true, opacity: 0, depthWrite: false })); f.position.set((r() - 0.5) * 30, 0.3, (r() - 0.5) * 26); f.layers.set(NOINK); s.scene.add(f); foams.push(f); }
    const set = (t: number, u: number) => { const e = u * u * (1.2 - 0.2 * u);
      st.piv.rotation.z = -1.25 - 0.27 * sm(u * 1.4); st.piv.position.set(0, -38 - 78 * e, 0); st.upd();
      foams.forEach((f, i) => { f.material.opacity = 0.35 * sm(u * 3) * (0.6 + 0.4 * Math.sin(t * 3 + i)); f.scale.setScalar(1 + u * 1.5); }); };
    set(0, 0); W.__tick = (u, t) => set(t, u);
    sunFrom(s, v3(0.3, 1, 0.5), v3(0, 10, 0), 160);
    finish(s, G_NIGHT, 190, 0.6, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },

  // ---- E3: "emportant plus de 1 500 personnes avec lui": under the surface, the bow sinks into the blue, rays from above ----
  E3: async (cv) => {
    const s = stage(cv, NIGHT_OUT, 44);
    const deep = new THREE.Color("#0a4a70"); s.scene.background = deep; s.scene.fog = new THREE.FogExp2(new THREE.Color("#1a7aa8"), 0.0045);
    s.sun.color.set("#aef0ff"); s.sun.intensity = 3.2;
    s.scene.add(new THREE.HemisphereLight(new THREE.Color("#7fe0ff"), new THREE.Color("#0a3450"), 2.2));
    const bow = piece(s, "bow", 0); bow.light(0);
    // rays: tall additive planes hanging from the surface
    const rayT = canvasTex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(180,240,255,0.9)"); g.addColorStop(1, "rgba(180,240,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 256); const h = c.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)"); c.globalCompositeOperation = "destination-out"; c.fillStyle = h; c.fillRect(0, 0, 64, 256); });
    const rays: THREE.Mesh[] = []; const r = rnd(21);
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(8 + r() * 14, 220), new THREE.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0.12 + r() * 0.12, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(-120 + r() * 240, -60, -60 + r() * 120); m.rotation.z = 0.18; m.layers.set(NOINK); s.scene.add(m); rays.push(m); }
    // bubbles and snow
    const bub: THREE.Sprite[] = []; for (let i = 0; i < 160; i++) { const g = glowSprite(v3(0, 0, 0), [0.6, 0.9, 1.1], 0.4 + r() * 1.4); g.userData.p = v3(BX + 10 + r() * 140, -4 + r() * 16, (r() - 0.5) * 30); g.userData.v = 3 + r() * 8; s.scene.add(g); bub.push(g); }
    const snowG = new THREE.BufferGeometry(); const sp: number[] = []; for (let i = 0; i < 2500; i++) sp.push((r() - 0.5) * 500, -250 + r() * 260, (r() - 0.5) * 400);
    snowG.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const snow = new THREE.Points(snowG, new THREE.PointsMaterial({ color: new THREE.Color(0.55, 0.8, 0.95), size: 0.5, transparent: true, opacity: 0.7, depthWrite: false })); snow.layers.set(NOINK); s.scene.add(snow);
    // a few things falling with it: deck chairs and crates
    const deb: THREE.Mesh[] = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1 + r() * 2, 0.3, 0.8 + r()), M("#6a5038")); d.userData.p = v3(-20 + r() * 140, 10 + r() * 30, -25 + r() * 50); d.userData.w = r() * 3; s.scene.add(d); deb.push(d); }
    const set = (t: number, u: number) => {
      const y = -30 - 44 * u - 6 * u * u; bow.piv.rotation.z = -0.42 - 0.12 * u; bow.piv.rotation.y = 0.12; bow.piv.position.set(10 * u, y, 0); bow.upd();
      const tgt = v3(40 + 8 * u, y - 6, 0); camAt(s, v3(120 - 20 * u, y + 34 - 10 * u, 165 - 25 * u), tgt);
      rays.forEach((m, i) => { m.position.y = y + 40; m.material.opacity = (0.1 + 0.08 * Math.sin(t * 1.3 + i * 2.1)) * (1 - 0.4 * u); m.lookAt(s.cam.position.x, m.position.y, s.cam.position.z); m.rotateZ(0.2); });
      bub.forEach((g) => { const p = g.userData.p as THREE.Vector3; const l = bow.ship.localToWorld(p.clone()); g.position.set(l.x, l.y + ((t * g.userData.v) % 30), l.z); g.material.opacity = 0.8; });
      deb.forEach((d) => { const p = d.userData.p as THREE.Vector3; d.position.set(p.x, y + p.y - 6 * t, p.z); d.rotation.set(t * d.userData.w, t * 0.7, 0.4 * t); });
      snow.position.y = 6 * t;
      s.scene.fog = new THREE.FogExp2(new THREE.Color("#1a7aa8").lerp(new THREE.Color("#06304c"), 0.7 * u), 0.0045 + 0.003 * u); s.scene.background = new THREE.Color("#126b98").lerp(new THREE.Color("#04223a"), 0.7 * u);
    };
    set(0, 0); W.__tick = (u, t) => set(t, u);
    s.sun.position.set(30, 200, 60); s.sun.target.position.set(40, -50, 0);
    finish(s, G_NIGHT, 140, 0.8, { fadeNear: 900, fadeFar: 2000, distFar: 600 });
  },

  // ---- E4: dawn: pink and gold over the ice, the lifeboats on a still sea, the rescue ship coming over the horizon ----
  E4: async (cv) => {
    const s = stage(cv, GOLDEN, 40); s.scene.fog = new THREE.Fog(new THREE.Color("#e7a08a"), 300, 2400);
    const skyT = canvasTex(8, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1f2457"); g.addColorStop(0.3, "#4b3a7a"); g.addColorStop(0.42, "#a8587a"); g.addColorStop(0.48, "#f08a6a"); g.addColorStop(0.5, "#ffc27a"); g.addColorStop(0.52, "#f3a27a"); g.addColorStop(1, "#5a3a6a"); c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })); sky.layers.set(NOINK); s.scene.add(sky);
    s.scene.add(glowSprite(v3(-2600, 40, -3000), [2.4, 1.6, 0.9], 900)); s.scene.add(glowSprite(v3(-2600, 30, -3000), [2.4, 2.0, 1.4], 160));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshBasicMaterial({ color: 0xffffff, map: canvasTex(1024, 1024, (c) => { const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#f2a080"); g.addColorStop(0.5, "#7a5a8a"); g.addColorStop(1, "#24305a"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); const rr = rnd(5); for (let i = 0; i < 2400; i++) { const y = rr() * 1024, k = 1 - y / 1024; c.fillStyle = `rgba(255,${200 + rr() * 40},${150 + rr() * 50},${0.08 + 0.3 * k * rr()})`; c.fillRect(rr() * 1024, y, 6 + rr() * 40 * k, 1 + 2 * k); } }) }));
    sea.rotation.x = -Math.PI / 2; sea.layers.set(NOINK); s.scene.add(sea);
    // the sun's path on the water
    for (let i = 0; i < 70; i++) { const d = 60 + i * 40, x = -2600 * d / 3990, z = -3000 * d / 3990; const g = glowSprite(v3(x + (Math.random() - 0.5) * (10 + i * 2), 0.4, z), [1.4, 0.9, 0.55], 6 + i * 1.5); g.material.opacity = 0.35; s.scene.add(g); }
    const bergs: [number, number, number, number][] = [[-500, -900, 70, 50], [300, -1300, 110, 70], [-1100, -1600, 160, 90], [700, -700, 45, 30], [-200, -420, 26, 18]];
    bergs.forEach(([x, z, R, Hh], i) => { const b = berg(31 + i, R, Hh); b.position.set(x, 0, z); b.rotation.y = i; s.scene.add(b); });
    // the rescue ship: black hull, white houses, one red funnel with a black top
    const cs = new THREE.Group(); box(cs, 160, 12, 18, M("#15161c"), 0, 4, 0); box(cs, 80, 7, 14, M("#efe6da"), -10, 13.5, 0); cyl(cs, 4, 4, 22, M("#c8502a"), -5, 28, 0, 16); cyl(cs, 4.05, 4.05, 6, M("#141414"), -5, 37, 0, 16);
    rod(cs, v3(50, 10, 0), v3(50, 48, 0), 0.6, M("#2a2a2a")); rod(cs, v3(-60, 10, 0), v3(-60, 44, 0), 0.6, M("#2a2a2a"));
    cs.position.set(-1450, 0, -2100); cs.rotation.y = 0.5; s.scene.add(cs); for (let i = 0; i < 8; i++) s.scene.add(glowSprite(v3(-1450 - 5 + i * 3, 46 + i * 7, -2100 - i * 6), [0.75, 0.6, 0.62], 22 + i * 6));
    const tint = T3(1.0, 0.82, 0.78);
    await boatOfPeople(s, v3(4, -0.3, -16), 0.9, 7, 4, ["soulage", "triste", "inquiet", "soulage"], ["help", "bell", "hug", "stand", "help"], tint, 0.5);
    await boatOfPeople(s, v3(-60, -0.3, -110), 0.4, 6, 5, ["soulage", "triste"], ["help", "stand", "hug"], tint, 0.5);
    await boatOfPeople(s, v3(70, -0.3, -170), -0.3, 6, 6, ["triste", "soulage"], ["stand", "hug", "help"], tint, 0.5);
    const set = (u: number) => camAt(s, v3(26 - 10 * u, 2.2 + 3.5 * u, 22 - 10 * u), v3(-140, 30 + 6 * u, -260));
    set(0); W.__tick = (u) => set(sm(u));
    sunFrom(s, v3(-0.6, 0.25, -0.7), v3(0, 0, -100), 300);
    finish(s, G_WARM, 30, 0.5, { fadeNear: 600, fadeFar: 2400 });
  },

};
