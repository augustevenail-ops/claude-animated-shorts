// Storyboard frames, 1080x1920. Flat ink style shared with the character kit; 3D and schematic frames are composited in.
const ROOT = location.href.replace(/style2\/[^/]*$/, '');
const TI = ROOT + 'ti/', S2 = ROOT + 'style2/';
const ST = (w = 7) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const MAN = { torso: '#6b4b34', style: 'jacket', inner: '#3a3330', shirt: '#d9d3c4', sleeve: '#6b4b34', legs: '#34363f', shoes: '#2a2522', hair: 'cap', hairCol: '#3b2a20', hatCol: '#5d5a52', moustache: 'walrus', neck: '#7a3d30' };
const WOMAN = { torso: '#cfc6b2', style: 'blouse', sleeve: '#cfc6b2', legs: '#23305a', skirt: '#23305a', shawl: '#2f4a3e', hair: 'bun', hairCol: '#6b3a26', shoes: '#2a2522' };
const KID = { torso: '#4f6273', style: 'kid', sleeve: '#4f6273', legs: '#383a44', legsLower: '#cfcbc0', hair: 'kidcap', hairCol: '#7a5232', hatCol: '#4a4a52', kid: true, shoes: '#2a2522' };
const STOKER = { torso: '#3a3a3e', style: 'singlet', skinArms: true, braces: '#5a4632', legs: '#3b2f26', shoes: '#1e1a18', hair: 'crop', hairCol: '#1c1a1a', soot: true, thickBrows: true };
const GENT = { torso: '#18171d', style: 'tail', sleeve: '#18171d', legs: '#18171d', shoes: '#0e0d12', hair: 'top', hatCol: '#16151b', hairCol: '#5b5f68', moustache: 'waxed', beard: 'goatee', beardCol: '#5b5f68' };
const LADY = { torso: '#e6dccb', style: 'gown', sleeve: '#e6dccb', sleeveLower: '#f4f4f6', skirt: '#ddd1bc', sash: '#c9a25a', pearls: true, hair: 'updo', hairCol: '#3a2a22', feather: true, legs: '#ddd1bc', shoes: '#c9a25a' };
const OFFICER = { torso: '#1d2747', style: 'double', sleeve: '#1d2747', cuffs: true, legs: '#1a2240', shoes: '#0e0d12', hair: 'officer', hatCol: '#1a2240', hairCol: '#c9ccd3', beard: 'full', beardCol: '#a9adb6' };
const OLD = { torso: '#4c4033', style: 'jacket', inner: '#4c4033', shirt: '#cfc8b8', sleeve: '#cfc8b8', legs: '#3a3530', shoes: '#2a2522', hair: 'bald', hairCol: '#b4b8c1', moustache: 'big', beardCol: '#b4b8c1', thickBrows: true, browCol: '#8f939c' };
const SAILOR = { torso: '#1f2a44', style: 'blouse', sleeve: '#1f2a44', legs: '#1a1f30', shoes: '#151515', hair: 'cap', hairCol: '#2a2020', hatCol: '#1a1f30' };
const SECOND = { torso: '#3d4a5e', style: 'jacket', inner: '#2a2f3a', shirt: '#e2ded4', sleeve: '#3d4a5e', legs: '#2a2f3a', shoes: '#1a1a1e', hair: 'crop', hairCol: '#4a3a2e', moustache: 'waxed' };
POSE.runF = { L: [-120, -560], R: [96, -300] };
const F = (o, x, y, s, flip = false) => at(figure(o), x, y, s, flip);

function sdefs() {
  const rg = (id, c, a) => `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  return `<defs>${defs()}${rg('gWarm', '#ffc46e', 0.75)}${rg('gWarmS', '#ffe2b0', 1)}${rg('gCold', '#8fb4ff', 0.5)}${rg('gRed', '#ff5a45', 0.7)}${rg('gCyan', '#5fd8ff', 0.7)}${rg('gWhite', '#ffffff', 0.8)}
<radialGradient id="vign" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050a24"/><stop offset="0.55" stop-color="#14215c"/><stop offset="1" stop-color="#1e2f78"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a4a"/><stop offset="1" stop-color="#040818"/></linearGradient>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4"/><feColorMatrix type="saturate" values="0"/></filter>
<filter id="desat"><feColorMatrix type="saturate" values="0.35"/></filter>
<filter id="onlyR"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>
<filter id="onlyB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"/></filter>
<filter id="blurH"><feGaussianBlur stdDeviation="22 0"/></filter><filter id="blurV"><feGaussianBlur stdDeviation="0 26"/></filter><filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;
}
const img = (src, extra = '') => `<image href="${src}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="xMidYMid slice" ${extra}/>`;
const glow = (x, y, r, id, op = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${op}"/>`;
const vign = () => `<rect width="1080" height="1920" fill="url(#vign)"/>`;
const grain = (op = 0.06) => `<rect width="1080" height="1920" fill="#000" filter="url(#grain)" opacity="${op}" style="mix-blend-mode:overlay"/>`;
let SEED = 3; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
function stars(n, y0, y1, op = 1) { let s = ''; for (let i = 0; i < n; i++) { const r = rnd() < 0.08 ? 2.6 : 1 + rnd() * 1.2; s += `<circle cx="${(rnd() * 1080).toFixed(1)}" cy="${(y0 + rnd() * (y1 - y0)).toFixed(1)}" r="${r.toFixed(1)}" fill="#ffffff" opacity="${(op * (0.35 + rnd() * 0.65)).toFixed(2)}"/>`; } return s; }
const sky = (h = 1920) => `<rect width="1080" height="${h}" fill="url(#night)"/>`;
const coupe = (x, y) => `<path d="M${x - 22},${y - 34} Q${x},${y + 6} ${x + 22},${y - 34} Z" fill="#f6e6b0" fill-opacity="0.8" ${ST(4)}/><path d="M${x},${y - 14} L${x},${y + 24} M${x - 14},${y + 26} L${x + 14},${y + 26}" ${ST(4)}/>`;
const bars = (x0, x1, dx, y0, y1, w = 26, rails = []) => { let s = ''; for (let x = x0; x <= x1; x += dx) s += `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#262a36" ${ST(6)}/><rect x="${x - w / 2 + 5}" y="${y0}" width="${w * 0.22}" height="${y1 - y0}" fill="#ffffff" opacity="0.12"/>`; for (const y of rails) s += `<rect x="${x0 - 40}" y="${y - 16}" width="${x1 - x0 + 80}" height="32" fill="#2e3342" ${ST(6)}/>`; return s; };
const water = (y, h, op = 0.92) => { let s = `<rect x="-20" y="${y}" width="1120" height="${h}" fill="url(#sea)" opacity="${op}"/>`; for (let i = 0; i < 9; i++) { const yy = y + 14 + i * i * 9; s += `<path d="M-20,${yy} Q270,${yy - 8} 540,${yy} T1100,${yy}" stroke="#8fb4ff" stroke-opacity="${0.22 - i * 0.02}" stroke-width="3" fill="none"/>`; } return s; };

const SHOTS = {
  // ---------------- 1. hook ----------------
  P01a: ['Drone : départ, très haut', () => img(TI + 'f0.png')],
  P01b: ['Drone : arrivée sur la poupe', () => img(TI + 'f5.png')],
  P02: ['Rembobinage', () => {
    // time running backwards: the drone frames stacked as a motion echo, RGB split, VHS tracking tears, no white wash
    let s = `<rect width="1080" height="1920" fill="#02040c"/>`;
    s += `<g opacity="0.35">${img(TI + 'f0.png', 'y="-60"')}</g><g opacity="0.45" style="mix-blend-mode:screen">${img(TI + 'f0.png', 'y="-20" filter="url(#onlyB)"')}</g>`;
    s += `<g opacity="0.85">${img(TI + 'f5.png')}</g>`;
    s += `<g style="mix-blend-mode:screen" opacity="0.7">${img(TI + 'f5.png', 'x="-26" filter="url(#onlyR)"')}${img(TI + 'f5.png', 'x="26" filter="url(#onlyB)"')}</g>`;
    for (const [y, h, dx] of [[220, 70, 90], [610, 26, -140], [980, 120, 70], [1340, 18, -60], [1560, 54, -110]]) s += `<clipPath id="band${y}"><rect x="0" y="${y}" width="1080" height="${h}"/></clipPath><g clip-path="url(#band${y})" style="mix-blend-mode:screen">${img(TI + 'f5.png', `x="${dx}" filter="url(#onlyB)"`)}</g><rect x="0" y="${y + h - 3}" width="1080" height="3" fill="#9fd0ff" opacity="0.5"/>`;
    for (let y = 0; y < 1920; y += 5) s += `<rect x="0" y="${y}" width="1080" height="2" fill="#000" opacity="0.22"/>`;
    s += `<rect x="0" y="1700" width="1080" height="70" fill="#000" opacity="0.35"/><rect x="0" y="1712" width="1080" height="6" fill="#ffffff" opacity="0.25"/>`;
    s += `<g transform="translate(540,960)"><circle r="150" fill="#000" opacity="0.25"/><path d="M-6,-64 L-110,0 L-6,64 Z M104,-64 L0,0 L104,64 Z" fill="#ffffff" opacity="0.92"/></g>`;
    s += `<text x="80" y="150" fill="#ffffff" font-family="Inter" font-weight="800" font-size="44" opacity="0.85">◀◀  REW</text>`;
    return s + grain(0.14) + vign();
  }],
  // ---------------- 2. departure ----------------
  P03: ['Départ de Southampton', () => {
    let s = `<linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb6dc"/><stop offset="0.7" stop-color="#e9dcc0"/></linearGradient><rect width="1080" height="1920" fill="url(#day)"/>` + glow(900, 260, 420, 'gWarmS', 0.5);
    const top = (x) => 380 + (x + 20) * (400 / 1120), hullTop = (x) => 520 + (x + 20) * (340 / 1120);
    for (const [fx, h, w, smoke] of [[150, 560, 150, 1], [400, 450, 126, 1], [625, 360, 104, 1], [830, 290, 88, 0]]) {
      const b = top(fx), k = 0.09;
      if (smoke) for (let i = 0; i < 6; i++) s += `<circle cx="${fx - 40 - i * 60}" cy="${b - h - 40 - i * 34}" r="${50 + i * 22}" fill="#6f6a66" opacity="${0.45 - i * 0.06}"/>`;
      s += `<path d="M${fx - w / 2},${b} L${fx - w / 2 - h * k},${b - h} L${fx + w / 2 - h * k},${b - h} L${fx + w / 2},${b} Z" fill="#d9c49a" ${ST(8)}/><path d="M${fx - w / 2 - h * k * 0.8},${b - h * 0.8} L${fx - w / 2 - h * k},${b - h} L${fx + w / 2 - h * k},${b - h} L${fx + w / 2 - h * k * 0.8},${b - h * 0.8} Z" fill="#141418" ${ST(8)}/><path d="M${fx + w * 0.2},${b} L${fx + w * 0.2 - h * k},${b - h}" stroke="#ffffff" stroke-opacity="0.3" stroke-width="${w * 0.15}"/>`;
    }
    s += `<path d="M-20,${top(-20)} L1100,${top(1100)} L1100,${hullTop(1100)} L-20,${hullTop(-20)} Z" fill="#eef0f2" ${ST(8)}/>`;
    for (let i = 0; i < 26; i++) { const x = -10 + i * 44; s += `<rect x="${x}" y="${top(x) + 40}" width="26" height="40" fill="#3a4152"/>`; }
    s += `<path d="M-20,${hullTop(-20)} L1100,${hullTop(1100)} L1100,1500 L-20,1560 Z" fill="#14151c" ${ST(8)}/>`;
    s += `<path d="M-20,${hullTop(-20) + 14} L1100,${hullTop(1100) + 14}" stroke="#c9a25a" stroke-width="6"/>`;
    for (const off of [90, 190, 300]) for (let i = 0; i < 40; i++) { const x = -10 + i * (16 + i * 0.9); if (x > 1080) break; s += `<circle cx="${x}" cy="${hullTop(x) + off * (1 - x / 3000)}" r="${9 - i * 0.12}" fill="#e8dcc2" ${ST(3)}/>`; }
    s += `<rect x="-20" y="1530" width="1120" height="120" fill="#28413e"/><path d="M-20,1560 L1100,1500" stroke="#ffffff" stroke-opacity="0.25" stroke-width="4"/>`;
    s += `<rect x="-20" y="1640" width="1120" height="300" fill="#8a8378" ${ST(8)}/><rect x="-20" y="1640" width="1120" height="16" fill="#a39b8e"/>`;
    s += `<path d="M120,1650 Q260,1520 380,${hullTop(380) + 300}" stroke="#2a2420" stroke-width="7" fill="none"/>`;
    const crowd = [[{ ...MAN, view: 'back', pose: 'help' }, 120], [{ ...WOMAN, view: 'back', pose: 'point' }, 300], [{ ...SECOND, view: 'back', pose: 'help' }, 470], [{ ...KID, view: 'back', pose: 'help' }, 600], [{ ...OLD, view: 'back', pose: 'point' }, 760], [{ ...LADY, view: 'back' }, 930]];
    for (const [o, x] of crowd) s += F(o, x, 2120, 0.5);
    for (let i = 0; i < 9; i++) s += F({ ...[MAN, WOMAN, SECOND, OLD][i % 4], view: 'back', pose: i % 2 ? 'help' : 'stand' }, 60 + i * 125, 1960, 0.32);
    return s;
  }],
  P04: ['La route vers New York', () => {
    let s = `<rect width="1080" height="1920" fill="#060b22"/>` + glow(540, 900, 900, 'gCold', 0.35);
    for (let x = -100; x < 1200; x += 110) s += `<path d="M${x},0 Q${x + 60},960 ${x},1920" stroke="#8fa6ff" stroke-opacity="0.07" stroke-width="2" fill="none"/>`;
    for (let y = 120; y < 1920; y += 150) s += `<path d="M0,${y} Q540,${y - 40} 1080,${y}" stroke="#8fa6ff" stroke-opacity="0.07" stroke-width="2" fill="none"/>`;
    s += `<path d="M760,380 Q900,420 1100,360 L1100,980 Q980,940 930,860 Q880,820 900,760 Q820,700 760,600 Z" fill="#1a2550" opacity="0.6"/><path d="M640,560 Q700,520 730,600 Q720,690 650,700 Q600,640 640,560 Z" fill="#1a2550" opacity="0.6"/><path d="M-20,1060 Q120,1120 230,1260 Q200,1400 120,1500 L-20,1560 Z" fill="#1a2550" opacity="0.6"/>`;
    const route = 'M880,700 L905,800 Q820,720 700,640 C540,780 330,1080 200,1300';
    s += `<path d="${route}" stroke="#f5b942" stroke-width="10" fill="none" opacity="0.35" filter="url(#soft)"/><path d="${route}" stroke="#f5b942" stroke-width="5" fill="none" stroke-dasharray="16 14" stroke-linecap="round"/>`;
    const tag = (x, y, t, tx, ty) => { const w = t.length * 17 + 46; return `<path d="M${x},${y} L${tx},${ty}" stroke="#fff" stroke-width="2" opacity="0.8"/><circle cx="${x}" cy="${y}" r="10" fill="#f5b942" stroke="#fff" stroke-width="3"/><rect x="${tx - w / 2}" y="${ty - 27}" width="${w}" height="54" rx="27" fill="#0a0c16" stroke="#fff" stroke-width="3"/><text x="${tx}" y="${ty + 10}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="26" fill="#fff">${t}</text>`; };
    s += tag(880, 700, 'SOUTHAMPTON', 860, 560) + tag(905, 800, 'CHERBOURG', 880, 920) + tag(700, 640, 'QUEENSTOWN', 560, 480) + tag(200, 1300, 'NEW YORK', 300, 1460);
    return s + vign();
  }],
  // ---------------- 3. classes ----------------
  P05: ['Travelling coque → plongée dans un hublot', () => {
    let s = `<g filter="url(#blurH)">${img(TI + 'sb/p05_raw.png')}</g>`;
    s += `<clipPath id="ph"><circle cx="560" cy="430" r="170"/></clipPath><g clip-path="url(#ph)"><image href="${S2}frames/P06.png" x="390" y="128" width="340" height="604" preserveAspectRatio="xMidYMid slice"/><rect width="1080" height="1920" fill="#ffcf8a" opacity="0.15"/></g>`;
    s += `<circle cx="560" cy="430" r="170" fill="none" stroke="#c9a25a" stroke-width="14"/><circle cx="560" cy="430" r="182" fill="none" stroke="${INK}" stroke-width="6"/>` + glow(560, 430, 420, 'gWarm', 0.7);
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; s += `<path d="M${560 + Math.cos(a) * 230},${430 + Math.sin(a) * 230} L${560 + Math.cos(a) * 900},${430 + Math.sin(a) * 900}" stroke="#ffffff" stroke-opacity="0.12" stroke-width="${2 + (i % 3)}"/>`; }
    return s + vign();
  }],
  P06: ['Salon de première classe', () => {
    let s = `<rect width="1080" height="1920" fill="#2e1c13"/><rect y="0" width="1080" height="420" fill="#21140e"/>`;
    for (let i = 0; i < 4; i++) { const x = 30 + i * 270; s += `<rect x="${x}" y="470" width="230" height="900" fill="#4b2e1e" stroke="#b8923f" stroke-width="4"/><rect x="${x + 22}" y="500" width="186" height="380" fill="#3d2518" stroke="#8a6a34" stroke-width="3"/>`; }
    for (const x of [180, 540, 900]) s += `<path d="M${x - 90},1080 L${x - 90},700 Q${x},590 ${x + 90},700 L${x + 90},1080 Z" fill="#0d1a44" stroke="#c9a25a" stroke-width="8"/>`;
    s += `<clipPath id="win"><path d="M90,1080 L90,700 Q180,590 270,700 L270,1080 Z M450,1080 L450,700 Q540,590 630,700 L630,1080 Z M810,1080 L810,700 Q900,590 990,700 L990,1080 Z"/></clipPath><g clip-path="url(#win)">${stars(60, 600, 1080)}</g>`;
    s += `<rect y="410" width="1080" height="30" fill="#b8923f"/><rect y="1360" width="1080" height="560" fill="#173129"/>`;
    for (let x = 0; x < 1080; x += 120) for (let y = 1400; y < 1920; y += 110) s += `<path d="M${x + 60},${y} l30,40 l-30,40 l-30,-40 Z" fill="none" stroke="#c9a25a" stroke-opacity="0.35" stroke-width="3"/>`;
    s += glow(540, 330, 900, 'gWarm', 0.85);
    s += `<path d="M540,60 L540,230" ${ST(6)}/><ellipse cx="540" cy="300" rx="190" ry="44" fill="none" stroke="#c9a25a" stroke-width="12"/>`;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, x = 540 + Math.cos(a) * 190, y = 300 + Math.sin(a) * 44; s += `<path d="M540,240 Q${(540 + x) / 2},${y - 70} ${x},${y}" stroke="#c9a25a" stroke-width="6" fill="none"/><circle cx="${x}" cy="${y - 20}" r="16" fill="#fff3d6"/>` + glow(x, y - 20, 60, 'gWarmS', 0.9) + `<path d="M${x},${y} l0,40" stroke="#ffffff" stroke-opacity="0.6" stroke-width="3"/>`; }
    s += F({ ...LADY, view: 'q', pose: 'toast', expr: 'soulage' }, 320, 1720, 0.95) + coupe(320 + 92 * 0.95, 1720 - 740 * 0.95);
    s += F({ ...GENT, hair: 'crop', view: 'q', pose: 'toast', expr: 'soulage' }, 760, 1720, 0.95, true) + coupe(760 - 92 * 0.95, 1720 - 740 * 0.95);
    s += `<ellipse cx="540" cy="1540" rx="200" ry="44" fill="#f2ece0" ${ST(7)}/><path d="M340,1540 Q330,1700 360,1760 L720,1760 Q750,1700 740,1540" fill="#e6dfd0" ${ST(7)}/><path d="M520,1540 L520,1380 L560,1380 L560,1540" fill="#21402f" ${ST(6)}/><rect x="526" y="1350" width="28" height="40" fill="#c9a25a" ${ST(4)}/>`;
    return s + glow(540, 1000, 700, 'gWarm', 0.25) + vign();
  }],
  P07: ['Descente en coupe : suites → couchettes', () => {
    let s = `<rect width="1080" height="1920" fill="#070b1c"/>`;
    const room = (y, h, wall, light) => `<rect x="110" y="${y}" width="860" height="${h}" fill="${wall}"/>` + glow(540, y + 80, 520, light, 0.6);
    s += room(200, 500, '#6b4a2e', 'gWarm') + room(720, 500, '#4a5468', 'gWarmS') + room(1240, 560, '#2b3138', 'gCold');
    // suite
    s += `<rect x="560" y="420" width="340" height="230" fill="#e9dfcc" ${ST(7)}/><path d="M540,260 L920,260 L900,420 L560,420 Z" fill="#a4483a" opacity="0.9" ${ST(7)}/><rect x="600" y="440" width="120" height="60" rx="20" fill="#ffffff" ${ST(5)}/>` + F({ ...LADY, expr: 'soulage' }, 330, 690, 0.5);
    // family cabin
    s += `<rect x="560" y="900" width="380" height="70" fill="#8a6a4a" ${ST(6)}/><rect x="560" y="1100" width="380" height="70" fill="#8a6a4a" ${ST(6)}/><rect x="580" y="880" width="340" height="24" fill="#e2ddd2"/><rect x="580" y="1080" width="340" height="24" fill="#e2ddd2"/>` + F({ ...SECOND, expr: 'neutre' }, 300, 1210, 0.5) + F({ ...WOMAN, shawl: null, torso: '#7a6a8a', sleeve: '#7a6a8a', skirt: '#3a3550', hairCol: '#3a2a22', expr: 'neutre' }, 440, 1210, 0.5);
    // steerage: crowded bunks
    for (const x of [130, 690]) for (let k = 0; k < 3; k++) s += `<rect x="${x}" y="${1300 + k * 170}" width="260" height="34" fill="#5a4a3a" ${ST(6)}/><rect x="${x + 10}" y="${1286 + k * 170}" width="240" height="18" fill="#bdb6a8"/>`;
    s += `<rect x="400" y="1290" width="20" height="510" fill="#5a4a3a" ${ST(5)}/><rect x="660" y="1290" width="20" height="510" fill="#5a4a3a" ${ST(5)}/>`;
    s += F({ ...MAN, expr: 'inquiet' }, 540, 1960, 0.5) + `<rect x="420" y="1640" width="240" height="40" fill="#5a4a3a" ${ST(6)}/>`;
    s += `<g transform="translate(870,1474) rotate(-90)">${at(figure({ ...KID, expr: 'soulage' }), 0, 0, 0.3)}</g>`;
    s += glow(540, 1290, 80, 'gWarmS', 0.8) + `<circle cx="540" cy="1290" r="14" fill="#fff1c9"/>`;
    // hull frame and decks
    s += `<path d="M90,180 L990,180 L990,1820 Q540,1900 90,1820 Z" fill="none" stroke="#0e0f14" stroke-width="40"/><rect x="90" y="700" width="900" height="22" fill="#0e0f14"/><rect x="90" y="1220" width="900" height="22" fill="#0e0f14"/>`;
    s += `<g opacity="0.5">${Array.from({ length: 24 }, (_, i) => `<rect x="${130 + i * 36}" y="180" width="${3 + (i % 3) * 2}" height="${700 + (i % 5) * 80}" fill="#ffffff" opacity="${0.05 + (i % 4) * 0.03}"/>`).join('')}</g>`;
    return s + vign();
  }],
  // ---------------- 4. night ----------------
  P08: ['Ciel → navire, mer d’huile', () => img(TI + 'sb/p08.png')],
  P09: ['Nid-de-pie, les vigies de dos', () => {
    let s = sky(1150) + stars(220, 0, 1100) + `<rect y="1100" width="1080" height="820" fill="#040818"/><path d="M0,1100 L1080,1100" stroke="#8fa6ff" stroke-opacity="0.25" stroke-width="2"/>`;
    s += `<rect x="505" y="0" width="70" height="1400" fill="#1c1a1e" ${ST(6)}/><path d="M575,320 L700,320 L700,340" stroke="#1c1a1e" stroke-width="14" fill="none"/><path d="M660,340 Q700,330 740,340 L760,440 Q700,460 640,440 Z" fill="#b08a3e" ${ST(6)}/><circle cx="700" cy="456" r="10" fill="#7a5a2a" ${ST(4)}/>`;
    s += F({ ...SAILOR, view: 'back', pose: 'rail' }, 360, 1840, 0.95) + F({ ...SAILOR, hatCol: '#2a2f3a', view: 'back', pose: 'rail' }, 730, 1840, 0.95);
    for (const [x, y] of [[200, 1000], [910, 990]]) s += `<circle cx="${x}" cy="${y}" r="40" fill="#ffffff" opacity="0.12" filter="url(#soft)"/><circle cx="${x - 40}" cy="${y - 30}" r="30" fill="#ffffff" opacity="0.08" filter="url(#soft)"/>`;
    s += `<path d="M60,1380 Q540,1300 1020,1380 L1020,1920 L60,1920 Z" fill="#2b2a30" ${ST(8)}/><path d="M60,1380 Q540,1300 1020,1380" stroke="#6a6a74" stroke-width="10" fill="none"/>`;
    return s + vign();
  }],
  P10: ['Vue de la vigie : le noir', () => {
    let s = `<rect width="1080" height="1920" fill="#03050f"/>` + stars(160, 0, 980, 0.8) + `<rect y="980" width="1080" height="940" fill="#020308"/><path d="M0,980 L1080,980" stroke="#8fa6ff" stroke-opacity="0.12" stroke-width="2"/>`;
    s += `<path d="M-20,1660 Q540,1580 1100,1660 L1100,1940 L-20,1940 Z" fill="#17161b" ${ST(8)}/>` + handAt(360, 1660, 60) + handAt(730, 1650, 60);
    return s + vign() + vign();
  }],
  // ---------------- 5. the key ----------------
  P11: ['Flash-back : l’officier descend la passerelle', () => {
    let s = `<g filter="url(#desat)"><rect width="1080" height="1920" fill="#0b1028"/>` + stars(80, 0, 500, 0.6);
    s += `<rect x="0" y="0" width="360" height="1920" fill="#101116" ${ST(8)}/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="180" cy="${200 + i * 160}" r="22" fill="#e8cf96" opacity="0.6" ${ST(4)}/>`).join('');
    s += `<rect x="0" y="1650" width="1080" height="270" fill="#2a2a30"/>`;
    s += glow(860, 760, 520, 'gWarm', 0.9) + `<rect x="850" y="760" width="16" height="900" fill="#1a1a1e"/><circle cx="858" cy="750" r="26" fill="#fff1c9"/>`;
    s += `<path d="M330,640 L470,620 L980,1660 L780,1700 Z" fill="#3d3128" ${ST(8)}/><path d="M330,560 L780,1600 M470,540 L980,1560" stroke="#2a2420" stroke-width="10"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${360 + i * 56},${700 + i * 110} L${510 + i * 56},${680 + i * 110}" stroke="#2a2420" stroke-width="5"/>`;
    s += `<path d="M560,1480 L240,1900 L470,1920 Z" fill="#000" opacity="0.45"/>`;
    s += F({ ...OFFICER, capLow: true, view: 'q', expr: 'neutre' }, 640, 1500, 0.72, true);
    s += `</g><rect width="1080" height="1920" fill="#1a2a5a" opacity="0.25" style="mix-blend-mode:multiply"/>`;
    return s + grain(0.18) + vign();
  }],
  P12: ['Zoom sur la poche : la clé apparaît', () => {
    let s = `<g filter="url(#desat)"><rect width="1080" height="1920" fill="#0b1028"/>` + glow(900, 200, 700, 'gWarm', 0.6);
    s += `<path d="M-40,-40 L1120,-40 L1120,1960 L-40,1960 Z" fill="#1d2747"/><path d="M560,-40 L520,1960" stroke="${INK}" stroke-width="8"/><path d="M540,-40 L300,500 L540,640" fill="#18203c" ${ST(8)}/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="340" cy="${760 + i * 230}" r="26" fill="#d9a441" ${ST(5)}/><circle cx="720" cy="${760 + i * 230}" r="26" fill="#d9a441" ${ST(5)}/>`;
    s += `</g>`;
    s += `<rect x="600" y="1180" width="400" height="420" rx="16" fill="#1d2747" ${ST(8)}/>`;
    s += glow(800, 1400, 360, 'gWarm', 1) + `<g transform="translate(800,1400) rotate(-28)"><circle cx="-120" cy="0" r="62" fill="none" stroke="#e6b450" stroke-width="26"/><rect x="-60" y="-13" width="230" height="26" rx="8" fill="#e6b450" ${ST(5)}/><path d="M120,13 L120,54 L146,54 L146,13 M160,13 L160,42 L170,42 L170,13" fill="#e6b450" ${ST(5)}/><path d="M-160,-30 Q-120,-52 -80,-30" stroke="#fff8d8" stroke-width="8" fill="none" opacity="0.8"/></g>`;
    s += `<rect x="600" y="1180" width="400" height="420" rx="16" fill="#1d2747" opacity="0.38"/><rect x="590" y="1150" width="420" height="90" rx="14" fill="#18203c" ${ST(8)}/><circle cx="800" cy="1215" r="16" fill="#d9a441" ${ST(4)}/>`;
    s += `<circle cx="760" cy="1340" r="10" fill="#ffffff" opacity="0.9"/>` + glow(760, 1340, 60, 'gWhite', 0.8);
    return s + grain(0.16) + vign();
  }],
  P13: ['Raccord : le coffre à jumelles fermé', () => {
    let s = sky(1920) + stars(120, 0, 700) + `<rect x="0" y="700" width="1080" height="1220" fill="#14131a"/>` + glow(540, 1000, 600, 'gCold', 0.4);
    s += `<rect x="220" y="700" width="640" height="760" rx="20" fill="#5a3f2a" ${ST(9)}/><rect x="280" y="760" width="520" height="300" rx="10" fill="#0d1430" ${ST(7)}/>`;
    s += `<g opacity="0.75"><circle cx="460" cy="910" r="70" fill="#1c1c22" ${ST(6)}/><circle cx="620" cy="910" r="70" fill="#1c1c22" ${ST(6)}/><rect x="460" y="880" width="160" height="60" fill="#1c1c22"/></g><path d="M300,780 L420,1040" stroke="#ffffff" stroke-opacity="0.2" stroke-width="18"/>`;
    s += `<rect x="470" y="1140" width="140" height="70" rx="10" fill="#b08a3e" ${ST(6)}/><path d="M495,1140 L495,1080 Q540,1030 585,1080 L585,1140" stroke="#9a9aa4" stroke-width="22" fill="none"/><rect x="480" y="1180" width="120" height="140" rx="18" fill="#c9a25a" ${ST(7)}/>`;
    s += `<circle cx="540" cy="1235" r="14" fill="#0d0b09"/><path d="M533,1240 L547,1240 L552,1285 L528,1285 Z" fill="#0d0b09"/>` + glow(540, 1250, 140, 'gWarm', 0.8);
    return s + vign();
  }],
  // ---------------- 6. the iceberg ----------------
  P14: ['La masse sombre, trois coups de cloche', () => {
    let s = `<rect width="1080" height="1920" fill="#060b24"/>` + stars(260, 0, 1080);
    s += `<path d="M120,1080 L230,860 L320,900 L420,700 L520,640 L600,760 L700,720 L820,900 L960,1080 Z" fill="#070a1a" stroke="#4a5fa8" stroke-opacity="0.45" stroke-width="5"/>`;
    s += `<rect y="1080" width="1080" height="840" fill="#020308"/><path d="M0,1080 L1080,1080" stroke="#8fa6ff" stroke-opacity="0.15" stroke-width="2"/>`;
    s += `<g transform="translate(860,330) rotate(-18)"><path d="M-70,0 Q-60,-120 0,-130 Q60,-120 70,0 Q0,24 -70,0 Z" fill="#b08a3e" ${ST(8)}/><circle cx="0" cy="18" r="16" fill="#7a5a2a" ${ST(5)}/></g><path d="M760,190 Q700,330 780,470 M960,200 Q1040,330 960,480" stroke="#ffffff" stroke-opacity="0.5" stroke-width="6" fill="none"/>`;
    s += `<path d="M850,360 L760,1500" stroke="#c9b48a" stroke-width="8"/>` + handAt(760, 1500, 58);
    s += `<path d="M-20,1700 Q540,1620 1100,1700 L1100,1940 L-20,1940 Z" fill="#17161b" ${ST(8)}/>`;
    return s + vign();
  }],
  P15: ['Passerelle : télégraphe et barre', () => {
    let s = `<rect width="1080" height="1920" fill="#2b1d14"/><rect y="300" width="1080" height="560" fill="#0a1236"/>` + stars(60, 300, 860);
    for (let x = 0; x <= 1080; x += 216) s += `<rect x="${x - 14}" y="300" width="28" height="560" fill="#3d2a1c" ${ST(5)}/>`;
    s += `<rect y="850" width="1080" height="1070" fill="#3d2a1c"/><rect y="1700" width="1080" height="220" fill="#241911"/>` + glow(320, 1200, 500, 'gWarm', 0.7);
    s += `<rect x="250" y="1120" width="80" height="560" fill="#b08a3e" ${ST(7)}/><circle cx="290" cy="1080" r="110" fill="#d9c49a" ${ST(8)}/><circle cx="290" cy="1080" r="78" fill="#f4ecd8" ${ST(4)}/><path d="M290,1080 L350,1020" stroke="#a03020" stroke-width="10" stroke-linecap="round"/>`;
    s += F({ ...OFFICER, view: 'q', pose: 'lever', expr: 'crie' }, 140, 1800, 0.78);
    s += F({ ...SAILOR, view: 'back', pose: 'wheel' }, 780, 1840, 0.82);
    s += `<circle cx="780" cy="1300" r="210" fill="none" stroke="#6b4a2e" stroke-width="30"/><circle cx="780" cy="1300" r="210" fill="none" stroke="${INK}" stroke-width="5"/>`;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<path d="M${780 + Math.cos(a) * 40},${1300 + Math.sin(a) * 40} L${780 + Math.cos(a) * 260},${1300 + Math.sin(a) * 260}" stroke="#6b4a2e" stroke-width="18" stroke-linecap="round"/>`; }
    s += `<circle cx="780" cy="1300" r="44" fill="#b08a3e" ${ST(6)}/>` + handAt(706, 1006 + 290, 26) + handAt(854, 1006 + 290, 26);
    s += `<g opacity="0.6">${Array.from({ length: 30 }, (_, i) => `<rect x="0" y="${i * 64}" width="${260 + (i % 4) * 80}" height="${8 + (i % 3) * 6}" fill="#ffffff" opacity="0.18"/>`).join('')}</g>`;
    return s + vign();
  }],
  P16: ['Vue du dessus : le navire vire, l’iceberg longe le flanc', () => img(TI + 'sb/p16.png')],
  P17: ['Contact : la glace racle la coque', () => {
    let s = img(TI + 'sb/p17.png');
    for (let i = 0; i < 18; i++) { const x = 340 + rnd() * 360, y = 700 + rnd() * 600, r = 10 + rnd() * 26; s += `<path d="M${x},${y - r} L${x + r},${y} L${x + r * 0.3},${y + r} L${x - r},${y + r * 0.4} Z" fill="#e8f2ff" ${ST(4)}/><path d="M${x},${y - r - 10} L${x},${y - r - 90}" stroke="#ffffff" stroke-opacity="0.4" stroke-width="4"/>`; }
    return s + `<g opacity="0.25">${img(TI + 'sb/p17.png', 'x="14" y="8"')}</g>`;
  }],
  P18a: ['Dans la cale : l’eau entre', () => {
    let s = `<rect width="1080" height="1920" fill="#20252e"/>`;
    for (let y = 0; y < 1500; y += 250) for (let x = 0; x < 1080; x += 360) { s += `<rect x="${x}" y="${y}" width="360" height="250" fill="#2e3440" ${ST(4)}/>`; for (let k = 0; k < 8; k++) s += `<circle cx="${x + 20 + k * 45}" cy="${y + 16}" r="5" fill="#4a5262"/>`; }
    s += glow(120, 900, 500, 'gWarm', 0.8) + `<rect x="0" y="700" width="200" height="360" rx="20" fill="#3a2a20" ${ST(7)}/><rect x="40" y="820" width="120" height="120" rx="12" fill="#ff8a3a"/>`;
    s += `<path d="M880,500 L940,620 L900,760 L960,900" stroke="#0a0a0c" stroke-width="16" fill="none"/>`;
    for (let i = 0; i < 26; i++) { const a = Math.PI + (-0.5 + i / 26) * 0.9, L = 300 + rnd() * 500; s += `<path d="M920,700 Q${920 + Math.cos(a) * L * 0.5},${700 + Math.sin(a) * L * 0.5 - 60} ${920 + Math.cos(a) * L},${700 + Math.sin(a) * L + 120}" stroke="${i % 3 ? '#bfe9ff' : '#ffffff'}" stroke-opacity="${0.5 + rnd() * 0.4}" stroke-width="${4 + rnd() * 8}" fill="none" stroke-linecap="round"/>`; }
    s += glow(860, 720, 260, 'gCyan', 0.9);
    s += F({ ...STOKER, view: 'q', pose: 'gate', expr: 'peur' }, 380, 1880, 0.95);
    s += water(1520, 420, 0.9);
    return s + vign();
  }],
  P18b: ['Schéma : les compartiments avant se remplissent', () => img(S2 + 'p18_schema.png')],
  // ---------------- 7. locked in ----------------
  P19a: ['Travelling coque → transformation en schéma', () => {
    let s = img(TI + 'sb/p19_solid.png');
    s += `<clipPath id="wipe"><path d="M640,0 L1080,0 L1080,1920 L440,1920 Z"/></clipPath><g clip-path="url(#wipe)">${img(TI + 'sb/p19_holo.png')}</g>`;
    s += `<path d="M640,0 L440,1920" stroke="#9fe6ff" stroke-width="26" opacity="0.35" filter="url(#soft)"/><path d="M640,0 L440,1920" stroke="#e9fbff" stroke-width="5"/>`;
    for (let i = 0; i < 40; i++) { const t = rnd(); s += `<circle cx="${640 - 200 * t + (rnd() - 0.5) * 40}" cy="${t * 1920}" r="${1 + rnd() * 3}" fill="#bff1ff" opacity="${0.4 + rnd() * 0.6}"/>`; }
    return s;
  }],
  P19b: ['Schéma : troisième classe, grilles fermées', () => img(S2 + 'schema_final.png')],
  P20: ['Couloir inondé : ils courent vers nous', () => {
    const vx = 540, vy = 860;
    let s = `<rect width="1080" height="1920" fill="#3a404e"/>`;
    s += `<path d="M0,0 L${vx - 120},${vy - 90} L${vx - 120},${vy + 110} L0,1920 Z" fill="#8f97a8"/><path d="M1080,0 L${vx + 120},${vy - 90} L${vx + 120},${vy + 110} L1080,1920 Z" fill="#6f7788"/>`;
    s += `<rect x="${vx - 120}" y="${vy - 90}" width="240" height="200" fill="#1a1e28"/>`;
    for (const k of [0.15, 0.35, 0.6]) { const x = vx - 120 - (vx - 120) * (1 - k), y0 = vy - 90 - (vy - 90) * (1 - k), y1 = vy + 110 + (1920 - vy - 110) * (1 - k); s += `<path d="M${x},${y0 + (y1 - y0) * 0.25} L${x},${y1 - (y1 - y0) * 0.12}" stroke="${INK}" stroke-width="5"/><path d="M${1080 - x},${y0 + (y1 - y0) * 0.25} L${1080 - x},${y1 - (y1 - y0) * 0.12}" stroke="${INK}" stroke-width="5"/>`; }
    for (const dx of [-60, 0, 60]) s += `<path d="M${vx + dx * 0.4},${vy - 90} L${vx + dx * 5},0" stroke="#2a2e38" stroke-width="10"/>`;
    for (const k of [0.2, 0.45, 0.75]) { const y = (vy - 90) * (1 - k) + 0, x = vx; s += glow(x, y + 30, 140 * (1 + k * 3), 'gWarm', 0.9) + `<circle cx="${x}" cy="${y + 30}" r="${8 + k * 18}" fill="#fff1c9"/>`; }
    s += `<path d="M0,1500 L${vx - 120},${vy + 110} L${vx + 120},${vy + 110} L1080,1500 L1080,1920 L0,1920 Z" fill="#1b3e66"/>`;
    for (let i = 0; i < 10; i++) s += `<path d="M${200 + i * 70},${1060 + i * 90} l${60 + i * 10},0" stroke="#ffcf8a" stroke-opacity="0.35" stroke-width="${3 + i}"/>`;
    s += F({ ...OLD, pose: 'runF', expr: 'peur' }, 470, 1090, 0.24) + F({ ...WOMAN, pose: 'runF', expr: 'peur' }, 620, 1250, 0.42) + F({ ...MAN, pose: 'runF', expr: 'crie' }, 380, 1720, 0.8);
    s += `<path d="M0,1560 Q540,1500 1080,1560 L1080,1920 L0,1920 Z" fill="#1b3e66" opacity="0.75"/>`;
    for (let i = 0; i < 26; i++) s += `<circle cx="${300 + rnd() * 200}" cy="${1600 + rnd() * 80}" r="${3 + rnd() * 6}" fill="#dff3ff" opacity="0.8"/>`;
    return s + vign();
  }],
  P21: ['Il secoue la grille', () => {
    let s = `<rect width="1080" height="1920" fill="#1a1f2c"/>` + glow(260, 300, 700, 'gWarm', 0.6);
    for (let i = 0; i < 14; i++) { const x = 60 + (i % 7) * 160, y = 520 + Math.floor(i / 7) * 160; s += `<circle cx="${x}" cy="${y}" r="56" fill="#5a6070" opacity="0.5"/><rect x="${x - 70}" y="${y + 60}" width="140" height="120" rx="30" fill="#3a3f4c" opacity="0.5"/>`; }
    s += F({ ...MAN, pose: 'gate', expr: 'crie' }, 540, 2050, 1.5);
    s += bars(60, 1020, 160, -20, 1960, 34, [700, 1520]);
    s += handAt(540 - 64 * 1.5, 2050 - 660 * 1.5, 44) + handAt(540 + 64 * 1.5, 2050 - 700 * 1.5, 44);
    s += `<path d="M470,1536 Q540,1640 610,1536" stroke="#8a8f9c" stroke-width="12" fill="none"/><rect x="500" y="1600" width="80" height="90" rx="12" fill="#b08a3e" ${ST(6)}/>`;
    for (const x of [150, 300, 780, 930]) s += `<path d="M${x - 30},620 Q${x - 50},660 ${x - 30},700 M${x + 30},620 Q${x + 50},660 ${x + 30},700" stroke="#ffffff" stroke-opacity="0.5" stroke-width="5" fill="none"/>`;
    return s + vign();
  }],
  P22: ['Contrechamp : les visages derrière les barreaux', () => {
    let s = `<rect width="1080" height="1920" fill="#232a3a"/>` + glow(540, 380, 600, 'gWarm', 0.75);
    s += `<path d="M540,0 L540,300" ${ST(5)}/><g transform="rotate(14,540,0)"><path d="M480,300 L600,300 L580,360 L500,360 Z" fill="#3a3530" ${ST(5)}/><circle cx="540" cy="372" r="22" fill="#fff1c9"/></g><path d="M440,420 Q540,470 640,420" stroke="#ffffff" stroke-opacity="0.35" stroke-width="5" fill="none"/>`;
    s += F({ ...OLD, expr: 'triste' }, 190, 1900, 0.95) + F({ ...WOMAN, pose: 'hug', expr: 'peur' }, 560, 1960, 1.05) + F({ ...KID, view: 'q', expr: 'peur' }, 690, 1960, 0.85) + F({ ...SECOND, expr: 'inquiet' }, 930, 1900, 0.9);
    s += water(1700, 240, 0.85);
    s += bars(80, 1000, 230, -20, 1960, 30, [560, 1450]);
    return s + vign();
  }],
  // ---------------- 8. lifeboats ----------------
  P23: ['Vue du dessus : 20 canots face à la foule', () => img(S2 + 'p23_schema.png')],
  P24: ['Aux bossoirs : la bousculade', () => {
    let s = sky(1920) + stars(160, 0, 900);
    s += `<g transform="rotate(-5,540,1200)">`;
    s += `<path d="M700,200 Q900,200 900,420 L900,520" stroke="#1a1a1e" stroke-width="30" fill="none"/><path d="M700,200 Q900,200 900,420 L900,520" stroke="${INK}" stroke-width="5" fill="none"/><path d="M640,360 L640,560 M900,520 L900,560" stroke="#c9b48a" stroke-width="6"/>`;
    s += `<path d="M560,560 L1000,560 Q980,700 880,720 L680,720 Q580,700 560,560 Z" fill="#eceae2" ${ST(8)}/><path d="M560,560 L1000,560" stroke="#8a6a4a" stroke-width="14"/>`;
    s += `<rect x="-40" y="1000" width="1160" height="1000" fill="#5b4a3a"/>` + Array.from({ length: 12 }, (_, i) => `<path d="M-40,${1020 + i * 80} L1120,${1020 + i * 80}" stroke="#3d3128" stroke-width="4"/>`).join('');
    s += `<rect x="-40" y="980" width="1160" height="20" fill="#e8e4da" ${ST(5)}/>`;
    s += glow(160, 700, 400, 'gWarm', 0.7) + `<circle cx="160" cy="700" r="20" fill="#fff1c9"/>`;
    s += F({ ...STOKER, pose: 'help', expr: 'crie' }, 700, 1240, 0.6);
    s += F({ ...OFFICER, view: 'q', pose: 'block', expr: 'crie' }, 900, 1760, 0.85, true);
    s += F({ ...MAN, pose: 'help', expr: 'crie' }, 160, 1900, 0.9) + F({ ...WOMAN, pose: 'hug', expr: 'peur' }, 420, 1900, 0.88) + F({ ...KID, expr: 'peur' }, 540, 1920, 0.7) + F({ ...GENT, view: 'q', pose: 'point', expr: 'crie' }, 660, 1960, 0.8);
    s += `</g>`;
    return s + vign();
  }],
  P25: ['Le saut', () => {
    let s = sky(1920) + stars(140, 0, 1200);
    s += `<g transform="rotate(8,540,960)"><rect x="-200" y="-200" width="620" height="2400" fill="#121319" ${ST(8)}/><rect x="-200" y="-200" width="620" height="420" fill="#e8e9ec" ${ST(8)}/>`;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) s += `<circle cx="${40 + r * 120}" cy="${400 + i * 120}" r="16" fill="#f3d08a" ${ST(3)}/>`;
    s += `</g>`;
    s += water(1640, 300, 1) + `<ellipse cx="740" cy="1700" rx="120" ry="26" fill="none" stroke="#ffffff" stroke-width="8" opacity="0.8"/><ellipse cx="740" cy="1700" rx="190" ry="40" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.4"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M${600 + i * 14},${380 - (i % 3) * 30} L${600 + i * 14},${600 - (i % 4) * 40}" stroke="#ffffff" stroke-opacity="0.35" stroke-width="5"/>`;
    s += `<g transform="rotate(-12,690,1000)">${F({ ...MAN, hair: 'crop', pose: 'fall', expr: 'peur' }, 690, 1180, 0.62)}</g>`;
    return s + vign();
  }],
  // ---------------- 9. cold ----------------
  P26: ['Au ras de l’eau : le froid', () => {
    let s = `<g filter="url(#desat)">` + sky(1920) + stars(120, 0, 900);
    s += F({ ...MAN, hair: 'crop', expr: 'peur', pose: 'help' }, 540, 2090, 1.4);
    s += `<rect x="350" y="1180" width="380" height="140" rx="20" fill="#f1eee6" ${ST(7)}/><path d="M440,1180 L440,1320 M640,1180 L640,1320" stroke="#c9c2b0" stroke-width="10"/>`;
    s += water(1290, 700, 0.95) + `<path d="M260,1290 Q540,1260 820,1290" stroke="#ffffff" stroke-opacity="0.6" stroke-width="6" fill="none"/>`;
    s += `</g>`;
    for (const [x, y, r] of [[620, 1010, 46], [680, 950, 64], [740, 890, 56]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="0.18" filter="url(#soft)"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${420 + rnd() * 240}" cy="${640 + rnd() * 120}" r="${1.5 + rnd() * 3}" fill="#ffffff" opacity="0.8"/>`;
    s += `<rect width="1080" height="1920" fill="#6a9cff" opacity="0.12" style="mix-blend-mode:screen"/>`;
    return s + vign();
  }],
  P27: ['Plan large : le silence', () => {
    let s = sky(820) + stars(260, 0, 800) + `<rect y="820" width="1080" height="1100" fill="url(#sea)"/><path d="M0,820 L1080,820" stroke="#8fa6ff" stroke-opacity="0.2" stroke-width="2"/><rect y="760" width="1080" height="120" fill="#8fa6ff" opacity="0.08" filter="url(#soft)"/>`;
    for (const x of [140, 330, 600, 820, 990]) s += `<path d="M${x - 24},818 L${x + 24},818 L${x + 16},826 L${x - 16},826 Z" fill="#0a0c14"/>` + glow(x + 10, 810, 26, 'gWarmS', 1);
    for (let i = 0; i < 46; i++) { const d = rnd(), y = 860 + d * d * 1000, k = 0.25 + d * 1.6, x = rnd() * 1080; s += `<rect x="${x - 22 * k}" y="${y - 8 * k}" width="${44 * k}" height="${16 * k}" rx="${4 * k}" fill="#d9d4c6"/><circle cx="${x}" cy="${y - 18 * k}" r="${14 * k}" fill="#9aa0ac"/>`; }
    return s + vign();
  }],
  // ---------------- 10. the end ----------------
  P28: ['La poupe se dresse, les lumières s’éteignent', () => {
    let s = sky(1920) + stars(300, 0, 1500);
    s += `<g transform="rotate(-12,560,1500)">`;
    // hull side seen in profile, standing on its broken end: deck side on the left, keel on the right, counter stern at the top
    s += `<path d="M400,1520 L400,520 L470,520 L470,470 L520,470 Q520,300 600,250 Q690,220 720,300 L730,1520 Z" fill="#06070c" stroke="#4a5a96" stroke-opacity="0.7" stroke-width="5"/>`;
    s += `<path d="M470,520 L470,1520 M520,470 L520,1520" stroke="#20263c" stroke-width="4"/>`;
    for (let y = 560; y < 1480; y += 46) for (const x of [560, 610, 660]) s += `<circle cx="${x}" cy="${y}" r="6" fill="#151a2a"/>`;
    s += `<path d="M728,330 L790,300 L800,420 L732,440 Z" fill="#0b0d16" stroke="#4a5a96" stroke-opacity="0.7" stroke-width="4"/>`;
    s += `<g transform="translate(760,520)"><ellipse cx="0" cy="-34" rx="16" ry="38" fill="#141826" stroke="#4a5a96" stroke-opacity="0.7" stroke-width="3"/><ellipse cx="0" cy="34" rx="16" ry="38" fill="#141826" stroke="#4a5a96" stroke-opacity="0.7" stroke-width="3"/><circle r="10" fill="#22283c"/></g><path d="M730,520 L760,520" stroke="#2a3048" stroke-width="10"/>`;
    for (let i = 0; i < 46; i++) s += `<circle cx="${392 + rnd() * 20}" cy="${560 + rnd() * 700}" r="3" fill="#7a86b0" opacity="0.9"/>`;
    s += `<path d="M400,1500 L430,1470 L460,1505 L500,1460 L540,1500 L580,1470 L620,1510 L660,1475 L700,1505 L730,1480" stroke="#0a0c14" stroke-width="10" fill="none"/>`;
    s += `</g>`;
    s += `<rect y="1500" width="1080" height="420" fill="url(#sea)"/><path d="M300,1505 Q560,1470 820,1505" stroke="#ffffff" stroke-width="8" opacity="0.6" fill="none"/>`;
    for (const [x, y, k] of [[150, 1720, 1], [920, 1660, 0.8]]) s += `<path d="M${x - 120 * k},${y} L${x + 120 * k},${y} L${x + 90 * k},${y + 40 * k} L${x - 90 * k},${y + 40 * k} Z" fill="#05060a"/>` + glow(x + 80 * k, y - 20, 50, 'gWarmS', 1);
    return s + vign();
  }],
  P29: ['La mer redevient lisse, les étoiles', () => img(TI + 'sb/p29.png')],
};
