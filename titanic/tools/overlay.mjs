// Transparent subtitle frames, 1080x1920 @30 fps, from the word timing of the voice-over.
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, t0s, t1s, out] = process.argv; const T0 = Number(t0s), T1 = Number(t1s);
const D = process.cwd(), F = D + "/node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2";
const subs = JSON.parse(fs.readFileSync("../vo/subs.json", "utf8"));
const html = `<html><head><style>@font-face{font-family:MB;src:url("file://${F}")}
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.c{position:absolute;left:0;right:0;top:1180px;text-align:center;white-space:nowrap}
.g{display:inline-block;font:96px MB;color:#fff;text-shadow:0 0 5px #000,0 0 12px #000,0 0 30px rgba(0,0,0,.95),0 0 60px rgba(0,0,0,.75),0 10px 26px #000,0 5px 4px #000;backface-visibility:hidden}
.on{color:#ffc83d}</style></head><body><div class="c"><div class="g" id="g"></div></div><script>
const subs=${JSON.stringify(subs)}, el=document.getElementById('g');
window.draw=(t)=>{ let gi=-1; subs.forEach((s,k)=>{ if(t>=s.start-0.03 && t<s.hide) gi=k; });
  if(gi<0){ el.innerHTML=''; el.dataset.g=''; return; }
  const s=subs[gi];
  if(el.dataset.g!==String(gi)){ el.dataset.g=gi; el.style.transform='none'; el.style.fontSize='96px'; el.innerHTML=s.words.join(' '); el.dataset.fs=96*Math.min(1,780/el.scrollWidth); }
  el.style.fontSize=el.dataset.fs+'px';
  el.innerHTML=s.words.map((w,k)=>'<span class="'+(t>=s.t[k]-0.03&&(k===s.words.length-1||t<s.t[k+1]-0.03)?'on':'')+'">'+w+'</span>').join(' ');
  const u=Math.min(1,Math.max(0,(t-s.start+0.03)/0.16)), e=1-Math.pow(1-u,3); el.style.transform='scale('+(1.15-0.15*e)+')';
};</script></body></html>`;
fs.writeFileSync("ov.html", html); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto("file://" + D + "/ov.html"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
const N = Math.round((T1 - T0) * 30);
for (let f = 0; f < N; f++) { await p.evaluate((t) => window.draw(t), T0 + f / 30); await p.screenshot({ path: `${out}/${String(f).padStart(4, "0")}.png`, omitBackground: true }); }
await b.close(); console.log(N);
