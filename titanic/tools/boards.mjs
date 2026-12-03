// Storyboard sheets: one image per shot, the real subtitle burned in at the shot's middle, timing + VO + camera note.
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs"; import { execSync } from "child_process";
const D = process.cwd(), F = D + "/../subs/node_modules/@fontsource/";
const plans = JSON.parse(execSync(`python3 -c "import sys,json;sys.path.insert(0,'../vo');from plans import PLANS,END;print(json.dumps([PLANS,END]))"`).toString());
const [P, END] = plans; const subs = JSON.parse(fs.readFileSync("../vo/subs.json", "utf8"));
const words = JSON.parse(fs.readFileSync("../vo/timing.json", "utf8")).flatMap((s) => s.words);
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const cells = P.map(([src, t0, title, note], i) => {
  const t1 = i + 1 < P.length ? P[i + 1][1] : END, mid = (t0 + t1) / 2;
  const vo = words.filter((w) => w[1] >= t0 - 0.02 && w[1] < t1 - 0.02).map((w) => w[0]).join(" ");
  // subtitle on screen at the middle of the shot (or the last one shown in it)
  let g = subs.filter((s) => s.start <= mid && mid < s.hide).pop() ?? subs.filter((s) => s.start >= t0 && s.start < t1)[0];
  let sub = "";
  if (g) { const tt = Math.max(mid, g.start); sub = g.words.map((w, k) => `<span class="${tt >= g.t[k] && (k === g.words.length - 1 || tt < g.t[k + 1]) ? "on" : ""}">${w}</span>`).join(" "); }
  return { n: i + 1, src, t0, t1, title, note, vo, sub };
});
const css = `@font-face{font-family:MB;src:url("file://${F}montserrat/files/montserrat-latin-900-normal.woff2")}
@font-face{font-family:MS;src:url("file://${F}montserrat/files/montserrat-latin-600-normal.woff2")}
@font-face{font-family:MX;src:url("file://${F}montserrat/files/montserrat-latin-800-normal.woff2")}
body{margin:0;background:#0d0f16;width:1760px;font-family:MS;color:#d9dce6}
.hd{padding:26px 40px 8px;font:28px MX;color:#fff;display:flex;justify-content:space-between;align-items:baseline}.hd small{font:18px MS;color:#8a90a6}
.grid{display:grid;grid-template-columns:repeat(4,410px);gap:26px 26px;padding:16px 40px 36px}
.c{background:#161a26;border-radius:14px;overflow:hidden}
.im{position:relative;width:410px;height:729px;overflow:hidden}
.fr{position:absolute;left:0;top:0;width:1080px;height:1920px;transform:scale(${410 / 1080});transform-origin:0 0;background-size:cover}
.sb{position:absolute;left:0;right:0;top:1180px;text-align:center;white-space:nowrap}
.g{display:inline-block;font:96px MB;color:#fff;text-shadow:0 0 5px #000,0 0 12px #000,0 0 30px rgba(0,0,0,.95),0 0 60px rgba(0,0,0,.75),0 10px 26px #000,0 5px 4px #000}
.g .on{color:#ffc83d}
.tag{position:absolute;left:12px;top:12px;background:rgba(0,0,0,.72);color:#fff;font:22px MX;padding:5px 12px;border-radius:9px}
.du{position:absolute;right:12px;top:12px;background:rgba(255,200,61,.92);color:#111;font:18px MX;padding:6px 10px;border-radius:9px}
.tx{padding:12px 16px 16px;font-size:15px;line-height:1.35}
.tt{font:18px MX;color:#fff;margin-bottom:5px}.tm{color:#ffc83d;font:15px MX;margin-bottom:6px}
.vo{color:#fff;font-style:italic;margin-bottom:6px}.nt{color:#9aa0b4}`;
const per = 12, sheets = Math.ceil(cells.length / per);
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1760, height: 1000 } });
fs.mkdirSync("out", { recursive: true });
for (let k = 0; k < sheets; k++) {
  const cs = cells.slice(k * per, (k + 1) * per);
  const html = `<html><head><style>${css}</style></head><body><div class="hd">24 heures avant · Titanic — découpage, planche ${k + 1}/${sheets}<small>plans ${cs[0].n}–${cs.at(-1).n} · ${fmt(cs[0].t0)} → ${fmt(cs.at(-1).t1)} · voix off v3</small></div><div class="grid">${cs.map((c) => `<div class="c"><div class="im"><div class="fr" style="background-image:url('file://${D}/fr/${String(c.n).padStart(2, "0")}.png')"><div class="sb"><div class="g" data-fit="1">${c.sub}</div></div></div><div class="tag">${c.n}</div><div class="du">${(c.t1 - c.t0).toFixed(1).replace(".", ",")} s</div></div>
<div class="tx"><div class="tt">${c.title}</div><div class="tm">${fmt(c.t0)} → ${fmt(c.t1)}</div><div class="vo">${c.vo ? "« " + c.vo + " »" : "— pas de voix —"}</div><div class="nt">${c.note}</div></div></div>`).join("")}</div></body></html>`;
  fs.writeFileSync("b.html", html); await p.goto("file://" + D + "/b.html"); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll(".g").forEach((el) => { el.style.fontSize = 96 * Math.min(1, 780 / el.scrollWidth) + "px"; }));
  await p.waitForTimeout(200);
  await p.screenshot({ path: `out/planche_${k + 1}.png`, fullPage: true });
  execSync(`ffmpeg -loglevel error -y -i out/planche_${k + 1}.png -q:v 3 out/planche_${k + 1}.jpg`);
}
fs.writeFileSync("out/cells.json", JSON.stringify(cells, null, 1));
await b.close(); console.log(sheets);
