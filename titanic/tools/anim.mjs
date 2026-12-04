// Renders one animated shot: builds the scene once, then moves the camera per frame and re-renders.
// node anim.mjs <query> <outdir> <frames> '<move json>'
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, query, outdir, nfr, mv] = process.argv; const N = Number(nfr), move = JSON.parse(mv || "{}");
fs.mkdirSync(outdir, { recursive: true });
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files"] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on("pageerror", (e) => console.log("pageerror", e.message));
const load = async (q) => { await p.goto("file://" + process.cwd() + "/index.html?" + q); await p.waitForFunction(() => window.done, null, { timeout: 900000 }); const d = await p.evaluate(() => window.done); if (d !== "ok") { console.log(d); process.exit(1); } };
let endCam = null;
if (move.end) { await load(query + "&end=1"); endCam = await p.evaluate(() => { const c = window.__A.s.cam; return { p: c.position.toArray(), q: c.quaternion.toArray(), fov: c.fov }; }); }
await load(query);
await p.evaluate(({ move, endCam }) => {
  const A = window.__A, c = A.s.cam, THREE = c.position.constructor; // Vector3 class
  const P0 = c.position.clone(), Q0 = c.quaternion.clone(), F0 = c.fov;
  const Qc = Q0.constructor, Ec = c.rotation.constructor;
  const cards = [], unis = [];
  A.s.scene.traverse((o) => { if (o.isMesh && o.renderOrder === 1 && o.material && o.material.map) cards.push([o, o.position.y, Math.random() * 6.28, o.scale.y, o.position.x, o.position.z]); const u = o.material && o.material.uniforms; if (u && u.uTime) unis.push([u.uTime, u.uTime.value]); });
  const ease = (u) => move.ease === "linear" ? u : move.ease === "out" ? 1 - Math.pow(1 - u, 3) : move.ease === "in" ? u * u * u : u * u * (3 - 2 * u);
  const L = (k, e) => { const v = move[k]; return v ? v[0] + (v[1] - v[0]) * e : 0; };
  window.frameAt = async (u, t) => {
    const e = ease(u);
    if (endCam) { const ue = move.end[0] + (move.end[1] - move.end[0]) * e; c.position.copy(P0).lerp(new THREE(...endCam.p), ue); c.quaternion.copy(Q0).slerp(new Qc(...endCam.q), ue); c.fov = F0 + (endCam.fov - F0) * ue; }
    else { c.position.copy(P0); c.quaternion.copy(Q0); c.fov = F0; }
    // arc round a pivot at the focus distance
    const arc = L("arc", e); if (arc) { const fwd = new THREE(0, 0, -1).applyQuaternion(c.quaternion); const piv = c.position.clone().addScaledVector(fwd, A.focus); const q = new Qc().setFromAxisAngle(new THREE(0, 1, 0), arc * Math.PI / 180); c.position.sub(piv).applyQuaternion(q).add(piv); c.quaternion.premultiply(q); }
    c.translateZ(-L("dolly", e)); c.translateX(L("truck", e)); c.position.y += L("ped", e);
    c.rotateY(L("pan", e) * Math.PI / 180); c.rotateX(L("tilt", e) * Math.PI / 180); c.rotateZ(L("roll", e) * Math.PI / 180);
    if (move.shake) { const ts = t - (move.shakeAt ?? 0); if (ts > 0) { const k = move.shake * Math.exp(-ts * 6); c.rotateX(k * Math.sin(ts * 31)); c.rotateZ(0.6 * k * Math.sin(ts * 23)); } }
    let z = move.zoom ? move.zoom[0] + (move.zoom[1] - move.zoom[0]) * e : 1;
    // dz: [z0, z1, seconds]: a punchy pull-back at the start of the shot (ease-out), then a slow drift wider
    if (move.dz) { const [z0, z1, d] = move.dz, k = t >= d ? 1 : 1 - Math.pow(1 - t / d, 3); z *= (z0 + (z1 - z0) * k) * (1 - (move.drift ?? 0.04) * u); }
    c.fov = 2 * Math.atan(Math.tan(c.fov * Math.PI / 360) / z) * 180 / Math.PI;
    c.updateProjectionMatrix(); c.updateMatrixWorld();
    if (window.__tick) window.__tick(u, t + (move.t0 ?? 0), e);
    const cw = new THREE(); c.getWorldPosition(cw);
    for (const [m, y0, ph, sy, x0, z0] of cards) {
      const k = m.userData.kit, ex = k && k.look ? k.look.expr : "", jo = ex === "crie" || ex === "peur" ? 1 : ex === "inquiet" ? 0.5 : 0.15;
      if (!m.userData.noBob) { m.position.y = (m.userData.y0 ?? y0) + 0.006 * Math.sin(t * 2.4 + ph) + jo * 0.035 * Math.abs(Math.sin(t * 5.3 + ph * 2)); m.position.x = (m.userData.x0 ?? x0) + jo * 0.03 * Math.sin(t * 2.9 + ph * 3); m.position.z = (m.userData.z0 ?? z0) + jo * 0.03 * Math.sin(t * 2.3 + ph * 5); }
      m.scale.y = sy * (1 + 0.006 * Math.sin(t * 1.7 + ph * 1.3));
      // billboard: every frame the card turns to face the camera, so it is never seen edge-on
      const wp = new THREE(); m.getWorldPosition(wp); const pq = m.parent.getWorldQuaternion(new Qc()); const py = new Ec().setFromQuaternion(pq, "YXZ").y;
      m.rotation.y = Math.atan2(cw.x - wp.x, cw.z - wp.z) - py;
    }
    for (const [u, v0] of unis) u.value = v0 + t * (move.sea ?? 0.6);
    if (window.__actAll && move.act !== false) await window.__actAll(A.s.scene, t + (move.t0 ?? 0), c);
    A.render(); for (let i = 1; i < (move.rr ?? 1); i++) A.render();
  };
}, { move, endCam });
for (const f of (move.pick ?? Array.from({ length: move.frames ?? N }, (_, i) => i))) {
  const u = N > 1 ? f / (N - 1) : 0;
  await p.evaluate(([u, t]) => window.frameAt(u, t), [u, f / 30]);
  const url = await p.evaluate(() => document.getElementById("c").toDataURL("image/jpeg", 0.95));
  fs.writeFileSync(`${outdir}/${String(f).padStart(4, "0")}.jpg`, Buffer.from(url.split(",")[1], "base64"));
}
await b.close(); console.log("done", outdir, N);
