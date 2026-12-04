const fs=require('fs');const TM=JSON.parse(fs.readFileSync('../pbvo/timing.json'));const END=TM[TM.length-1].end+3.2;
const src=`const TIMING=${JSON.stringify(TM)};const END=${END};`+['char.js','cast.js','bg.js','bg2.js','engine.js','shots.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\nJSON.stringify({END, shots:SHOTS.map(s=>({t0:s.t0,tr:s.tr,flash:(s.flashAt||[]).map(x=>x+s.t0),glitch:(s.glitch||[]).map(g=>g[0]+s.t0)}))})';
fs.writeFileSync('events.json',(0,eval)(src));
