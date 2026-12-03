// Animated schema: interpolates the camera (cp, tp, fov) between two query strings, plus timed reveals
// (fl flood, st steerage, gt gates, bt boats lit, cr crowd, ta tag alphas), and snapshots each frame.
// node schemafr.mjs '<qa>|<qb>' out N '{"fl":[t0,t1],"bt":[t0,t1,20],"ta":[[t0,t1],...]}' [first]
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, qq, out, nfr, kj, first] = process.argv; const N = Number(nfr), K = JSON.parse(kj || "{}"), F0 = Number(first ?? 0); fs.mkdirSync(out, { recursive: true });
const [qa, qb] = qq.split("|").map((s) => new URLSearchParams(s));
const ease = (u) => u * u * (3 - 2 * u), ramp = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
const b = await chromium.launch({ args: ["--no-sandbox"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (let f = F0; f < N; f++) {
  const u = ease(N > 1 ? f / (N - 1) : 0), t = f / 30, q = new URLSearchParams(qa);
  for (const k of ["cp", "tp", "fov"]) { const A = (qa.get(k) ?? "").split(",").map(Number), B = (qb.get(k) ?? qa.get(k) ?? "").split(",").map(Number); if (qa.get(k)) q.set(k, A.map((v, i) => (v + (B[i] - v) * u).toFixed(3)).join(",")); }
  for (const k of ["fl", "st", "gt", "cr"]) if (K[k]) q.set(k, ramp(t, K[k][0], K[k][1]).toFixed(4));
  if (K.bt) q.set("bt", (Math.min(1, Math.max(0, (t - K.bt[0]) / (K.bt[1] - K.bt[0]))) * K.bt[2]).toFixed(3));
  if (K.ta) q.set("ta", K.ta.map(([a, c, d, e]) => (ramp(t, a, c) * (d !== undefined ? 1 - ramp(t, d, e) : 1)).toFixed(3)).join(","));
  await p.goto("file://" + process.cwd() + "/../style2/schema.html?" + q.toString()); await p.waitForSelector("body[data-done]");
  await p.screenshot({ path: `${out}/${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
}
await b.close(); console.log("done", out, N);
