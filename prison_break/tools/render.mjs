// node render.mjs <out.mp4> [t0 t1] [--frames=list]  : renders the SVG shot list at 30 fps through Chromium -> ffmpeg
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "fs"; import { spawn } from "child_process";
const D = process.cwd(), FPS = 30;
const TM = JSON.parse(fs.readFileSync(process.env.TIMING ?? "../pbvo/timing.json", "utf8"));
const END = +(process.env.END ?? (TM[TM.length - 1].end + 3.2));
const JS = `const TIMING=${JSON.stringify(TM)}; const END=${END};\n` + ["char.js", "cast.js", "bg.js", "bg2.js", "engine.js", "shots.js"].map((f) => fs.readFileSync(f, "utf8")).join("\n");
const LL = D + "/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2";
fs.writeFileSync("render.html", `<html><head><style>@font-face{font-family:LL;src:url("file://${LL}")}body{margin:0;background:#000}</style></head><body><div id="v"></div><script>${JS}</script></body></html>`);
const args = process.argv.slice(2), out = args[0];
async function page(b) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto("file://" + D + "/render.html"); await p.evaluate(() => document.fonts.load("60px LL")); return p; }
const shot = (p, t) => p.evaluate((t) => { document.getElementById("v").innerHTML = frameSVG(t); }, t).then(() => p.screenshot({ type: "jpeg", quality: 92 }));
if (out.endsWith(".jpg")) { // single stills: node render.mjs still.jpg t1 t2 ...
  const b = await chromium.launch(); const p = await page(b);
  for (const t of args.slice(1)) fs.writeFileSync(out.replace(".jpg", `_${(+t).toFixed(2)}.jpg`), await shot(p, +t)); await b.close(); process.exit(0); }
const t0 = +(args[1] ?? 0), t1 = +(args[2] ?? END), N = Math.round((t1 - t0) * FPS), W = +(process.env.W ?? 4);
const b = await chromium.launch(); const per = Math.ceil(N / W); let done = 0;
await Promise.all(Array.from({ length: W }, async (_, w) => { const a = w * per, z = Math.min(N, a + per); if (a >= z) return;
  const p = await page(b), part = `${out}.part${w}.mp4`;
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", part], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = a; i < z; i++) { const buf = await shot(p, t0 + i / FPS); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r)); if (++done % 150 === 0) console.log(`${done}/${N}`); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); }));
await b.close();
fs.writeFileSync(out + ".list", Array.from({ length: W }, (_, w) => `${out}.part${w}.mp4`).filter((f) => fs.existsSync(f)).map((f) => `file '${D}/${f}'`).join("\n"));
await new Promise((r) => spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", out + ".list", "-c", "copy", out], { stdio: "inherit" }).on("close", r));
console.log("RENDERED", out, N);
