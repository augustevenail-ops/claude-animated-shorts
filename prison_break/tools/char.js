// Flat 2D "puppet" character builder (SVG), v2. Feet at y=0, up is negative. character(o) returns an SVG string.
// Look: beige skin, thick dark outline, line face, jointed limbs, mitten hands; v2 adds light/shade gradients,
// fabric folds, a textured buzz cut, face details, a floor shadow and a real blueprint tattoo.
const OL = "#24211f", SW = 5;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const P = (n) => (+n).toFixed(1);
let UID = 0;
// shared gradients (light from the upper left)
const DEFS = `<linearGradient id="gLit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<linearGradient id="gLimb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<radialGradient id="gHead" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a4a2a" stop-opacity=".28"/></radialGradient>
<linearGradient id="gHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`;
// a limb segment between two points, rounded, outlined, lit from the top of the segment
function seg(a, b, w, fill, extra = "", folds = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), an = Math.atan2(dy, dx) * 180 / Math.PI;
  let f = ""; for (let i = 0; i < folds; i++) { const x = L * (0.3 + 0.45 * i / Math.max(1, folds - 1)); f += `<path d="M${P(x)},${P(-w * 0.42)} q${P(-w * 0.18)},${P(w * 0.4)} ${P(w * 0.04)},${P(w * 0.7)}" fill="none" stroke="${OL}" stroke-width="2.4" opacity=".35" stroke-linecap="round"/>`; }
  return `<g transform="translate(${P(a[0])},${P(a[1])}) rotate(${P(an)})"><rect x="${P(-w / 2)}" y="${P(-w / 2)}" width="${P(L + w)}" height="${P(w)}" rx="${P(w / 2)}" fill="${fill}"/>${extra}${f}<rect x="${P(-w / 2)}" y="${P(-w / 2)}" width="${P(L + w)}" height="${P(w)}" rx="${P(w / 2)}" fill="url(#gLimb)"/><rect x="${P(-w / 2)}" y="${P(-w / 2)}" width="${P(L + w)}" height="${P(w)}" rx="${P(w / 2)}" fill="none" stroke="${OL}" stroke-width="${SW}"/></g>`;
}
function hand(p, r, skin, dir = 1) {
  const [x, y] = p;
  return `<g transform="translate(${P(x)},${P(y)}) scale(${dir},1)"><path d="M-${r * 0.75},-${r * 0.2} q0,-${r * 0.9} ${r * 0.8},-${r * 0.85} q${r * 0.85},0 ${r * 0.8},${r * 0.9} l0,${r * 0.75} q0,${r * 0.35} -${r * 0.25},${r * 0.35} q-${r * 0.2},0 -${r * 0.2},-${r * 0.3} q0,${r * 0.4} -${r * 0.3},${r * 0.4} q-${r * 0.25},0 -${r * 0.25},-${r * 0.35} q0,${r * 0.35} -${r * 0.3},${r * 0.35} q-${r * 0.3},0 -${r * 0.3},-${r * 0.45} z" fill="${skin}" stroke="${OL}" stroke-width="${SW - 1}" stroke-linejoin="round"/>
  <path d="M${r * 0.05},-${r * 0.6} q${r * 0.55},${r * 0.05} ${r * 0.6},${r * 0.7}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="${r * 0.3}" stroke-linecap="round"/>
  <path d="M-${r * 0.72},-${r * 0.1} q-${r * 0.45},${r * 0.1} -${r * 0.3},${r * 0.45} q${r * 0.15},${r * 0.2} ${r * 0.35},0" fill="${skin}" stroke="${OL}" stroke-width="${SW - 1}" stroke-linejoin="round"/></g>`;
}
// ---- the tattoo: an architect's plan of the prison drawn on the skin ----
const INK = "#22324a";
function blueprint(box, seed, k = 1) {
  const r = rng(seed), [x0, y0, w, h] = box; let s = `<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">`;
  const L = (d, sw = 2.2, op = 0.9) => (s += `<path d="${d}" stroke-width="${sw}" opacity="${op}"/>`);
  // outer frame and title block
  L(`M${x0 + 10},${y0 + 10} h${w - 20} v${h - 20} h${-(w - 20)} z`, 2.6);
  L(`M${x0 + w - 90},${y0 + h - 10} v-34 h80`, 2);
  for (let i = 0; i < 3; i++) L(`M${x0 + w - 82},${y0 + h - 34 + i * 9} h${40 + r() * 25}`, 1.4, 0.7);
  // cell block: a row of cells along a corridor, double walls
  const cy = y0 + h * 0.22, cw = (w - 60) / 6, ch = h * 0.16;
  L(`M${x0 + 30},${cy} h${w - 60} M${x0 + 30},${cy + 6} h${w - 60}`, 2.4);
  for (let i = 0; i <= 6; i++) L(`M${x0 + 30 + i * cw},${cy + 6} v${ch}`, 2.2);
  L(`M${x0 + 30},${cy + 6 + ch} h${w - 60}`, 2.4);
  for (let i = 0; i < 6; i++) { const cx = x0 + 30 + i * cw; L(`M${cx + cw * 0.2},${cy + 6 + ch} a${cw * 0.3},${cw * 0.3} 0 0 1 ${cw * 0.3},${-cw * 0.3}`, 1.5, 0.75); L(`M${cx + cw * 0.55},${cy + 14} h${cw * 0.35} v${ch * 0.35} h${-cw * 0.35} z`, 1.3, 0.7); }
  // corridor below, then the infirmary block and the yard wall
  const ry = cy + ch + 30; L(`M${x0 + 30},${ry} h${w * 0.55} v${h * 0.22} h${-w * 0.55} z`, 2.4);
  L(`M${x0 + 30 + w * 0.25},${ry} v${h * 0.22} M${x0 + 30},${ry + h * 0.11} h${w * 0.25}`, 2);
  L(`M${x0 + 30 + w * 0.55},${ry + h * 0.08} h${w * 0.3}`, 2.4); L(`M${x0 + 30 + w * 0.55},${ry + h * 0.08 + 6} h${w * 0.3}`, 2.4);
  // pipes: long runs with elbows and valves (the escape route)
  const py = ry + h * 0.3; let px = x0 + 26;
  let d = `M${px},${py}`; for (let i = 0; i < 4; i++) { const a = w * (0.15 + r() * 0.12); px += a; d += ` H${P(px)} q12,0 12,12 v${18 + r() * 20} q0,12 12,12`; px += 24; } L(d, 3.2); L(d.replace(/M([\d.]+),([\d.]+)/, (_, a, b) => `M${a},${+b + 9}`), 1.6, 0.6);
  for (let i = 0; i < 5; i++) { const vx = x0 + 40 + r() * (w - 80), vy = py - 3 + r() * 30; s += `<circle cx="${P(vx)}" cy="${P(vy)}" r="6.5" stroke-width="2"/><path d="M${P(vx - 6)},${P(vy - 6)} l12,12 m0,-12 l-12,12" stroke-width="1.5"/>`; }
  // dimension lines with arrow ticks
  for (let i = 0; i < 3; i++) { const yy = y0 + h * (0.12 + i * 0.36), xa = x0 + 30 + r() * w * 0.2, xb = xa + w * (0.3 + r() * 0.3);
    L(`M${xa},${yy} H${xb} M${xa},${yy - 7} v14 M${xb},${yy - 7} v14 M${xa},${yy} l9,-4 m-9,4 l9,4 M${xb},${yy} l-9,-4 m9,4 l-9,4`, 1.5, 0.8);
    L(`M${(xa + xb) / 2 - 14},${yy - 6} h28`, 1.2, 0.6); }
  // a few gridlines and a north arrow
  for (let i = 1; i < 6; i++) L(`M${x0 + 10},${y0 + i * h / 6} h8 M${x0 + w - 18},${y0 + i * h / 6} h8`, 1.4, 0.6);
  const nx = x0 + w - 50, ny = y0 + h * 0.62; s += `<circle cx="${nx}" cy="${ny}" r="18" stroke-width="2"/><path d="M${nx},${ny - 24} l7,24 l-7,-6 l-7,6 z" fill="${INK}" stroke-width="1.5"/>`;
  return s + `</g>`;
}
// ornamental part of the tattoo on the shoulders: feathered wings around the plan
function wings(sh, shY, side) { let s = `<g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" opacity=".9">`;
  for (let i = 0; i < 5; i++) { const x = side * (sh - 6), y = shY - 4 + i * 15; s += `<path d="M${x},${y} q${-side * 22},${2} ${-side * 40},${14 + i * 3} q${side * 20},${0} ${side * 40},${-6}"/>`; }
  return s + `</g>`; }
// pipes and plan lines running along an arm segment (local coords: x along the limb)
function armPlan(L, w, seed) { const r = rng(seed); let s = `<g fill="none" stroke="${INK}" stroke-linecap="round">`;
  s += `<path d="M4,${-w * 0.18} H${L - 4} M4,${-w * 0.06} H${L - 4}" stroke-width="2.6"/>`;
  for (let x = 14; x < L - 10; x += 26 + r() * 14) s += `<path d="M${P(x)},${-w * 0.18} v${w * 0.12}" stroke-width="1.6"/>`;
  s += `<path d="M6,${w * 0.16} H${P(L * 0.45)} q8,0 8,-8 v-6 q0,-8 8,-8 H${L - 6}" stroke-width="2.2"/>`;
  for (let i = 0; i < Math.max(1, L / 70); i++) { const x = 20 + r() * (L - 40); s += `<circle cx="${P(x)}" cy="${P(w * 0.16)}" r="4.5" stroke-width="1.8"/>`; }
  return s + `</g>`; }
function character(o) {
  const id = "c" + (UID++), skin = o.skin ?? "#ecd3b6";
  const W = o.build ?? 1, sh = 118 * W, wa = 98 * W, hipY = -470, shY = -755, neckY = -800, hy = -905;
  const shirt = o.shirt ?? "#7da3c4", pants = o.pants ?? "#33435a", shoes = o.shoes ?? "#2a2422";
  const armW = 40 * (0.85 + 0.15 * W), legW = 50 * (0.85 + 0.15 * W);
  const arms = o.arms ?? { L: [[-sh - 8, -600], [-sh - 4, -455]], R: [[sh + 8, -600], [sh + 4, -455]] };
  const sleeve = o.sleeve ?? "long";
  const torsoPath = `M${-sh},${shY + 10} Q${-sh},${shY - 12} ${-sh + 30},${shY - 16} L${sh - 30},${shY - 16} Q${sh},${shY - 12} ${sh},${shY + 10} L${wa},${hipY + 15} L${-wa},${hipY + 15} Z`;
  let s = `<g><defs>${UID === 1 ? DEFS : ""}<clipPath id="${id}t"><path d="${torsoPath}"/></clipPath><clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="80" ry="95"/></clipPath></defs>`;
  s += `<ellipse cx="0" cy="4" rx="${150 * W}" ry="22" fill="#000" opacity=".22"/>`; // floor shadow
  // legs
  const legs = o.legs ?? { L: [[-46 * W, -245], [-50 * W, -40]], R: [[46 * W, -245], [50 * W, -40]] };
  for (const k of ["L", "R"]) { const hip = [k === "L" ? -46 * W : 46 * W, hipY + 10], [kn, an] = legs[k];
    s += seg(hip, kn, legW, pants, "", 0) + seg(kn, an, legW * 0.92, pants, "", 2);
    s += `<path d="M${P(an[0] - 36)},${P(an[1] + 32)} q0,-40 36,-42 q42,0 46,36 l0,6 z" fill="${shoes}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M${P(an[0] - 20)},${P(an[1] + 2)} q14,-8 30,-2" stroke="#fff" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  const armSeg = (k) => { const shp = [k === "L" ? -sh + 14 : sh - 14, shY + 12], [el, wr] = arms[k];
    const upper = sleeve === "none" ? skin : shirt, lower = sleeve === "long" ? shirt : skin, sd = (o.seed ?? 3) + (k === "L" ? 1 : 5);
    let t = seg(shp, el, armW, upper, sleeve === "none" && o.tattoo ? armPlan(Math.hypot(el[0] - shp[0], el[1] - shp[1]), armW, sd) : "", sleeve === "none" ? 0 : 2);
    t += seg(el, wr, armW * 0.92, lower, sleeve !== "long" && o.tattoo ? armPlan(Math.hypot(wr[0] - el[0], wr[1] - el[1]), armW * 0.92, sd + 2) : "", sleeve === "long" ? 2 : 0);
    if (sleeve === "rolled") { const m = [el[0] + (wr[0] - el[0]) * 0.1, el[1] + (wr[1] - el[1]) * 0.1]; t += seg(el, m, armW * 1.14, shirt, "", 1); }
    t += hand(wr, 26 * (0.9 + 0.1 * W), skin, k === "L" ? -1 : 1); return t; };
  // neck, with the chin's shadow
  s += `<rect x="-26" y="${neckY}" width="52" height="62" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/><path d="M-24,${neckY + 4} q24,26 48,0 v14 q-24,16 -48,0 z" fill="#7a4a2a" opacity=".25"/>`;
  if (o.outfit === "suit") {
    s += `<path d="${torsoPath}" fill="${o.jacket ?? "#2b3446"}"/>`;
    s += `<path d="M-48,${shY - 16} L0,${shY + 120} L48,${shY - 16} Z" fill="#f4f1ea" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M-14,${shY - 6} L14,${shY - 6} L8,${shY + 10} L18,${shY + 120} L0,${shY + 140} L-18,${shY + 120} L-8,${shY + 10} Z" fill="${o.tie ?? "#1d2230"}" stroke="${OL}" stroke-width="3.5"/>`;
    s += `<path d="M-48,${shY - 16} L-70,${shY + 40} L-40,${shY + 46} L-12,${shY + 160} M48,${shY - 16} L70,${shY + 40} L40,${shY + 46} L12,${shY + 160}" stroke="${OL}" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
    s += `<path d="M${-sh + 30},${shY + 170} l40,0 M${sh - 70},${shY + 170} l40,0" stroke="${OL}" stroke-width="3" opacity=".6"/>`;
    s += `<circle cx="0" cy="${shY + 190}" r="6" fill="${OL}"/><circle cx="0" cy="${shY + 240}" r="6" fill="${OL}"/>`;
  } else if (o.outfit === "bare") {
    s += `<path d="${torsoPath}" fill="${skin}"/>`;
    if (o.tattoo) s += `<g clip-path="url(#${id}t)">${blueprint([-sh + 10, shY - 6, sh * 2 - 20, hipY - shY + 10], o.seed ?? 3)}${wings(sh, shY, -1)}${wings(sh, shY, 1)}</g>`;
    s += `<path d="M-64,${shY + 66} q32,24 60,4 M64,${shY + 66} q-32,24 -60,4 M0,${shY + 140} l0,110 M-30,${hipY - 30} q30,14 60,0" stroke="${OL}" stroke-width="3" fill="none" opacity=".45"/>`;
  } else {
    s += `<path d="${torsoPath}" fill="${shirt}"/>`;
    s += `<path d="M-40,${shY - 16} L0,${shY + 40} L40,${shY - 16}" fill="${skin}" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M-58,${shY - 18} L-30,${shY + 30} L-4,${shY + 34} L-40,${shY - 16} Z M58,${shY - 18} L30,${shY + 30} L4,${shY + 34} L40,${shY - 16} Z" fill="${o.collar ?? shirt}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<path d="M0,${shY + 40} L0,${hipY + 15} M10,${shY + 40} L10,${hipY + 15}" stroke="${OL}" stroke-width="2.6" opacity=".7"/>`;
    for (const y of [shY + 80, shY + 150, shY + 220]) s += `<circle cx="5" cy="${y}" r="4.5" fill="#ece8de" stroke="${OL}" stroke-width="2"/>`;
    for (const x of [-62 * W, 62 * W]) s += `<rect x="${x - 30}" y="${shY + 70}" width="60" height="58" rx="5" fill="none" stroke="${OL}" stroke-width="3.5"/><path d="M${x - 30},${shY + 70} l0,18 l60,0 l0,-18" fill="${o.shirtD ?? "#6b91b2"}" stroke="${OL}" stroke-width="3.5"/><path d="M${x - 24},${shY + 98} h48" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="5 5"/>`;
    if (o.number) s += `<text x="${62 * W}" y="${shY + 162}" font-family="Arial" font-weight="700" font-size="20" text-anchor="middle" fill="#1d2a3a">${o.number}</text>`;
    // fabric folds: armpits, waist, a pull line from the shoulder
    s += `<path d="M${-sh + 10},${shY + 40} q26,30 22,70 M${sh - 10},${shY + 40} q-26,30 -22,70 M${-wa + 14},${hipY - 20} q20,-18 46,-8 M${wa - 14},${hipY - 20} q-20,-18 -46,-8 M${-sh + 40},${shY - 6} q20,40 50,52" stroke="${OL}" stroke-width="2.6" fill="none" opacity=".35" stroke-linecap="round"/>`;
    s += `<path d="M${-wa - 2},${hipY + 6} L${wa + 2},${hipY + 6}" stroke="${OL}" stroke-width="3" opacity=".6"/>`;
  }
  s += `<path d="${torsoPath}" fill="url(#gLit)"/><path d="${torsoPath}" fill="none" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  s += armSeg("L") + armSeg("R");
  // head: ears, skin, light, stubble, hair, outline, face
  for (const k of [-1, 1]) s += `<ellipse cx="${k * 80}" cy="${hy + 8}" rx="15" ry="22" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/><path d="M${k * 78},${hy - 2} q${k * 8},8 ${k * 2},20" stroke="${OL}" stroke-width="2.5" fill="none" opacity=".6"/>`;
  s += `<ellipse cx="0" cy="${hy}" rx="80" ry="95" fill="${skin}"/><ellipse cx="0" cy="${hy}" rx="80" ry="95" fill="url(#gHead)"/>`;
  for (const k of [-1, 1]) s += `<ellipse cx="${k * 44}" cy="${hy + 36}" rx="18" ry="10" fill="#e39a7c" opacity=".13"/>`;
  if (o.stubble) { s += `<path d="M-74,${hy + 20} Q-70,${hy + 92} 0,${hy + 96} Q70,${hy + 92} 74,${hy + 20} Q50,${hy + 50} 30,${hy + 44} Q0,${hy + 30} -30,${hy + 44} Q-50,${hy + 50} -74,${hy + 20} Z" fill="#4e4038" opacity="${o.stubble}" clip-path="url(#${id}h)"/>`;
    const r = rng(5); for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 140, y = hy + 40 + r() * 52; s += `<circle cx="${P(x)}" cy="${P(y)}" r="1.3" fill="#2a201c" opacity=".35" clip-path="url(#${id}h)"/>`; } }
  if (o.hair === "buzz" || o.hair === "shaved") { const op = o.hair === "buzz" ? 0.92 : 0.3, hc = o.hairCol ?? "#3a2e28";
    const cap = `M-86,${hy - 4} Q-88,${hy - 108} 0,${hy - 108} Q88,${hy - 108} 86,${hy - 4} Q80,${hy - 34} 66,${hy - 48} Q48,${hy - 60} 24,${hy - 60} Q8,${hy - 56} 0,${hy - 62} Q-8,${hy - 56} -24,${hy - 60} Q-48,${hy - 60} -66,${hy - 48} Q-80,${hy - 34} -86,${hy - 4} Z`;
    s += `<clipPath id="${id}c"><path d="${cap}"/></clipPath><g clip-path="url(#${id}h)" opacity="${op}"><path d="${cap}" fill="${hc}"/><path d="${cap}" fill="url(#gHair)"/><g clip-path="url(#${id}c)">`;
    const r = rng(11); for (let i = 0; i < 160; i++) { const x = (r() - 0.5) * 170, y = hy - 108 + r() * 70; const a = (r() - 0.5) * 0.8; s += `<path d="M${P(x)},${P(y)} l${P(Math.sin(a) * 4)},${P(Math.cos(a) * 5)}" stroke="${r() < 0.5 ? "#1a1412" : "#6a5648"}" stroke-width="1.6" opacity=".7"/>`; }
    s += `</g><path d="M-50,${hy - 92} q40,-18 90,-6" stroke="#fff" stroke-opacity=".18" stroke-width="8" fill="none" stroke-linecap="round"/></g>`; }
  s += `<ellipse cx="0" cy="${hy}" rx="80" ry="95" fill="none" stroke="${OL}" stroke-width="${SW + 1}"/>`;
  const ex = 31, ey = hy + 2, iris = o.iris ?? "#4d7fb0", br = o.brow ?? 0.25, lk = (o.look ?? 0) * 4;
  for (const k of [-1, 1]) { const x = k * ex;
    s += `<path d="M${x - 18},${ey} Q${x},${ey - 15} ${x + 18},${ey} Q${x},${ey + 11} ${x - 18},${ey} Z" fill="#fbfaf6" stroke="${OL}" stroke-width="2.6"/>`;
    s += `<circle cx="${x + lk}" cy="${ey - 1}" r="7.5" fill="${iris}"/><circle cx="${x + lk}" cy="${ey - 1}" r="7.5" fill="none" stroke="#1b2a3a" stroke-width="1.6"/><circle cx="${x + lk}" cy="${ey - 1}" r="3.6" fill="#111"/><circle cx="${x + 2.4 + lk}" cy="${ey - 3.8}" r="1.8" fill="#fff"/>`;
    s += `<path d="M${x - 19},${ey - 1} Q${x},${ey - 16} ${x + 19},${ey - 1}" fill="none" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/><path d="M${x - 12},${ey + 10} Q${x},${ey + 14} ${x + 12},${ey + 9}" fill="none" stroke="${OL}" stroke-width="1.6" opacity=".45"/>`;
    const bi = k * 12, bo = k * 50, by = ey - 30; s += `<path d="M${bi},${by + br * 14} Q${k * 30},${by - 7} ${bo},${by + 2 - br * 4}" fill="none" stroke="${o.browCol ?? "#2c241f"}" stroke-width="${o.browW ?? 7.5}" stroke-linecap="round"/>`; }
  s += `<path d="M-3,${hy + 12} Q-11,${hy + 40} -3,${hy + 46} L9,${hy + 45}" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6,${hy + 18} q10,14 8,26" stroke="#7a4a2a" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const m = o.mouth ?? "calm";
  s += m === "smirk" ? `<path d="M-20,${hy + 66} Q2,${hy + 70} 22,${hy + 59}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M22,${hy + 59} l4,-3" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
     : m === "grim" ? `<path d="M-22,${hy + 68} Q0,${hy + 62} 22,${hy + 68}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/>`
     : `<path d="M-18,${hy + 66} Q0,${hy + 70} 18,${hy + 66}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M-10,${hy + 78} q10,4 20,0" stroke="${OL}" stroke-width="2" opacity=".35" fill="none"/>`;
  if (o.jawline) s += `<path d="M-62,${hy + 52} Q-46,${hy + 86} 0,${hy + 92}" fill="none" stroke="${OL}" stroke-width="2.5" opacity=".35"/>`;
  if (o.scar) s += `<path d="M48,${hy - 40} l8,22" stroke="#b77a66" stroke-width="3" opacity=".8"/>`;
  return s + `</g>`;
}
