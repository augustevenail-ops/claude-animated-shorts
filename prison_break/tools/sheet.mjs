// Character sheet + one mock frame for the Prison Break pilot. node sheet.mjs -> out/sheet.png, out/frame.png
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "fs";
const D = process.cwd(), CH = fs.readFileSync(D + "/char.js", "utf8");
const F = process.env.MONTSERRAT_900 ?? "montserrat-latin-900-normal.woff2";
const MICHAEL = { hair: "buzz", hairCol: "#3b302a", iris: "#4a86c0", brow: 0.35, mouth: "smirk", build: 0.95, jawline: 1, seed: 7 };
const LINC = { hair: "shaved", iris: "#5a7a9a", brow: 0.6, mouth: "grim", build: 1.25, stubble: 0.35, browW: 9, skin: "#e6c8a8", skinShade: "#cfa985" };
const page = (body, w, h) => `<html><head><style>@font-face{font-family:MB;src:url("file://${F}")}body{margin:0;width:${w}px;height:${h}px;overflow:hidden}
.lab{font:44px MB;color:#fff;text-align:center}</style></head><body>${body}<script>${CH}</script></body></html>`;
const fig = (o, x, y, s, flip = 1) => `character(${JSON.stringify(o)})`.length && { o, x, y, s, flip };
async function shoot(file, w, h, body, figs) {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: h } });
  fs.writeFileSync(D + "/tmp.html", page(body, w, h)); await p.goto("file://" + D + "/tmp.html"); await p.evaluate((figs) => {
    for (const f of figs) { const g = document.getElementById(f.into), t = document.createElementNS("http://www.w3.org/2000/svg", "g"); t.setAttribute("transform", `translate(${f.x},${f.y}) scale(${f.s * (f.flip ?? 1)},${f.s})`); t.innerHTML = character(f.o); g.appendChild(t); }
    }, figs);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: file }); await b.close();
}
fs.mkdirSync("out", { recursive: true });
// 1) sheet: Michael in 3 looks + Lincoln
const bg = `<defs><radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><rect width="2160" height="1500" fill="#e9e2d2"/><rect width="2160" height="1500" fill="url(#vg)"/>`;
const tags = [["MICHAEL", "AVANT LA PRISON", 280], ["MICHAEL", "FOX RIVER", 820], ["MICHAEL", "LE TATOUAGE", 1360], ["LINCOLN", "SON FRÈRE", 1890]];
const body1 = `<svg id="s" width="2160" height="1500" style="position:absolute">${bg}</svg>` + tags.map(([a, b, x]) => `<div style="position:absolute;left:${x - 250}px;width:500px;top:1290px" class="lab"><div style="display:inline-block;background:#f2c230;color:#1b1b1b;padding:8px 26px;border:4px solid #262626;border-radius:8px;transform:rotate(-2deg)">${a}</div><div style="font-size:30px;color:#3a3a3a;margin-top:14px">${b}</div></div>`).join("");
await shoot("out/sheet.png", 2160, 1500, body1, [
  { into: "s", o: { ...MICHAEL, outfit: "suit", jacket: "#2a3242", tie: "#20242e" }, x: 280, y: 1250, s: 1.12, flip: 1 },
  { into: "s", o: { ...MICHAEL, shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260", number: "94941", sleeve: "rolled", tattoo: 1 }, x: 820, y: 1250, s: 1.12, flip: 1 },
  { into: "s", o: { ...MICHAEL, outfit: "bare", sleeve: "none", tattoo: 1, pants: "#2f4260", arms: { L: [[-150, -620], [-190, -480]], R: [[150, -620], [190, -480]] } }, x: 1360, y: 1250, s: 1.12, flip: 1 },
  { into: "s", o: { ...LINC, shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260", number: "71312" }, x: 1890, y: 1250, s: 1.05, flip: 1 },
].map((f) => ({ ...f, o: f.o })));
// 2) mock TikTok frame: Michael in his cell, label, subtitle
const cell = `<defs><radialGradient id="v2" cx=".5" cy=".42" r=".8"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient><pattern id="br" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#8f99a3"/><path d="M0,0 H120 M0,30 H120 M60,0 V30 M0,30 V60 M120,30 V60" stroke="#6f7983" stroke-width="5"/></pattern></defs>
<rect width="1080" height="1920" fill="url(#br)"/><rect y="1380" width="1080" height="540" fill="#5d646b"/><path d="M0,1380 H1080" stroke="#3c4248" stroke-width="8"/>
<rect x="120" y="260" width="300" height="230" fill="#c9d4dc" stroke="#262626" stroke-width="8"/>${[175, 230, 285, 340].map((x) => `<rect x="${x}" y="260" width="14" height="230" fill="#3a3f45"/>`).join("")}
<rect x="640" y="760" width="330" height="70" rx="6" fill="#6f5a44" stroke="#262626" stroke-width="6"/><rect x="660" y="830" width="16" height="560" fill="#4a3d30" stroke="#262626" stroke-width="5"/><rect x="935" y="830" width="16" height="560" fill="#4a3d30" stroke="#262626" stroke-width="5"/>
<rect x="640" y="1120" width="330" height="70" rx="6" fill="#d9d4c7" stroke="#262626" stroke-width="6"/>`;
const bars = `${Array.from({ length: 8 }, (_, i) => `<rect x="${30 + i * 140}" y="0" width="26" height="1920" fill="#3d4349" stroke="#1d2125" stroke-width="5"/>`).join("")}<rect x="0" y="560" width="1080" height="30" fill="#3d4349" stroke="#1d2125" stroke-width="5"/>`;
const body2 = `<svg id="f" width="1080" height="1920" style="position:absolute">${cell}<g id="fg"></g><g opacity=".93">${bars}</g><rect width="1080" height="1920" fill="url(#v2)"/></svg>
<div style="position:absolute;left:0;right:0;top:170px;text-align:center"><div style="display:inline-block;font:84px MB;background:#141414;color:#f2c230;padding:10px 40px;border:6px solid #f2c230;border-radius:12px;transform:rotate(-2deg);box-shadow:0 8px 24px rgba(0,0,0,.5)">MICHAEL SCOFIELD</div></div>
<div style="position:absolute;left:600px;top:330px;font:46px MB;background:#a8322b;color:#fff;padding:8px 26px;border:5px solid #262626;transform:rotate(3deg)">INGÉNIEUR</div>
<div style="position:absolute;left:0;right:0;top:1180px;text-align:center;font:92px MB;color:#fff;text-shadow:0 0 6px #000,0 0 16px #000,0 8px 20px #000">IL S'EST FAIT <span style="color:#ffc83d">ENFERMER</span></div>`;
await shoot("out/frame.png", 1080, 1920, body2, [{ into: "fg", o: { ...MICHAEL, shirt: "#86aacb", shirtD: "#6f95b8", pants: "#2f4260", number: "94941", sleeve: "rolled", tattoo: 1, look: -0.6, arms: { L: [[-140, -610], [-150, -465]], R: [[140, -610], [150, -465]] } }, x: 400, y: 1820, s: 1.32 }]);
console.log("ok");
