// Animated schema: interpolates the camera (cp, tp, fov) between two query strings and snapshots each frame.
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, qq, out, nfr] = process.argv; const N = Number(nfr); fs.mkdirSync(out, { recursive: true });
const [qa, qb] = qq.split("|").map((s) => new URLSearchParams(s));
const ease = (u) => u * u * (3 - 2 * u);
const b = await chromium.launch({ args: ["--no-sandbox"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (let f = 0; f < N; f++) {
  const u = ease(N > 1 ? f / (N - 1) : 0), q = new URLSearchParams(qa);
  for (const k of ["cp", "tp", "fov"]) { const A = (qa.get(k) ?? "").split(",").map(Number), B = (qb.get(k) ?? qa.get(k) ?? "").split(",").map(Number); if (qa.get(k)) q.set(k, A.map((v, i) => (v + (B[i] - v) * u).toFixed(3)).join(",")); }
  await p.goto("file://" + process.cwd() + "/../style2/schema.html?" + q.toString()); await p.waitForSelector("body[data-done]");
  await p.screenshot({ path: `${out}/${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
}
await b.close(); console.log("done", out, N);
