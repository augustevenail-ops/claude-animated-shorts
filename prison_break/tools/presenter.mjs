// Presentation sheet: 6 main characters + Michael's tattoo, with name plates
import { createRequire } from "module"; const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "fs";
const D = process.cwd(), JS = fs.readFileSync("char.js", "utf8") + fs.readFileSync("cast.js", "utf8");
const LL = D + "/node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2";
const cards = [["michael", "MICHAEL"], ["lincoln", "LINCOLN"], ["sucre", "SUCRE"], ["abruzzi", "ABRUZZI"], ["tbag", "T-BAG"], ["sara", "SARA"]];
fs.writeFileSync("tmp.html", `<html><head><style>@font-face{font-family:LL;src:url("file://${LL}")}</style></head><body style="margin:0"><svg id="s" width="2700" height="2300"><defs><radialGradient id="vg" cx=".5" cy=".45" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient></defs><rect width="2700" height="2300" fill="#e9e2d2"/><rect width="2700" height="2300" fill="url(#vg)"/></svg><script>${JS}</script></body></html>`);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2700, height: 2300 } }); await p.goto("file://" + D + "/tmp.html");
await p.evaluate(() => document.fonts.load("60px LL"));
await p.evaluate((cards) => { const g = document.getElementById("s"); const add = (x, y, sc, o, lab) => { const t = document.createElementNS("http://www.w3.org/2000/svg", "g"); t.setAttribute("transform", `translate(${x},${y}) scale(${sc})`); t.innerHTML = character(o); g.appendChild(t);
    if (lab) { const l = document.createElementNS("http://www.w3.org/2000/svg", "g"); l.innerHTML = `<g transform="translate(${x},${y + 70}) rotate(-2)"><rect x="-150" y="-46" width="300" height="84" rx="10" fill="#141414" stroke="#f2c230" stroke-width="6"/><text x="0" y="20" text-anchor="middle" font-family="LL" font-size="58" fill="#f2c230">${lab}</text></g>`; g.appendChild(l); } };
  cards.forEach(([n, lab], i) => add(230 + (i % 3) * 420, i < 3 ? 1030 : 2180, 0.95, CAST[n], lab));
  add(2150, 2180, 2.0, { ...CAST.michael, outfit: "bare", sleeve: "none", arms: { L: [[-112, -630], [-134, -500]], R: [[112, -630], [134, -500]] } }, "LE PLAN"); }, cards);
await p.screenshot({ path: "out/personnages_v2.png" }); await b.close(); console.log("ok");
