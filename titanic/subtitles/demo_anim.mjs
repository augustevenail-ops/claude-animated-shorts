import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs"; import { execSync } from "child_process";
const D = process.cwd(), F = D + "/node_modules/@fontsource/";
const opts = [["MONTSERRAT · OR", F + "montserrat/files/montserrat-latin-900-normal.woff2", "#ffc83d", 0]];
const groups = [["LE", "GUETTEUR", "VOIT"], ["UNE", "MASSE"], ["SOMBRE."], ["IL", "FRAPPE"], ["LA", "CLOCHE"], ["TROIS", "FOIS."]];
const html = `<html><head><style>
${opts.map((o, i) => `@font-face{font-family:F${i};src:url("file://${o[1]}")}`).join("")}
body{margin:0;width:1080px;height:960px;background:#000;overflow:hidden}
.p{position:absolute;width:1080px;height:1920px;transform-origin:0 0;transform:scale(0.5);background-size:cover;background-position:center}
.c{position:absolute;left:0;right:0;top:1180px;text-align:center;white-space:nowrap}
.g{display:inline-block;font-size:96px;color:#fff;text-shadow:0 0 5px #000,0 0 12px #000,0 0 30px rgba(0,0,0,.95),0 0 60px rgba(0,0,0,.75),0 10px 26px #000,0 5px 4px #000;will-change:transform;backface-visibility:hidden}
.g span{margin:0 .12em}
.lab{position:absolute;left:30px;top:30px;font:800 46px sans-serif;color:#fff;background:rgba(0,0,0,.65);padding:8px 18px;border-radius:10px}
</style></head><body>
${[0, 1].map((r) => opts.map((o, i) => `<div class="p" style="left:${r * 540}px;top:0px;background-image:url('file://${D}/../ti/w3out/B_${r ? "P03" : "P14"}.png')"><div class="c"><div class="g" id="g${r}${i}" style="font-family:F${i};letter-spacing:${o[3]}em"></div></div><div class="lab">${o[0]}</div></div>`).join("")).join("")}
</body><script>
const opts=${JSON.stringify(opts)}, groups=${JSON.stringify(groups)}, W=0.34, GAP=0.12;
const times=[]; let t=0.3; groups.forEach((g)=>{ times.push({start:t, words:g.map((w,k)=>t+k*W)}); t+=g.length*W+GAP; });
window.TOTAL=t+0.5;
window.draw=(tt)=>{ for(let r=0;r<2;r++) opts.forEach((o,i)=>{ const el=document.getElementById('g'+r+i);
  let gi=-1; times.forEach((x,k)=>{ if(tt>=x.start) gi=k; });
  if(gi<0){el.innerHTML='';return;}
  const x=times[gi], g=groups[gi];
  if(el.dataset.g!=String(gi)){ el.dataset.g=gi; el.style.transform='none'; el.style.fontSize='96px'; el.innerHTML=g.join(' '); el.dataset.fs=96*Math.min(1,780/el.scrollWidth); }
  el.style.fontSize=el.dataset.fs+'px';
  el.innerHTML=g.map((w,k)=>{ const on = tt>=x.words[k] && (k===g.length-1 || tt<x.words[k+1]); return '<span style="color:'+(on?o[2]:'#fff')+'">'+w+'</span>'; }).join('');
  const u=Math.min(1,(tt-x.start)/0.16), e=1-Math.pow(1-u,3), sc=1.15-0.15*e;
  el.style.transform='scale('+sc+')';
}); };
</script></html>`;
fs.writeFileSync("anim.html", html); fs.rmSync("fr", { recursive: true, force: true }); fs.mkdirSync("fr");
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1080, height: 960 } });
await p.goto("file://" + D + "/anim.html"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
const total = await p.evaluate(() => window.TOTAL), N = Math.ceil(total * 30);
for (let f = 0; f < N; f++) { await p.evaluate((t) => window.draw(t), f / 30); await p.screenshot({ path: `fr/${String(f).padStart(4, "0")}.png` }); }
await b.close();
execSync(`ffmpeg -loglevel error -y -framerate 30 -i fr/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 demo_soustitres_v4.mp4`);
console.log(N);
