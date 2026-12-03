// Character kit. Body base measured on the style reference (proportions only, no costume):
//  head = 1 D (diameter), total height ~4.3 D, torso ~1 D wide x 1.5 D tall, limbs = straight tubes ~0.2 D thick,
//  hands = dark grey discs ~0.3 D at hip height slightly inside the torso edges, short neck, grey disc on top of the torso.
//  Skin: white core fading to cool grey at the rim, thick warm-black outline. Costumes, hair and faces are our own.
const INK = '#15110d';
let UID = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const tone = (h, k) => toHex(hex(h).map((v) => (k < 1 ? v * k : v + (255 - v) * (k - 1))));
const A = (o) => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');

function defs() {
  return `<radialGradient id="skin" cx="0.46" cy="0.42" r="0.62"><stop offset="0" stop-color="#ffffff"/><stop offset="0.34" stop-color="#fbfbfc"/><stop offset="0.62" stop-color="#dfe0e4"/><stop offset="0.86" stop-color="#b3b6be"/><stop offset="1" stop-color="#8f939e"/></radialGradient>
<radialGradient id="skinLimb" cx="0.4" cy="0.4" r="0.8"><stop offset="0" stop-color="#f4f5f7"/><stop offset="1" stop-color="#b9bcc4"/></radialGradient>
<radialGradient id="hand" cx="0.38" cy="0.34" r="0.7"><stop offset="0" stop-color="#5c5c62"/><stop offset="1" stop-color="#303035"/></radialGradient>
<linearGradient id="disc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8b9bd"/><stop offset="1" stop-color="#97989d"/></linearGradient>
<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`;
}

// straight limb: ink outline, cloth fill, a soft shade on the side away from the key light (upper left)
function tube(x1, y1, x2, y2, col, w = 28, ol = 7, split = null, col2 = null) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  let nx = -uy, ny = ux; if (nx < 0) { nx = -nx; ny = -ny; }
  const seg = (a, b, c, wd, cap = 'round') => `<path d="M${a[0]},${a[1]} L${b[0]},${b[1]}" stroke="${c}" stroke-width="${wd}" stroke-linecap="${cap}" fill="none"/>`;
  const p1 = [x1, y1], p2 = [x2, y2];
  let s = seg(p1, p2, INK, w + 2 * ol) + seg(p1, p2, col, w);
  const sh = (a, b, c) => seg([a[0] + nx * w * 0.26 + ux * w * 0.3, a[1] + ny * w * 0.26 + uy * w * 0.3], [b[0] + nx * w * 0.26 - ux * w * 0.3, b[1] + ny * w * 0.26 - uy * w * 0.3], tone(c, 0.78), w * 0.34);
  if (split !== null && col2) {
    const pm = [x1 + (x2 - x1) * split, y1 + (y2 - y1) * split];
    s += sh(p1, pm, col) + seg(pm, p2, col2, w, 'round') + seg(pm, [pm[0] + ux * 2, pm[1] + uy * 2], col2, w, 'butt') + sh(pm, p2, col2);
  } else s += sh(p1, p2, col);
  return s;
}
const handAt = (x, y, r = 29) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hand)" stroke="${INK}" stroke-width="7"/>`;
const shoe = (x, y, dir, col = '#2a282c') => `<ellipse cx="${x + dir * 10}" cy="${y}" rx="44" ry="19" fill="${col}" stroke="${INK}" stroke-width="7"/><ellipse cx="${x + dir * 2}" cy="${y - 7}" rx="16" ry="5" fill="#ffffff" opacity="0.14"/>`;

// ---------------- face ----------------
function eye(x, y, rx, ry, big = false) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0d0b09"/>` + (big ? `<circle cx="${x - rx * 0.3}" cy="${y - ry * 0.35}" r="${rx * 0.32}" fill="#ffffff"/>` : '');
}
const brow = (x1, y1, x2, y2, col = INK, w = 7) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
function face(view, expr, o, part = 'base') {
  if (view === 'back') return '';
  const bc = o.browCol || INK, bw = o.thickBrows ? 10 : 7, my = o.moustache ? 12 : 0;
  // eye placement per view (head centre 0,0, radius 100)
  const E = view === 'front' ? [[-28, -24, 1], [28, -24, 1]] : view === 'q' ? [[6, -24, 0.86], [56, -24, 1]] : [[66, -22, 1]];
  const mx = view === 'front' ? 0 : view === 'q' ? 34 : 74;
  let s = '';
  const big = expr === 'peur';
  for (const [x, y, k] of E) {
    if (expr === 'triste') s += `<path d="M${x - 7 * k},${y - 2} Q${x},${y + 12} ${x + 7 * k},${y - 2} Z" fill="#0d0b09"/>`;
    else if (expr === 'soulage') s += `<path d="M${x - 8 * k},${y + 3} Q${x},${y - 10} ${x + 8 * k},${y + 3}" stroke="#0d0b09" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    else if (o.blink) s += `<path d="M${x - 8 * k},${y} L${x + 8 * k},${y}" stroke="#0d0b09" stroke-width="5" stroke-linecap="round"/>`;
    else s += eye(x, y, (big ? 8.5 : 6.6) * k, big ? 12.5 : 9.6, big);
  }
  // brows: [inner offset y, outer offset y]
  const B = { neutre: null, inquiet: [-52, -42], peur: [-60, -50], crie: [-38, -54], triste: [-48, -38], determine: [-38, -48], soulage: [-50, -48] }[expr];
  if (part === 'brows') { let b = ''; if (o.capLow) return '';
  if (B) for (const [x, y, k] of E) {
    const inner = view === 'front' ? (x < 0 ? 1 : -1) : -1; // inner end points to the nose
    const xi = x + inner * 6 * k, xo = x - inner * 16 * k;
    b += brow(xi, B[0] + (y + 24), xo, B[1] + (y + 24), bc, bw);
  } else if (o.thickBrows) for (const [x, y, k] of E) b += brow(x - 12 * k, y - 20, x + 12 * k, y - 20, bc, bw);
  return b; }
  // mouth (sits under a moustache when there is one)
  const m = { neutre: '', inquiet: `<path d="M${mx - 12},${44 + my} Q${mx - 4},${38 + my} ${mx},${44 + my} Q${mx + 4},${50 + my} ${mx + 12},${44 + my}" stroke="#0d0b09" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    peur: `<ellipse cx="${mx}" cy="${48 + my}" rx="${view === 'p' ? 8 : 12}" ry="16" fill="#2a1416" stroke="#0d0b09" stroke-width="4"/>`,
    crie: `<path d="M${mx - (view === 'p' ? 14 : 30)},${36 + my} Q${mx},${30 + my} ${mx + (view === 'p' ? 18 : 30)},${36 + my} Q${mx + 24},${86 + my} ${mx},${88 + my} Q${mx - 24},${86 + my} ${mx - (view === 'p' ? 14 : 30)},${36 + my} Z" fill="#2a1416" stroke="#0d0b09" stroke-width="5"/><path d="M${mx - 14},${74 + my} Q${mx},${66 + my} ${mx + 14},${74 + my} Q${mx},${84 + my} ${mx - 14},${74 + my} Z" fill="#8c4a4a"/>`,
    triste: `<path d="M${mx - 16},${52 + my} Q${mx},${40 + my} ${mx + 16},${52 + my}" stroke="#0d0b09" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    determine: `<path d="M${mx - 15},${46 + my} L${mx + 15},${46 + my}" stroke="#0d0b09" stroke-width="5" stroke-linecap="round"/>`,
    soulage: `<path d="M${mx - 20},${40 + my} Q${mx},${62 + my} ${mx + 20},${40 + my}" stroke="#0d0b09" stroke-width="5" fill="none" stroke-linecap="round"/>` }[expr] || '';
  if (o.talk > 0.05 && part === 'base') return s + `<ellipse cx="${mx}" cy="${46 + my}" rx="${view === 'p' ? 7 : 11}" ry="${3 + 11 * o.talk}" fill="#2a1416" stroke="#0d0b09" stroke-width="4"/>`;
  return s + m;
}

// ---------------- hair, hats, facial hair (head-local, centre 0,0, R 100) ----------------
function hairBehind(view, o) {
  const c = o.hairCol, s = `stroke="${INK}" stroke-width="8"`;
  if (o.hair === 'bun' && view !== 'back') return view === 'p' ? `<circle cx="-92" cy="-48" r="36" fill="${c}" ${s}/>` : `<circle cx="${view === 'q' ? -40 : 0}" cy="-106" r="34" fill="${c}" ${s}/>`;
  if (o.hair === 'updo') return `<path d="M-112,-10 Q-132,-150 0,-152 Q132,-150 112,-10 Z" fill="${c}" ${s}/>`;
  return '';
}
function hairInside(view, o) { // clipped to the head disc
  const c = o.hairCol;
  switch (o.hair) {
    case 'cap': case 'kidcap':
      if (view === 'back') return `<path d="M-110,-60 L110,-60 L110,78 Q0,96 -110,78 Z" fill="${c}"/>`;
      if (view === 'p') return `<path d="M-110,-60 L-62,-60 Q-74,0 -60,44 L-110,60 Z" fill="${c}"/><path d="M-2,-58 L16,-58 L13,4 Q4,0 -2,-58 Z" fill="${c}"/>`;
      return view === 'q' ? `<path d="M-104,-58 L-78,-58 L-80,24 Q-96,16 -104,-58 Z" fill="${c}"/>` : `<path d="M-104,-58 L-80,-58 L-82,26 Q-96,18 -104,-58 Z" fill="${c}"/><path d="M104,-58 L80,-58 L82,26 Q96,18 104,-58 Z" fill="${c}"/>`;
    case 'bun':
      if (view === 'back') return `<path d="M-110,-110 L110,-110 L110,40 Q0,64 -110,40 Z" fill="${c}"/>`;
      if (view === 'p') return `<path d="M-110,-110 L80,-110 Q70,-70 40,-58 Q10,-50 0,-30 Q-8,10 -6,40 L-110,60 Z" fill="${c}"/>`;
      return `<path d="M-110,-110 L110,-110 L110,-4 Q96,-50 ${view === 'q' ? 50 : 40},-56 Q${view === 'q' ? 24 : 10},-60 ${view === 'q' ? 20 : 0},-44 Q${view === 'q' ? 10 : -10},-60 ${view === 'q' ? -30 : -40},-56 Q-96,-50 -110,-4 Z" fill="${c}"/>`;
    case 'updo':
      if (view === 'back') return `<path d="M-110,-110 L110,-110 L110,30 Q0,56 -110,30 Z" fill="${c}"/>`;
      return `<path d="M-110,-110 L110,-110 L110,-10 Q90,-58 30,-62 Q0,-50 -30,-62 Q-90,-58 -110,-10 Z" fill="${c}"/>`;
    case 'crop':
      if (view === 'back') return `<path d="M-110,-110 L110,-110 L110,30 Q0,48 -110,30 Z" fill="${c}"/>`;
      if (view === 'p') return `<path d="M-110,-110 L90,-110 Q70,-76 40,-70 Q0,-64 -10,-30 L-10,20 L-110,40 Z" fill="${c}"/>`;
      return `<path d="M-110,-110 L110,-110 L110,-10 Q98,-62 40,-70 Q0,-74 -40,-70 Q-98,-62 -110,-10 Z" fill="${c}"/>`;
    case 'bald':
      if (view === 'back') return `<path d="M-110,-20 Q0,-6 110,-20 L110,40 Q0,60 -110,40 Z" fill="${c}"/>`;
      if (view === 'p') return `<path d="M-110,-30 Q-40,-20 -10,-24 L-6,30 L-110,40 Z" fill="${c}"/>`;
      return `<path d="M-110,-40 Q-90,-30 -84,30 L-110,30 Z" fill="${c}"/><path d="M110,-40 Q90,-30 84,30 L110,30 Z" fill="${c}"/>`;
    case 'top': case 'officer':
      if (view === 'back') return `<path d="M-110,-110 L110,-110 L110,74 Q0,94 -110,74 Z" fill="${c}"/>`;
      if (view === 'p') return `<path d="M-110,-40 L-14,-40 L-14,24 L-110,44 Z" fill="${c}"/>`;
      return `<path d="M-104,-36 L-82,-36 L-84,22 Q-96,14 -104,-36 Z" fill="${c}"/><path d="M104,-36 L82,-36 L84,22 Q96,14 104,-36 Z" fill="${c}"/>`;
  }
  return '';
}
function hairOver(view, o) { // hats and facial hair, drawn over the outline
  const s = `stroke="${INK}" stroke-width="8" stroke-linejoin="round"`;
  const dir = view === 'front' || view === 'back' ? 0 : 1;
  let out = '';
  const hc = o.hatCol;
  if (o.hair === 'cap' || o.hair === 'kidcap') {
    out += `<path d="M-104,-58 Q-112,-140 -6,-142 Q100,-140 106,-70 Q60,-56 0,-60 Q-60,-58 -104,-58 Z" fill="${hc}" ${s}/>`;
    for (let i = 0; i < 9; i++) out += `<path d="M${-80 + i * 20},${-112 + (i % 2) * 22} l12,-4" stroke="${tone(hc, 1.25)}" stroke-width="4" stroke-linecap="round"/>`;
    out += `<circle cx="-4" cy="-138" r="9" fill="${hc}" ${s.replace('8', '5')}/>`;
    if (view === 'front') out += `<path d="M-66,-60 Q0,-34 66,-60 Q0,-48 -66,-60 Z" fill="${tone(hc, 0.7)}" ${s}/>`;
    else if (view !== 'back') out += `<path d="M48,-64 Q118,-52 138,-66 Q112,-80 70,-72 Z" fill="${tone(hc, 0.7)}" ${s}/>`;
  }
  if (o.hair === 'top') {
    const x0 = dir ? -8 : 0;
    out += `<path d="M${x0 - 62},-84 L${x0 - 66},-262 L${x0 + 66},-262 L${x0 + 62},-84 Z" fill="${hc}" ${s}/>`;
    out += `<path d="M${x0 - 63},-112 L${x0 + 63},-112 L${x0 + 62},-86 L${x0 - 62},-86 Z" fill="#2c2b33"/>`;
    out += `<path d="M${x0 - 38},-250 L${x0 - 30},-120" stroke="#ffffff" stroke-opacity="0.18" stroke-width="10" stroke-linecap="round"/>`;
    out += `<ellipse cx="${x0}" cy="-84" rx="${view === 'p' ? 96 : 106}" ry="18" fill="${hc}" ${s}/>`;
  }
  if (o.hair === 'officer' && o.capLow) { // cap pulled down over the eyes (the officer with the key)
    out += `<path d="M-100,-40 Q-106,-116 0,-120 Q106,-116 100,-40 Z" fill="${hc}" ${s}/>`;
    out += `<rect x="-98" y="-46" width="196" height="28" fill="#141418" ${s}/>`;
    if (view !== 'back') out += `<circle cx="${view === 'front' ? 0 : 40}" cy="-76" r="11" fill="#d9a441" stroke="${INK}" stroke-width="4"/>`;
    if (view === 'front') out += `<path d="M-76,-18 Q0,30 76,-18 Q0,-2 -76,-18 Z" fill="#0c0c10" ${s}/>`;
    else if (view !== 'back') out += `<path d="M40,-20 Q124,0 136,-24 Q104,-34 70,-28 Z" fill="#0c0c10" ${s}/>`;
  } else if (o.hair === 'officer') {
    out += `<path d="M-100,-80 Q-106,-148 0,-152 Q106,-148 100,-80 Z" fill="${hc}" ${s}/>`;
    out += `<rect x="-98" y="-86" width="196" height="28" fill="#141418" ${s}/>`;
    if (view !== 'back') out += `<circle cx="${view === 'front' ? 0 : 40}" cy="-114" r="11" fill="#d9a441" stroke="${INK}" stroke-width="4"/>`;
    if (view === 'front') out += `<path d="M-72,-58 Q0,-30 72,-58 Q0,-44 -72,-58 Z" fill="#0c0c10" ${s}/>`;
    else if (view !== 'back') out += `<path d="M44,-60 Q120,-46 132,-64 Q104,-72 70,-68 Z" fill="#0c0c10" ${s}/>`;
  }
  if (o.hat) {
    const x0 = dir ? 8 : 0, k = view === 'p' ? 0.86 : 1, w = (n) => n * k;
    if (o.hat === 'bowler') {
      out += `<path d="M${x0 - w(76)},-70 Q${x0 - w(80)},-176 ${x0},-178 Q${x0 + w(80)},-176 ${x0 + w(76)},-70 Z" fill="${hc}" ${s}/>`;
      out += `<path d="M${x0 - w(76)},-92 L${x0 + w(76)},-92 L${x0 + w(76)},-72 L${x0 - w(76)},-72 Z" fill="${tone(hc, 0.6)}"/>`;
      out += `<path d="M${x0 - w(112)},-62 Q${x0},-84 ${x0 + w(112)},-62 Q${x0},-50 ${x0 - w(112)},-62 Z" fill="${hc}" ${s}/>`;
      out += `<path d="M${x0 - 40},-160 Q${x0 - 50},-120 ${x0 - 44},-100" stroke="#fff" stroke-opacity="0.2" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    } else if (o.hat === 'boater') {
      const st = o.hatCol || '#d8c08a';
      out += `<path d="M${x0 - w(124)},-70 Q${x0},-94 ${x0 + w(124)},-70 Q${x0},-48 ${x0 - w(124)},-70 Z" fill="${st}" ${s}/>`;
      out += `<path d="M${x0 - w(70)},-76 L${x0 - w(66)},-140 L${x0 + w(66)},-140 L${x0 + w(70)},-76 Z" fill="${st}" ${s}/>`;
      out += `<path d="M${x0 - w(69)},-100 L${x0 + w(69)},-100 L${x0 + w(70)},-80 L${x0 - w(70)},-80 Z" fill="${o.ribbon || '#2a2f4a'}"/>`;
      for (let i = 0; i < 6; i++) out += `<path d="M${x0 - w(60) + i * w(24)},-136 l0,30" stroke="${tone(st, 0.8)}" stroke-width="3"/>`;
    } else if (o.hat === 'ladyhat') {
      out += `<path d="M${x0 - w(78)},-80 Q${x0 - w(70)},-170 ${x0},-170 Q${x0 + w(70)},-170 ${x0 + w(78)},-80 Z" fill="${hc}" ${s}/>`;
      out += `<path d="M${x0 - w(156)},-74 Q${x0},-118 ${x0 + w(156)},-74 Q${x0},-40 ${x0 - w(156)},-74 Z" fill="${hc}" ${s}/>`;
      out += `<path d="M${x0 - w(76)},-108 L${x0 + w(76)},-108 L${x0 + w(77)},-88 L${x0 - w(77)},-88 Z" fill="${o.ribbon || '#7a2a3a'}"/>`;
      out += `<circle cx="${x0 + w(52)}" cy="-112" r="20" fill="${o.flower || '#e6c6c0'}" ${s.replace('8', '5')}/><circle cx="${x0 + w(28)}" cy="-118" r="14" fill="${o.flower || '#e6c6c0'}" ${s.replace('8', '5')}/>`;
    } else if (o.hat === 'scarf') {
      const sc = hc || '#6a5a4a';
      if (view === 'back') out += `<path d="M-108,40 Q-118,-120 0,-122 Q118,-120 108,40 Q0,70 -108,40 Z" fill="${sc}" ${s}/><path d="M-20,50 L-40,110 L0,90 L40,110 L20,50 Z" fill="${sc}" ${s}/>`;
      else out += `<path d="M${x0 - 110},30 Q${x0 - 120},-122 ${x0},-124 Q${x0 + 120},-122 ${x0 + 110},30 Q${x0 + 96},-40 ${x0 + 58},-60 Q${x0},-72 ${x0 - 58},-60 Q${x0 - 96},-40 ${x0 - 110},30 Z" fill="${sc}" ${s}/>`;
      out += `<path d="M${x0 - 70},-110 Q${x0},-96 ${x0 + 70},-110" stroke="${tone(sc, 0.75)}" stroke-width="5" fill="none"/>`;
    }
  }
  if (o.hair === 'updo' && o.feather) out += `<path d="M58,-128 Q118,-196 96,-238 Q86,-170 46,-134 Z" fill="#f2efe8" ${s.replace('8', '5')}/>`;
  // facial hair
  const fc = o.beardCol || o.hairCol;
  if (o.beard === 'full' && view !== 'back') {
    if (view === 'front') out += `<path d="M-92,-6 Q-92,72 -38,100 Q0,118 38,100 Q92,72 92,-6 Q72,26 36,30 Q0,22 -36,30 Q-72,26 -92,-6 Z" fill="${fc}" ${s}/>`;
    else if (view === 'q') out += `<path d="M-40,8 Q-40,80 10,104 Q50,116 86,80 Q102,40 98,-2 Q84,24 60,28 Q30,22 6,30 Q-24,30 -40,8 Z" fill="${fc}" ${s}/>`;
    else out += `<path d="M-6,0 Q-14,70 30,100 Q74,112 98,60 Q104,26 100,0 Q80,26 58,24 Q30,26 -6,0 Z" fill="${fc}" ${s}/>`;
  }
  if (o.beard === 'goatee' && view !== 'back') { const x = view === 'front' ? 0 : view === 'q' ? 34 : 78; out += `<path d="M${x - 14},${58} Q${x},${96} ${x + 14},${58} Q${x},${66} ${x - 14},${58} Z" fill="${fc}" ${s.replace('8', '5')}/>`; }
  if (o.moustache && view !== 'back') {
    const k = view === 'front' ? 1 : view === 'q' ? 0.82 : 0.5, x = view === 'front' ? 0 : view === 'q' ? 34 : 80;
    const sh = o.moustache === 'waxed'
      ? `M${x - 44 * k},${16} Q${x - 22 * k},${38} ${x},${26} Q${x + 22 * k},${38} ${x + 44 * k},${16} Q${x + 30 * k},${34} ${x},${34} Q${x - 30 * k},${34} ${x - 44 * k},${16} Z`
      : o.moustache === 'big'
        ? `M${x - 52 * k},${44} Q${x - 40 * k},${6} ${x},${14} Q${x + 40 * k},${6} ${x + 52 * k},${44} Q${x + 24 * k},${30} ${x},${38} Q${x - 24 * k},${30} ${x - 52 * k},${44} Z`
        : `M${x - 40 * k},${30} Q${x - 22 * k},${8} ${x},${16} Q${x + 22 * k},${8} ${x + 40 * k},${30} Q${x + 26 * k},${42} ${x},${36} Q${x - 26 * k},${42} ${x - 40 * k},${30} Z`;
    out += `<path d="${sh}" fill="${fc}" ${s.replace('8', '6')}/>`;
  }
  if (o.soot && view !== 'back') out += `<ellipse cx="${view === 'front' ? -46 : 10}" cy="30" rx="26" ry="14" fill="#2b2b30" opacity="0.35"/><ellipse cx="${view === 'front' ? 50 : 60}" cy="-60" rx="18" ry="10" fill="#2b2b30" opacity="0.28"/>`;
  return out;
}

// ---------------- the body ----------------
const POSE = {
  stand: { L: [-58, -328], R: [58, -328] },
  point: { L: [-58, -328], R: [210, -700] },
  help: { L: [-150, -930], R: [150, -930] },
  gate: { L: [-64, -660], R: [64, -700] },
  child: { L: [-20, -520], R: [30, -540] },
  toast: { L: [-58, -328], R: [92, -740] },
  wheel: { L: [-74, -560], R: [74, -560] },
  lever: { L: [-58, -328], R: [150, -560] },
  fall: { L: [-190, -860], R: [180, -900] },
  rail: { L: [-96, -520], R: [96, -520] },
  bell: { L: [-58, -328], R: [70, -1000] },
  block: { L: [-58, -328], R: [250, -640] },
  hug: { L: [-24, -520], R: [36, -500] },
  tray: { L: [-58, -328], R: [160, -640] },
  scan: { L: [-58, -328], R: [14, -842] },
  walk: { L: [-62, -330], R: [62, -330] },
};
function figure(o) {
  const v = Object.assign({ view: 'front', pose: 'stand', expr: 'neutre', skinArms: false, kid: false }, o);
  const id = 'f' + (UID++);
  const K = v.kid ? { legL: 220, torsoH: 236, tw: 90, bw: 94 } : { legL: 324, torsoH: 296, tw: 98, bw: 103 };
  const ANK = -30, HEM = ANK - K.legL, TOP = HEM - K.torsoH, HC = TOP - 16 - 100;
  const side = v.view === 'p' ? 0.66 : v.view === 'q' ? 0.88 : 1;
  const tw = K.tw * side, bw = K.bw * side, dx = v.view === 'q' ? 6 : v.view === 'p' ? 4 : 0;
  let g = '';
  // tails of a dress coat hang behind the legs
  if (v.style === 'tail' && v.view !== 'p') g += `<path d="M${-bw + 4},${HEM - 30} L${-bw + 10},${HEM + 170} L${-20},${HEM + 120} L-6,${HEM - 10} Z" fill="${v.torso}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M${bw - 4},${HEM - 30} L${bw - 10},${HEM + 170} L20,${HEM + 120} L6,${HEM - 10} Z" fill="${tone(v.torso, 0.8)}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  // legs and shoes
  const st = v.stride ?? null, sv = v.view === 'p';
  const legs = (v.pose === 'run' || v.pose === 'walk') && st !== null
    ? (sv ? [[-6, HEM + 10, -120 * st, ANK - 50 * Math.max(0, -st)], [10, HEM + 10, 120 * st, ANK - 50 * Math.max(0, st)]]
          : [[-30, HEM + 10, -42 - 10 * st, ANK - 95 * Math.max(0, st)], [30, HEM + 10, 42 - 10 * st, ANK - 95 * Math.max(0, -st)]])
    : v.pose === 'run'
    ? [[-6, HEM + 10, -110, ANK - 40], [10, HEM + 10, 120, ANK]]
    : v.pose === 'fall' ? [[-14, HEM + 10, -100, ANK - 70], [14, HEM + 10, 70, ANK + 10]]
    : v.view === 'p' ? [[-10, HEM + 10, -14, ANK], [10, HEM + 10, 12, ANK]]
      : v.view === 'q' ? [[-26 + dx, HEM + 10, -30 + dx, ANK], [32 + dx, HEM + 10, 38 + dx, ANK]]
        : [[-34, HEM + 10, -40, ANK], [34, HEM + 10, 40, ANK]];
  const fdir = v.view === 'front' || v.view === 'back' ? null : 1;
  legs.forEach(([x1, y1, x2, y2], i) => {
    const lc = i === 0 && v.view !== 'front' && v.view !== 'back' ? tone(v.legs, 0.85) : v.legs;
    g += tube(x1, y1, x2, y2, lc, 28, 7, v.legsLower ? 0.5 : null, v.legsLower ? (i === 0 && fdir ? tone(v.legsLower, 0.88) : v.legsLower) : null);
    g += shoe(x2, y2 + 14, fdir ?? (x2 < 0 ? -1 : 1), v.shoes);
  });
  // skirt (covers the legs to the ankles)
  if (v.skirt) {
    const top = v.style === 'gown' ? HEM - 120 : HEM - 40, wt = bw * 0.95, wb = (v.style === 'gown' ? 150 : 128) * (v.view === 'p' ? 0.8 : 1), yb = ANK + (v.style === 'gown' ? 12 : -10);
    g += `<path d="M${-wt + dx},${top} L${wt + dx},${top} Q${wb * 0.9 + dx},${(top + yb) / 2} ${wb + dx},${yb} Q${dx},${yb + 22} ${-wb + dx},${yb} Q${-wb * 0.9 + dx},${(top + yb) / 2} ${-wt + dx},${top} Z" fill="${v.skirt}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
    for (const k of [-0.5, 0, 0.5]) g += `<path d="M${dx + k * wt * 0.6},${top + 30} Q${dx + k * wb * 0.7},${(top + yb) / 2} ${dx + k * wb * 0.85},${yb - 6}" stroke="${tone(v.skirt, 0.72)}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  // arms
  let L = POSE[v.pose]?.L ?? POSE.stand.L, R = POSE[v.pose]?.R ?? POSE.stand.R;
  if (v.view === 'q' && v.pose === 'stand') { L = [-40, -330]; R = [52 + dx, -330]; }
  if (v.view === 'p' && v.pose === 'stand') { L = [6, -330]; R = [6, -330]; }
  if (v.pose === 'run') { L = [-120, -520]; R = [140, -470]; if (st !== null) { L = sv ? [-130 * st, -470 - 60 * Math.max(0, st)] : [-120, -440 - 200 * Math.max(0, -st)]; R = sv ? [130 * st, -470 - 60 * Math.max(0, -st)] : [120, -440 - 200 * Math.max(0, st)]; } }
  if (v.armL) L = v.armL; if (v.armR) R = v.armR;
  const sy = TOP + 30, shL = v.view === 'p' ? [dx, sy] : [-tw + 20 + dx, sy], shR = v.view === 'p' ? [dx, sy] : [tw - 20 + dx, sy];
  const scaleArm = (p) => [p[0], HEM + (p[1] - -354) * (v.kid ? 0.78 : 1) + (v.kid ? -8 : 0)];
  const armL = scaleArm(L), armR = scaleArm(R);
  const sl = v.skinArms ? '#d9dadd' : v.sleeve, slL = v.sleeveLower;
  const armBack = v.view === 'q' || v.view === 'p';
  if (armBack && v.view === 'q') g += tube(shL[0] + 10, shL[1], armL[0], armL[1], tone(sl, 0.85), 26, 7, slL ? 0.55 : null, slL ? tone(slL, 0.85) : null) + handAt(armL[0], armL[1]);
  if (v.view === 'p' && v.pose === 'run') g += tube(dx, sy, armL[0], armL[1], tone(sl, 0.85), 26, 7, slL ? 0.55 : null, slL ? tone(slL, 0.85) : null) + handAt(armL[0], armL[1]);
  // torso (cloth with a light-left / dark-right ramp)
  const gid = id + 't';
  g += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tone(v.torso, 1.08)}"/><stop offset="0.6" stop-color="${v.torso}"/><stop offset="1" stop-color="${tone(v.torso, 0.78)}"/></linearGradient></defs>`;
  const T = TOP, B = HEM + 10;
  const torsoPath = `M${-tw + 34 + dx},${T} L${tw - 34 + dx},${T} Q${tw + dx},${T} ${tw + dx},${T + 34} L${bw + dx},${B - 12} Q${bw + dx},${B} ${bw - 12 + dx},${B} L${-bw + 12 + dx},${B} Q${-bw + dx},${B} ${-bw + dx},${B - 12} L${-tw + dx},${T + 34} Q${-tw + dx},${T} ${-tw + 34 + dx},${T} Z`;
  g += `<path d="${torsoPath}" fill="url(#${gid})" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  g += `<clipPath id="${id}c"><path d="${torsoPath}"/></clipPath><g clip-path="url(#${id}c)">${clothDetails(v, T, B, tw, bw, dx)}</g>`;
  // near arms over the torso
  if (v.view === 'p') { if (v.pose !== 'run') g += tube(dx, sy, armR[0], armR[1], sl, 26, 7, slL ? 0.55 : null, slL) + handAt(armR[0], armR[1]); else g += tube(dx, sy, armR[0], armR[1], sl, 26, 7, slL ? 0.55 : null, slL) + handAt(armR[0], armR[1]); }
  else {
    if (v.view !== 'q') g += tube(shL[0], shL[1], armL[0], armL[1], sl, 26, 7, slL ? 0.55 : null, slL) + cuff(v, shL, armL) + handAt(armL[0], armL[1]);
    g += tube(shR[0], shR[1], armR[0], armR[1], sl, 26, 7, slL ? 0.55 : null, slL) + cuff(v, shR, armR) + handAt(armR[0], armR[1]);
  }
  // a steward's silver tray balanced on the raised hand: champagne coupes and a bottle
  if (v.tray && v.view !== 'back') { const [hx, hy] = armR, ty = hy - 36;
    const coupe = (x) => `<path d="M${x - 26},${ty - 70} Q${x},${ty - 40} ${x + 26},${ty - 70} Z" fill="#f4e6a8" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${x},${ty - 52} L${x},${ty - 10} M${x - 16},${ty - 8} L${x + 16},${ty - 8}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
    g += `<path d="M${hx + 30},${ty - 10} L${hx + 30},${ty - 120} Q${hx + 30},${ty - 140} ${hx + 40},${ty - 150} L${hx + 40},${ty - 190} L${hx + 58},${ty - 190} L${hx + 58},${ty - 150} Q${hx + 68},${ty - 140} ${hx + 68},${ty - 120} L${hx + 68},${ty - 10} Z" fill="#2a4a2e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="${hx + 36}" y="${ty - 196}" width="26" height="24" fill="#e8c860" stroke="${INK}" stroke-width="5"/><rect x="${hx + 34}" y="${ty - 96}" width="30" height="40" fill="#f2ead8" stroke="${INK}" stroke-width="4"/>`;
    g += coupe(hx - 60) + coupe(hx - 6);
    g += `<ellipse cx="${hx}" cy="${ty}" rx="120" ry="20" fill="#cfd3da" stroke="${INK}" stroke-width="7"/><ellipse cx="${hx - 10}" cy="${ty - 4}" rx="90" ry="10" fill="#eef0f4"/>` + handAt(hx, hy); }
  if (v.shawl && v.view !== 'back') g += `<path d="M${-tw - 6 + dx},${T + 20} Q${dx},${T - 26} ${tw + 6 + dx},${T + 20} L${tw * 0.7 + dx},${T + 150} L${dx + (v.view === 'q' ? 14 : 0)},${T + 220} L${-tw * 0.7 + dx},${T + 150} Z" fill="${v.shawl}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + [0, 1, 2].map((i) => `<path d="M${-tw * 0.55 + dx + i * 14},${T + 60 + i * 30} L${tw * 0.55 + dx - i * 14},${T + 60 + i * 30}" stroke="${tone(v.shawl, 1.25)}" stroke-width="4" stroke-dasharray="6 8"/>`).join('');
  if (v.shawl && v.view === 'back') g += `<path d="M${-tw - 6},${T + 20} Q0,${T - 26} ${tw + 6},${T + 20} L${tw * 0.6},${T + 200} L0,${T + 250} L${-tw * 0.6},${T + 200} Z" fill="${v.shawl}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  // top-of-torso disc and neck
  const dr = (v.view === 'p' ? 0.3 : v.view === 'q' ? 0.38 : 0.42) * 200, nx = v.view === 'q' ? 8 : v.view === 'p' ? 10 : 0;
  g += `<ellipse cx="${dx + nx * 0.5}" cy="${T + 4}" rx="${dr}" ry="25" fill="url(#disc)" stroke="${INK}" stroke-width="7"/>`;
  if (v.pearls) for (let i = -5; i <= 5; i++) g += `<circle cx="${dx + i * 11}" cy="${T + 16 + Math.abs(i) * -1.6 + 8}" r="5" fill="#f6f2e8" stroke="${INK}" stroke-width="1.5"/>`;
  g += `<rect x="${nx - 16}" y="${T - 22}" width="32" height="28" fill="#d4d5d9" stroke="${INK}" stroke-width="6"/>`;
  if (v.neck) g += `<path d="M${nx - 26},${T - 2} Q${nx},${T + 20} ${nx + 26},${T - 2} L${nx + 14},${T + 36} L${nx},${T + 22} L${nx - 14},${T + 36} Z" fill="${v.neck}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  // raised arms go behind the head; arms for "help" were drawn above, fine for a 2D card
  // head
  const hx = v.view === 'q' ? 6 : v.view === 'p' ? 6 : 0;
  g += `<g transform="translate(${hx},${HC + (v.headDY || 0)}) rotate(${v.headRot || 0})">`;
  g += `<circle r="150" fill="url(#halo)"/>` + hairBehind(v.view, v);
  if (v.view === 'back' && v.hat !== 'scarf') for (const sx of [-1, 1]) g += `<ellipse cx="${sx * 98}" cy="10" rx="18" ry="26" fill="#d9dadf" stroke="${INK}" stroke-width="7"/>`; // ears
  g += `<clipPath id="${id}h"><circle r="100"/></clipPath>`;
  g += `<circle r="100" fill="${v.view === 'back' && v.hair !== 'bald' && v.hair !== 'cap' && v.hair !== 'kidcap' && v.hair !== 'top' && v.hair !== 'officer' ? v.hairCol : 'url(#skin)'}"/>`;
  g += `<g clip-path="url(#${id}h)">${hairInside(v.view, v)}${v.view === 'back' && v.hair !== 'bald' ? `<path d="M-60,-70 Q-50,10 -40,70 M-20,-80 Q-14,0 -10,80 M20,-80 Q16,0 12,80 M58,-70 Q50,10 42,70" stroke="${tone(v.hairCol || '#333333', 0.7)}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-110,66 Q0,100 110,66 L110,110 L-110,110 Z" fill="#d4d5d9"/>` : ''}</g>`;
  g += `<circle r="100" fill="none" stroke="${INK}" stroke-width="9"/>`;
  g += `<g transform="translate(${(v.gaze || [0, 0])[0]},${(v.gaze || [0, 0])[1]})">` + face(v.view === 'q' ? 'q' : v.view === 'p' ? 'p' : v.view, v.expr, v) + `</g>`;
  g += hairOver(v.view === 'q' ? 'q' : v.view === 'p' ? 'p' : v.view, v);
  g += face(v.view === 'q' ? 'q' : v.view === 'p' ? 'p' : v.view, v.expr, v, 'brows');
  g += `</g>`;
  // lookout shading his eyes: forearm across the cheek, flat hand over the brow like a visor (drawn over the head)
  if (v.pose === 'scan' && v.view !== 'back') { const [hx2, hy2] = armR, ex2 = hx2 + 200, ey2 = hy2 + 40;
    g += tube(ex2, ey2, hx2 + 10, hy2 + 8, sl, 26, 7, slL ? 0.55 : null, slL);
    g += `<ellipse cx="${hx2}" cy="${hy2}" rx="56" ry="18" transform="rotate(-8 ${hx2} ${hy2})" fill="#e4e5e9" stroke="${INK}" stroke-width="7"/>`; }
  if (v.lean) g = `<g transform="rotate(${v.lean} 0 ${ANK})">${g}</g>`;
  return g;
}
function cuff(v, sh, hd) {
  if (!v.cuffs) return '';
  const ux = hd[0] - sh[0], uy = hd[1] - sh[1], L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L;
  let s = ''; for (const k of [0.8, 0.86]) { const cx = sh[0] + ux * k, cy = sh[1] + uy * k; s += `<path d="M${cx - nx * 13},${cy - ny * 13} L${cx + nx * 13},${cy + ny * 13}" stroke="#d9a441" stroke-width="4"/>`; } return s;
}
// costume details inside the torso outline
function clothDetails(v, T, B, tw, bw, dx) {
  const st = `stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"`;
  const back = v.view === 'back', q = v.view === 'q', p = v.view === 'p';
  const cx = dx + (q ? 18 : p ? 30 : 0);
  let s = '';
  const btn = (x, y, c = v.buttons || '#c9a25a') => `<circle cx="${x}" cy="${y}" r="6" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
  if (back) {
    s += `<path d="M${dx},${T + 40} L${dx},${B}" ${st} stroke-opacity="0.5"/>`;
    if (v.style === 'jacket' || v.style === 'tail' || v.style === 'double') s += `<path d="M${-bw * 0.6},${B - 90} L${bw * 0.6},${B - 90}" stroke="${tone(v.torso, 0.7)}" stroke-width="12"/>`;
    if (v.style === 'singlet' && v.braces) s += `<path d="M${-30},${T} L${-40},${B}" stroke="${v.braces}" stroke-width="12"/><path d="M30,${T} L40,${B}" stroke="${v.braces}" stroke-width="12"/>`;
    return s;
  }
  switch (v.style) {
    case 'jacket': // open jacket over a waistcoat and a collarless shirt
      s += `<path d="M${cx - 34},${T} L${cx + 34},${T} L${cx + 30},${B} L${cx - 30},${B} Z" fill="${v.inner}"/>`;
      s += `<path d="M${cx - 14},${T} L${cx + 14},${T} L${cx},${T + 70} Z" fill="${v.shirt || '#d8d3c6'}"/>`;
      for (let i = 0; i < 4; i++) s += btn(cx, T + 90 + i * 40, '#8a7a5a');
      s += `<path d="M${cx - 34},${T} L${cx - 30},${B}" ${st}/><path d="M${cx + 34},${T} L${cx + 30},${B}" ${st}/>`;
      s += `<path d="M${cx - 34},${T} L${cx - 60},${T + 90} L${cx - 32},${T + 120}" fill="${tone(v.torso, 0.88)}" stroke="${INK}" stroke-width="5"/><path d="M${cx + 34},${T} L${cx + 60},${T + 90} L${cx + 32},${T + 120}" fill="${tone(v.torso, 0.8)}" stroke="${INK}" stroke-width="5"/>`;
      s += `<path d="M${dx - bw + 20},${B - 70} L${dx - bw + 70},${B - 70}" ${st}/><path d="M${dx + bw - 70},${B - 70} L${dx + bw - 20},${B - 70}" ${st}/>`;
      break;
    case 'tail': // white tie: white waistcoat and shirt front under a black dress coat
      s += `<path d="M${cx - 46},${T} L${cx + 46},${T} L${cx + 36},${B - 40} L${cx},${B} L${cx - 36},${B - 40} Z" fill="#eef0f4"/>`;
      s += `<path d="M${cx - 46},${T} L${cx - 20},${B - 20}" ${st}/><path d="M${cx + 46},${T} L${cx + 20},${B - 20}" ${st}/>`;
      for (let i = 0; i < 3; i++) s += btn(cx, T + 110 + i * 34, '#f7f7f7');
      s += `<path d="M${cx - 26},${T + 30} L${cx},${T + 40} L${cx + 26},${T + 30} L${cx + 26},${T + 54} L${cx},${T + 44} L${cx - 26},${T + 54} Z" fill="#ffffff" stroke="${INK}" stroke-width="4"/>`;
      break;
    case 'double': // officer: double-breasted reefer, white collar and black tie
      s += `<path d="M${cx - 18},${T} L${cx + 18},${T} L${cx},${T + 50} Z" fill="#f2f2f4"/><path d="M${cx - 6},${T + 14} L${cx + 6},${T + 14} L${cx + 4},${T + 56} L${cx - 4},${T + 56} Z" fill="#101014"/>`;
      s += `<path d="M${cx - 18},${T} L${cx - 54},${T + 70} L${cx - 22},${T + 100}" fill="${tone(v.torso, 0.85)}" stroke="${INK}" stroke-width="5"/><path d="M${cx + 18},${T} L${cx + 54},${T + 70} L${cx + 22},${T + 100}" fill="${tone(v.torso, 0.78)}" stroke="${INK}" stroke-width="5"/>`;
      for (let i = 0; i < 4; i++) { s += btn(cx - 26, T + 110 + i * 40, '#d9a441'); s += btn(cx + 26, T + 110 + i * 40, '#d9a441'); }
      s += `<path d="M${cx + 8},${T + 100} L${cx + 8},${B}" ${st}/>`;
      break;
    case 'blouse':
      s += `<path d="M${cx},${T + 10} L${cx},${B}" ${st} stroke-opacity="0.6"/>`;
      for (let i = 0; i < 5; i++) s += btn(cx, T + 40 + i * 44, '#efe9dc');
      break;
    case 'singlet':
      s += `<path d="M${cx - 56},${T - 4} Q${cx},${T + 90} ${cx + 56},${T - 4} Z" fill="#d4d5d9" stroke="${INK}" stroke-width="5"/>`;
      s += `<ellipse cx="${cx - 30}" cy="${T + 160}" rx="34" ry="20" fill="#202024" opacity="0.35"/>`;
      if (v.braces) s += `<path d="M${cx - 44},${T - 10} L${cx - 38},${B}" stroke="${v.braces}" stroke-width="14"/><path d="M${cx + 44},${T - 10} L${cx + 38},${B}" stroke="${v.braces}" stroke-width="14"/>`;
      break;
    case 'gown':
      s += `<path d="M${cx - 60},${T - 4} Q${cx},${T + 70} ${cx + 60},${T - 4} Z" fill="#d4d5d9" stroke="${INK}" stroke-width="5"/>`;
      s += `<rect x="${dx - bw}" y="${B - 74}" width="${2 * bw}" height="26" fill="${v.sash}" stroke="${INK}" stroke-width="4"/>`;
      break;
    case 'kid':
      for (let i = 0; i < 4; i++) s += btn(cx, T + 50 + i * 40, '#c9b08a');
      s += `<path d="M${cx - 30},${T} L${cx},${T + 40} L${cx + 30},${T}" fill="#e6e1d6" stroke="${INK}" stroke-width="4"/>`;
      break;
  }
  return s;
}
function at(svg, x, y, s, flip = false) { return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${svg}</g>`; }
