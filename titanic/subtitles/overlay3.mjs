// Transparent subtitle frames, 1080x1920 @30 fps, from the word timing of the voice-over.
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs";
const [,, t0s, t1s, out] = process.argv; const T0 = Number(t0s), T1 = Number(t1s);
const D = process.cwd(), F = D + "/node_modules/@fontsource/montserrat/files/montserrat-latin-900-normal.woff2";
const subs = JSON.parse(fs.readFileSync("../vo3/subs.json", "utf8")).filter((g) => g.words[0] !== "ERREUR");
const html = `<html><head><style>@font-face{font-family:MB;src:url("file://${F}")}
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.c{position:absolute;left:0;right:0;top:1180px;text-align:center;white-space:nowrap}
.g{display:inline-block;font:96px MB;color:#fff;text-shadow:0 0 5px #000,0 0 12px #000,0 0 30px rgba(0,0,0,.95),0 0 60px rgba(0,0,0,.75),0 10px 26px #000,0 5px 4px #000;backface-visibility:hidden}
.on{color:#ffc83d}
.ti{position:absolute;left:0;right:0;top:250px;text-align:center;font-family:MB;color:#fff;text-shadow:0 0 8px #000,0 0 24px rgba(0,0,0,.9),0 8px 20px #000;transform-origin:50% 0}
.ti .a{font-size:150px;line-height:150px;color:#ffc83d}.ti .b{font-size:62px;line-height:76px}
.sl{position:absolute;left:0;right:0;top:640px;text-align:center;font-family:MB;color:#fff;text-shadow:0 0 10px #000,0 0 40px rgba(0,0,0,.95),0 10px 24px #000}
.sl .a{font-size:84px;line-height:90px;letter-spacing:6px}.sl .b{font-size:300px;line-height:300px;color:#ffc83d}
.bd{position:absolute;left:50%;top:230px;transform:translateX(-50%);font:46px MB;color:#111;background:#ffc83d;padding:10px 30px 8px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.6);white-space:nowrap}</style></head><body><div class="ti" id="ti"><div class="a">3 ERREURS</div><div class="b">QUI ONT COULÉ LE TITANIC</div></div><div class="sl" id="sl"><div class="a">ERREUR</div><div class="b" id="sn">#1</div></div><div class="bd" id="bd"></div><div class="c"><div class="g" id="g"></div></div><script>
const subs=${JSON.stringify(subs)}, el=document.getElementById('g');
const ti=document.getElementById('ti'), sl=document.getElementById('sl'), sn=document.getElementById('sn'), bd=document.getElementById('bd');
const ER=[[7.24,8.29,21.74,1],[21.74,22.69,37.84,2],[49.10,50.16,64.74,3]];
const ease=(u)=>1-Math.pow(1-Math.min(1,Math.max(0,u)),3);
window.over=(t)=>{
  // title: pops in on frame 0, holds through the hook, lifts away before "Erreur numéro un"
  // title: fades in after the hook sentence (2.1 s), short hold, fades out (gone by 4.4 s)
  const A0=2.12, A1=4.4, fin=Math.min(1,Math.max(0,(t-A0)/0.3)), fout=Math.min(1,Math.max(0,(A1-t)/0.35));
  ti.style.opacity=(t>=A0&&t<A1)?Math.min(fin,fout):0; ti.style.transform='scale('+(0.97+0.03*ease((t-A0)/0.5))+')';
  let shown=false; bd.style.display='none';
  for(const [a,b,c,n] of ER){
    if(t>=a&&t<b){ shown=true; const u=(t-a)/0.14; sn.textContent='#'+n; sl.style.opacity=Math.min(1,(b-t)/0.12); sl.style.transform='scale('+(1.7-0.7*ease(u))+')'; }
    if(t>=b&&t<c){ bd.style.display='block'; bd.textContent='ERREUR '+n+'/3'; const u=ease((t-b)/0.2); bd.style.opacity=Math.min(u,(c-t)/0.2); bd.style.transform='translateX(-50%) scale('+(1+0.04*Math.sin(t*5))+')'; }
  }
  sl.style.display=shown?'block':'none';
};
window.draw=(t)=>{ window.over(t); let gi=-1; subs.forEach((s,k)=>{ if(t>=s.start-0.03 && t<s.hide) gi=k; });
  if(gi<0){ el.innerHTML=''; el.dataset.g=''; return; }
  const s=subs[gi];
  if(el.dataset.g!==String(gi)){ el.dataset.g=gi; el.style.transform='none'; el.style.fontSize='96px'; el.innerHTML=s.words.join(' '); el.dataset.fs=96*Math.min(1,780/el.scrollWidth); }
  el.style.fontSize=el.dataset.fs+'px';
  el.innerHTML=s.words.map((w,k)=>{ const on=t>=s.t[k]-0.03&&(k===s.words.length-1||t<s.t[k+1]-0.03); const d=t-s.t[k]+0.03, amp=Math.min(0.18,0.3/(0.7*w.length)), bo=on&&d<0.25?1+amp*Math.exp(-d*14)*Math.cos(d*30):1; return '<span class="'+(on?'on':'')+'" style="display:inline-block;margin:0 0.06em;transform:scale('+bo.toFixed(3)+') rotate('+(on&&d<0.25?(-3*Math.exp(-d*12)).toFixed(2):0)+'deg)">'+w+'</span>'; }).join(' ');
  const u=Math.min(1,Math.max(0,(t-s.start+0.03)/0.16)), e=1-Math.pow(1-u,3); el.style.transform='scale('+(1.15-0.15*e)+')';
};</script></body></html>`;
fs.writeFileSync("ov3.html", html); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--allow-file-access-from-files"] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto("file://" + D + "/ov3.html"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
const N = Math.round((T1 - T0) * 30);
for (let f = 0; f < N; f++) { await p.evaluate((t) => window.draw(t), T0 + f / 30); await p.screenshot({ path: `${out}/${String(f).padStart(4, "0")}.png`, omitBackground: true }); }
await b.close(); console.log(N);
