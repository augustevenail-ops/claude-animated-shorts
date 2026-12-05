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
// ---- the tattoo: an architect's plan of the prison drawn on the skin, dense like a full back piece ----
const INK = "#1f2e46";
function blueprint(box, seed) {
  const r = rng(seed), [x0, y0, w, h] = box; let s = `<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">`;
  const L = (d, sw = 2.2, op = 0.92) => (s += `<path d="${d}" stroke-width="${sw}" opacity="${op}"/>`);
  // fine drafting grid under everything
  let g = ""; for (let x = x0; x < x0 + w; x += 14) g += `M${P(x)},${y0}v${h}`; for (let y = y0; y < y0 + h; y += 14) g += `M${x0},${P(y)}h${w}`; L(g, 0.8, 0.28);
  // top: two facing cell blocks with a gallery between them (double walls, hatched)
  const cols = 8, cw = (w - 24) / cols, bx = x0 + 12;
  for (const [yy, hh, flip] of [[y0 + 8, h * 0.14, 1], [y0 + 8 + h * 0.14 + 22, h * 0.12, -1]]) {
    L(`M${bx},${yy}h${w - 24}v${hh}h${-(w - 24)}z`, 2.6);
    for (let i = 1; i < cols; i++) L(`M${P(bx + i * cw)},${yy}v${hh}`, 2);
    for (let i = 0; i < cols; i++) { const cx = bx + i * cw; L(`M${P(cx + 4)},${P(yy + 5)}h${P(cw * 0.42)}v${P(hh * 0.35)}h${P(-cw * 0.42)}z`, 1.2, 0.8); L(`M${P(cx + cw * 0.6)},${P(yy + hh - 3)}a${P(cw * 0.3)},${P(cw * 0.3)} 0 0 1 ${P(cw * 0.3)},${P(-cw * 0.3)}`, 1.2, 0.75); }
  }
  let ht = ""; for (let x = bx; x < bx + w - 24; x += 7) ht += `M${P(x)},${P(y0 + 8 + h * 0.14 + 4)}l7,-7`; L(ht, 1, 0.6);
  // middle: corridor network, infirmary rooms, stairs, the pipe chase
  const my = y0 + h * 0.33; L(`M${bx},${P(my)}h${w - 24}M${bx},${P(my + 14)}h${w - 24}`, 2.4);
  const rw = (w - 24) * 0.58, rh = h * 0.2; L(`M${bx},${P(my + 26)}h${P(rw)}v${P(rh)}h${P(-rw)}z`, 2.6);
  L(`M${P(bx + rw * 0.33)},${P(my + 26)}v${P(rh)}M${P(bx + rw * 0.66)},${P(my + 26)}v${P(rh)}M${bx},${P(my + 26 + rh * 0.5)}h${P(rw * 0.33)}`, 1.8);
  for (let i = 0; i < 3; i++) { const cx = bx + rw * (0.165 + i * 0.33), cy = my + 26 + rh * 0.7; s += `<rect x="${P(cx - 14)}" y="${P(cy - 8)}" width="28" height="16" rx="3" stroke-width="1.4"/><path d="M${P(cx - 6)},${P(cy)}h12M${P(cx)},${P(cy - 6)}v12" stroke-width="1.4"/>`; }
  const sx = bx + rw + 12, sw2 = w - 24 - rw - 12; for (let i = 0; i < 9; i++) L(`M${P(sx)},${P(my + 30 + i * rh / 9)}h${P(sw2)}`, 1.3, 0.8); L(`M${P(sx)},${P(my + 26)}h${P(sw2)}v${P(rh)}h${P(-sw2)}z M${P(sx + sw2 / 2)},${P(my + 30)}v${P(rh - 8)}`, 2);
  // pipes: three parallel runs with elbows, flanges and valves = the escape route
  const py = my + 40 + rh; let px = x0 + 6, pyy = py, d = `M${px},${P(py)}`, vs = []; for (let i = 0; i < 4; i++) { const a = w * (0.12 + r() * 0.1); vs.push([px + a / 2, pyy]); px += a; const dv = 12 + r() * 16; d += ` H${P(px)} q10,0 10,10 v${P(dv)} q0,10 10,10`; pyy += dv + 20; px += 20; }
  for (let j = 0; j < 3; j++) L(d.replace(/M([\d.-]+),([\d.-]+)/, (_, a, b) => `M${a},${P(+b + j * 9)}`), j === 0 ? 3.2 : 1.8, j === 0 ? 0.95 : 0.7);
  for (const [vx, vy0] of vs) { const vy = vy0 + 4; s += `<circle cx="${P(vx)}" cy="${P(vy)}" r="6" stroke-width="2"/><path d="M${P(vx - 5)},${P(vy - 5)}l10,10m0,-10l-10,10" stroke-width="1.3"/>`; }
  // vertical risers down the abdomen
  for (const fx of [0.18, 0.5, 0.82]) { const vx = x0 + w * fx; L(`M${P(vx)},${P(py + 50)}V${P(y0 + h - 10)}M${P(vx + 7)},${P(py + 50)}V${P(y0 + h - 10)}`, 1.8, 0.85); for (let y = py + 60; y < y0 + h - 14; y += 22) L(`M${P(vx - 4)},${P(y)}h15`, 1.6); }
  // lower: yard wall with towers, dimension lines and title block
  const ly = y0 + h * 0.78; L(`M${x0 + 8},${P(ly)}h${w - 16}`, 2.8); for (let i = 0; i < 4; i++) { const tx = x0 + 18 + i * (w - 36) / 3; s += `<rect x="${P(tx - 9)}" y="${P(ly - 9)}" width="18" height="18" stroke-width="2"/><path d="M${P(tx - 9)},${P(ly - 9)}l18,18m0,-18l-18,18" stroke-width="1"/>`; }
  for (let i = 0; i < 4; i++) { const yy = y0 + h * (0.05 + i * 0.24) + 3, xa = x0 + 16 + r() * w * 0.15, xb = xa + w * (0.35 + r() * 0.35);
    L(`M${P(xa)},${P(yy)}H${P(xb)}M${P(xa)},${P(yy - 6)}v12M${P(xb)},${P(yy - 6)}v12M${P(xa)},${P(yy)}l8,-4m-8,4l8,4M${P(xb)},${P(yy)}l-8,-4m8,4l-8,4`, 1.3, 0.75);
    for (let k = 0; k < 4; k++) L(`M${P((xa + xb) / 2 - 16 + k * 8)},${P(yy - 7)}v-5`, 1.2, 0.7); }
  L(`M${x0 + w - 86},${y0 + h - 6}v-38h80`, 2); for (let i = 0; i < 4; i++) L(`M${x0 + w - 80},${y0 + h - 36 + i * 8}h${P(36 + r() * 34)}`, 1.3, 0.7);
  for (let i = 0; i < 5; i++) { const cx = x0 + 18 + r() * (w - 36), cy = y0 + h * (0.82 + r() * 0.12); s += `<circle cx="${P(cx)}" cy="${P(cy)}" r="7" stroke-width="1.6"/><path d="M${P(cx - 3)},${P(cy)}h6" stroke-width="1.6"/>`; }
  const nx = x0 + 26, ny = y0 + h * 0.86; s += `<circle cx="${nx}" cy="${P(ny)}" r="16" stroke-width="2"/><path d="M${nx},${P(ny - 22)}l6,22l-6,-5l-6,5z" fill="${INK}" stroke-width="1.4"/>`;
  return s + `</g>`;
}
// feathered wings on the shoulders and a gothic arch on the chest, framing the plan
function wings(sh, shY, side) { let s = `<g fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity=".9">`;
  for (let i = 0; i < 6; i++) { const x = side * (sh - 4), y = shY - 6 + i * 13; s += `<path d="M${x},${y} q${-side * 20},2 ${-side * 36},${12 + i * 3} q${side * 18},0 ${side * 36},-6"/>`; }
  return s + `</g>`; }
// full-sleeve tattoo along an arm segment (local coords: x runs along the limb)
function armPlan(L, w, seed) { const r = rng(seed); let s = `<g fill="none" stroke="${INK}" stroke-linecap="round">`;
  let g = ""; for (let x = 0; x < L; x += 10) g += `M${P(x)},${P(-w / 2)}v${P(w)}`; s += `<path d="${g}" stroke-width=".7" opacity=".3"/>`;
  s += `<path d="M2,${P(-w * 0.3)}H${P(L - 2)}M2,${P(-w * 0.18)}H${P(L - 2)}" stroke-width="2.2"/>`;
  for (let x = 10; x < L - 6; x += 16 + r() * 10) s += `<path d="M${P(x)},${P(-w * 0.3)}v${P(w * 0.12)}" stroke-width="1.5"/>`;
  s += `<path d="M4,${P(w * 0.2)}H${P(L * 0.4)}q7,0 7,-7v-4q0,-7 7,-7H${P(L - 4)}" stroke-width="2"/>`;
  for (let x = 14; x < L - 14; x += 34 + r() * 16) s += `<rect x="${P(x)}" y="${P(-w * 0.08)}" width="16" height="${P(w * 0.2)}" stroke-width="1.4"/><circle cx="${P(x + 26)}" cy="${P(w * 0.3)}" r="3.5" stroke-width="1.4"/>`;
  return s + `</g>`; }
// head outline: top is an ellipse, the jaw can be rounder (0.4) or squarer (0.95)
const headPath = (rx, ry, jw, hy) => `M${-rx},${hy} C${-rx},${P(hy - ry * 1.33)} ${rx},${P(hy - ry * 1.33)} ${rx},${hy} C${rx},${P(hy + ry * 0.55)} ${P(rx * jw)},${hy + ry} 0,${hy + ry} C${P(-rx * jw)},${hy + ry} ${-rx},${P(hy + ry * 0.55)} ${-rx},${hy} Z`;
function character(o) {
  const id = "c" + (UID++), skin = o.skin ?? "#ecd3b6";
  const W = o.build ?? 1, M = o.muscle ?? 0, sh = (o.female ? 68 : 76) * W + 16 * M, hipY = -520, shY = -760, neckY = -812, hy = -905;
  const legW = 40 * (0.85 + 0.15 * W) + 4 * M, wa = 36 * W + legW / 2, armW = 30 * (0.85 + 0.15 * W) + 9 * M;
  const rx = o.faceW ?? 80, ry = o.faceH ?? 95, jw = o.jaw ?? 0.55, HP = headPath(rx, ry, jw, hy), hs = `translate(0,${hy}) scale(${P(rx / 80)},${(ry / 95).toFixed(3)}) translate(0,${-hy})`;
  const shirt = o.shirt ?? "#7da3c4", pants = o.pants ?? "#33435a", shoes = o.shoes ?? "#2a2422";
  const PIN = (p) => `<circle cx="${P(p[0])}" cy="${P(p[1])}" r="5" fill="#c4a26a" stroke="${OL}" stroke-width="2.2"/>`;
  const arms = o.arms ?? { L: [[-sh - 10, -625], [-sh - 12, -490]], R: [[sh + 10, -625], [sh + 12, -490]] };
  const sleeve = o.sleeve ?? "long";
  const torsoPath = `M${P(-sh)},${shY + 10} Q${P(-sh)},${shY - 12} ${P(-sh + 28)},${shY - 16} L${P(sh - 28)},${shY - 16} Q${P(sh)},${shY - 12} ${P(sh)},${shY + 10} C${P(sh + 2)},${shY + 120} ${P(wa + 2)},${hipY - 70} ${P(wa)},${hipY + 15} L${P(-wa)},${hipY + 15} C${P(-wa - 2)},${hipY - 70} ${P(-sh - 2)},${shY + 120} ${P(-sh)},${shY + 10} Z`;
  let s = `<g><defs>${UID === 1 ? DEFS : ""}<clipPath id="${id}t"><path d="${torsoPath}"/></clipPath><clipPath id="${id}h"><path d="${HP}"/></clipPath></defs>`;
  s += `<ellipse cx="0" cy="4" rx="${P(100 * W)}" ry="18" fill="#000" opacity=".22"/>`; // floor shadow
  const legs = o.legs ?? { L: [[-36 * W, -275], [-38 * W, -40]], R: [[36 * W, -275], [38 * W, -40]] };
  for (const k of ["L", "R"]) { const hip = [k === "L" ? -36 * W : 36 * W, hipY + 10], [kn, an] = legs[k];
    s += seg(hip, kn, legW, pants, "", 0) + seg(kn, an, legW * 0.94, pants, "", 2) + PIN(kn);
    s += `<path d="M${P(an[0] - 28)},${P(an[1] + 30)} q0,-36 30,-38 q38,0 42,32 l0,6 z" fill="${shoes}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M${P(an[0] - 20)},${P(an[1] + 2)} q14,-8 30,-2" stroke="#fff" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  const coatCol = o.coat ?? "#f3f1ec";
  const armSeg = (k) => { const shp = [k === "L" ? -sh + 6 : sh - 6, shY + 14], [el, wr] = arms[k];
    const sc = o.sleeveCol ?? (o.outfit === "suit" ? (o.jacket ?? "#2b3446") : (o.outfit === "coat" || o.outfit === "labcoat") ? coatCol : o.outfit === "uniform" ? (o.shirt ?? "#2c3650") : shirt), sl2 = o.outfit === "tee" ? "rolled" : sleeve, upper = sl2 === "none" ? skin : sc, lower = sl2 === "long" ? sc : skin, sd = (o.seed ?? 3) + (k === "L" ? 1 : 5);
    let t = seg(shp, el, armW, upper, sl2 === "none" && o.tattoo ? armPlan(Math.hypot(el[0] - shp[0], el[1] - shp[1]), armW, sd) : "", sl2 === "none" ? 0 : 2);
    t += seg(el, wr, armW * 0.92, lower, sl2 !== "long" && o.tattoo ? armPlan(Math.hypot(wr[0] - el[0], wr[1] - el[1]), armW * 0.92, sd + 2) : "", sl2 === "long" ? 2 : 0);
    if (sl2 === "rolled" && o.outfit !== "tee") { const m = [el[0] + (wr[0] - el[0]) * 0.1, el[1] + (wr[1] - el[1]) * 0.1]; t += seg(el, m, armW * 1.14, sc, "", 1); }
    if (M && sl2 !== "long") { const m = [(el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2]; t += `<path d="M${P(m[0] - 6)},${P(m[1] - 30)} q6,26 2,52" stroke="${OL}" stroke-width="2.4" opacity=".35" fill="none"/>`; }
    t += PIN(shp) + PIN(el) + hand(wr, 24 * (0.9 + 0.1 * W) + 3 * M, skin, k === "L" ? -1 : 1); return t; };
  // neck, with the chin's shadow
  const nw = o.neck ?? (o.female ? 34 : 40 + 22 * M);
  s += `<rect x="${-nw / 2}" y="${neckY}" width="${nw}" height="62" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/><path d="M${-nw / 2 + 2},${neckY + 4} q${nw / 2 - 2},24 ${nw - 4},0 v14 q${-nw / 2 + 2},14 ${-nw + 4},0 z" fill="#7a4a2a" opacity=".25"/>`;
  if (M) s += `<path d="M${-nw / 2},${neckY + 40} L${-sh + 20},${shY - 14} M${nw / 2},${neckY + 40} L${sh - 20},${shY - 14}" stroke="${OL}" stroke-width="3" opacity=".4"/>`;
  let outline = true;
  if (o.outfit === "suit") {
    s += `<path d="${torsoPath}" fill="${o.jacket ?? "#2b3446"}"/>`;
    s += `<path d="M-44,${shY - 16} L0,${shY + 120} L44,${shY - 16} Z" fill="#f4f1ea" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M-13,${shY - 6} L13,${shY - 6} L8,${shY + 10} L17,${shY + 120} L0,${shY + 140} L-17,${shY + 120} L-8,${shY + 10} Z" fill="${o.tie ?? "#1d2230"}" stroke="${OL}" stroke-width="3.5"/>`;
    s += `<path d="M-44,${shY - 16} L-56,${shY + 36} L-36,${shY + 44} L-12,${shY + 150} M44,${shY - 16} L56,${shY + 36} L36,${shY + 44} L12,${shY + 150}" stroke="${OL}" stroke-width="4" fill="none" stroke-linejoin="round"/>`;
    s += `<circle cx="0" cy="${shY + 190}" r="6" fill="${OL}"/><circle cx="0" cy="${shY + 230}" r="6" fill="${OL}"/>`;
  } else if (o.outfit === "labcoat") {
    // knee-length white doctor's coat over scrubs, stethoscope, ID badge
    outline = false; const bot = -250, fl = wa + 34;
    s += `<path d="${torsoPath}" fill="${o.inner ?? "#7fa7b8"}"/><path d="M-26,${shY - 16} L0,${shY + 50} L26,${shY - 16}" fill="${skin}" stroke="${OL}" stroke-width="3.5"/>`;
    for (const k of [-1, 1]) { s += `<path d="M${P(k * sh)},${shY + 10} Q${P(k * sh)},${shY - 12} ${P(k * (sh - 28))},${shY - 16} L${k * 26},${shY - 16} L${k * 12},${shY + 110} L${k * 6},${bot} L${P(k * fl)},${bot} C${P(k * (fl - 4))},${hipY - 20} ${P(k * (sh + 6))},${shY + 160} ${P(k * sh)},${shY + 10} Z" fill="${coatCol}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
      s += `<path d="M${P(k * (sh - 4))},${shY + 20} C${P(k * (sh - 2))},${shY + 160} ${P(k * (fl - 10))},${hipY} ${P(k * (fl - 6))},${bot - 6} L${P(k * (fl - 40))},${bot - 6} L${P(k * 30)},${shY + 120} Z" fill="#000" opacity=".06"/>`;
      s += `<path d="M${k * 26},${shY - 16} L${k * 48},${shY + 40} L${k * 22},${shY + 56}" fill="${coatCol}" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
      s += `<path d="M${P(k * (fl - 58))},${hipY + 30} h${k * 46} v40 h${-k * 46} z" fill="none" stroke="${OL}" stroke-width="3"/>`;
      s += `<path d="M${P(k * (fl - 20))},${hipY + 140} q${-k * 10},50 ${-k * 4},100" stroke="${OL}" stroke-width="2.4" opacity=".3" fill="none"/>`; }
    s += `<path d="M${P(sh - 52)},${shY + 66} h30 v32 h-30 z" fill="none" stroke="${OL}" stroke-width="3"/><path d="M${P(sh - 44)},${shY + 58} v26 M${P(sh - 36)},${shY + 60} v24" stroke-width="4" stroke="#3a6ea5"/><path d="M${P(sh - 36)},${shY + 60} v24" stroke="#b8322a" stroke-width="4"/>`;
    s += `<rect x="${P(-sh + 18)}" y="${shY + 78}" width="34" height="44" rx="4" fill="#fdfdfb" stroke="${OL}" stroke-width="2.6"/><rect x="${P(-sh + 23)}" y="${shY + 84}" width="12" height="14" fill="#8fb2c8"/><path d="M${P(-sh + 23)},${shY + 106} h24 M${P(-sh + 23)},${shY + 113} h18" stroke="${OL}" stroke-width="2"/><path d="M${P(-sh + 35)},${shY + 78} v-14" stroke="${OL}" stroke-width="2"/>`;
    s += `<path d="M-22,${shY - 14} C-46,${shY + 40} -34,${shY + 120} -14,${shY + 150} M22,${shY - 14} C46,${shY + 40} 30,${shY + 110} 18,${shY + 140}" fill="none" stroke="#2a2a2e" stroke-width="6" stroke-linecap="round"/><circle cx="18" cy="${shY + 152}" r="12" fill="#b8bec4" stroke="${OL}" stroke-width="3.5"/><circle cx="-14" cy="${shY + 154}" r="6" fill="#2a2a2e"/>`;
    for (let y = shY + 140; y < bot; y += 90) s += `<circle cx="16" cy="${y}" r="5" fill="#e8e4da" stroke="${OL}" stroke-width="2"/>`;
  } else if (o.outfit === "coat") {
    s += `<path d="${torsoPath}" fill="${o.inner ?? "#6d8fb0"}"/>`;
    s += `<path d="M-30,${shY - 16} L0,${shY + 30} L30,${shY - 16}" fill="${skin}" stroke="${OL}" stroke-width="3.5"/>`;
    for (const k of [-1, 1]) s += `<path d="M${P(k * sh)},${shY + 10} Q${P(k * sh)},${shY - 12} ${P(k * (sh - 28))},${shY - 16} L${k * 30},${shY - 16} L${k * 14},${shY + 90} L${k * 18},${hipY + 60} L${P(k * (wa + 8))},${hipY + 60} C${P(k * (wa + 6))},${hipY - 70} ${P(k * (sh + 2))},${shY + 120} ${P(k * sh)},${shY + 10} Z" fill="${coatCol}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<path d="M-30,${shY - 16} L-46,${shY + 40} L-22,${shY + 50} M30,${shY - 16} L46,${shY + 40} L22,${shY + 50}" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`;
  } else if (o.outfit === "uniform") {
    s += `<path d="${torsoPath}" fill="${o.shirt ?? "#2c3650"}"/>`;
    s += `<path d="M-32,${shY - 16} L0,${shY + 30} L32,${shY - 16}" fill="${o.tieCol ? "#e9e6dd" : skin}" stroke="${OL}" stroke-width="4"/>`;
    if (o.tieCol) s += `<path d="M-8,${shY - 4} L8,${shY - 4} L10,${shY + 80} L0,${shY + 94} L-10,${shY + 80} Z" fill="${o.tieCol}" stroke="${OL}" stroke-width="3"/>`;
    s += `<path d="M-48,${shY - 18} L-28,${shY + 26} L-4,${shY + 30} L-32,${shY - 16} Z M48,${shY - 18} L28,${shY + 26} L4,${shY + 30} L32,${shY - 16} Z" fill="${o.shirt ?? "#2c3650"}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    for (const x of [-38 * W, 38 * W]) s += `<rect x="${P(x - 18)}" y="${shY + 66}" width="36" height="38" rx="4" fill="none" stroke="${OL}" stroke-width="3"/><path d="M${P(x - 18)},${shY + 66} l0,12 l36,0 l0,-12" fill="#00000030" stroke="${OL}" stroke-width="3"/>`;
    s += `<path d="M${P(-38 * W)},${shY + 40} l7,14 l15,2 l-11,10 l3,15 l-14,-8 l-14,8 l3,-15 l-11,-10 l15,-2 z" fill="#e0b94a" stroke="${OL}" stroke-width="2.2"/>`;
    s += `<rect x="${P(-wa - 2)}" y="${hipY - 4}" width="${P(2 * wa + 4)}" height="18" fill="#1b1b1b" stroke="${OL}" stroke-width="3"/><rect x="-14" y="${hipY - 2}" width="28" height="14" rx="2" fill="#c9a24a" stroke="${OL}" stroke-width="2"/>`;
  } else if (o.outfit === "tee") {
    s += `<path d="${torsoPath}" fill="${shirt}"/><path d="M-28,${shY - 16} Q0,${shY + 22} 28,${shY - 16}" fill="${skin}" stroke="${OL}" stroke-width="4"/>`;
  } else if (o.outfit === "bare") {
    s += `<path d="${torsoPath}" fill="${skin}"/>`;
    if (o.tattoo) s += `<g clip-path="url(#${id}t)">${blueprint([-sh, shY - 16, sh * 2, hipY - shY + 30], o.seed ?? 3)}${wings(sh, shY, -1)}${wings(sh, shY, 1)}</g>`;
    s += `<path d="M-50,${shY + 70} q26,24 48,2 M50,${shY + 70} q-26,24 -48,2 M0,${shY + 120} l0,100 M-26,${hipY - 30} q26,14 52,0" stroke="${OL}" stroke-width="3" fill="none" opacity=".45"/>`;
  } else {
    s += `<path d="${torsoPath}" fill="${shirt}"/>`;
    s += `<path d="M-30,${shY - 16} L0,${shY + 36} L30,${shY - 16}" fill="${skin}" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M-46,${shY - 18} L-26,${shY + 26} L-4,${shY + 30} L-30,${shY - 16} Z M46,${shY - 18} L26,${shY + 26} L4,${shY + 30} L30,${shY - 16} Z" fill="${o.collar ?? shirt}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<path d="M0,${shY + 40} L0,${hipY + 15} M9,${shY + 40} L9,${hipY + 15}" stroke="${OL}" stroke-width="2.6" opacity=".7"/>`;
    for (const y of [shY + 80, shY + 150, shY + 220]) s += `<circle cx="4.5" cy="${y}" r="4.5" fill="#ece8de" stroke="${OL}" stroke-width="2"/>`;
    const px = sh * 0.5;
    for (const x of [-px, px]) s += `<rect x="${P(x - 19)}" y="${shY + 66}" width="38" height="42" rx="5" fill="none" stroke="${OL}" stroke-width="3.2"/><path d="M${P(x - 19)},${shY + 66} l0,14 l38,0 l0,-14" fill="${o.shirtD ?? "#6b91b2"}" stroke="${OL}" stroke-width="3.2"/>`;
    if (o.number) s += `<text x="${P(px)}" y="${shY + 132}" font-family="Arial" font-weight="700" font-size="15" text-anchor="middle" fill="#1d2a3a">${o.number}</text>`;
    if (M) s += `<path d="M${P(-sh + 14)},${shY + 118} Q-30,${shY + 146} -8,${shY + 116} M${P(sh - 14)},${shY + 118} Q30,${shY + 146} 8,${shY + 116}" stroke="${OL}" stroke-width="3" fill="none" opacity=".4"/>`;
    s += `<path d="M${P(-sh + 8)},${shY + 40} q16,26 14,60 M${P(sh - 8)},${shY + 40} q-16,26 -14,60 M${P(-wa + 10)},${hipY - 24} q16,-16 36,-8 M${P(wa - 10)},${hipY - 24} q-16,-16 -36,-8" stroke="${OL}" stroke-width="2.6" fill="none" opacity=".35" stroke-linecap="round"/>`;
    s += `<path d="M${P(-wa - 1)},${hipY + 6} L${P(wa + 1)},${hipY + 6}" stroke="${OL}" stroke-width="3" opacity=".6"/>`;
  }
  if (outline) s += `<path d="${torsoPath}" fill="url(#gLit)"/><path d="${torsoPath}" fill="none" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  s += armSeg("L") + armSeg("R");
  // ---- head ----
  const hc = o.hairCol ?? "#3a2e28";
  const behind = o.hair === "long" ? (o.hairLen ?? 150) : o.hair === "back" ? 105 : 0;
  if (behind) s += `<g transform="${hs}">${(() => { const bw = o.hair === "back" ? 86 : 92, bx = o.hair === "back" ? 84 : 100, ew = o.hair === "back" ? 78 : 98; return `<path d="M${-bw},${hy - 20} Q${-bx},${hy - 120} 0,${hy - 122} Q${bx},${hy - 120} ${bw},${hy - 20} Q${bx},${hy + behind * 0.6} ${ew},${hy + behind} Q50,${hy + behind + 16} 30,${hy + behind - 10} L-30,${hy + behind - 10} Q-50,${hy + behind + 16} ${-ew},${hy + behind} Q${-bx},${hy + behind * 0.6} ${-bw},${hy - 20} Z"`; })()} fill="${hc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M70,${hy + 40} q10,40 16,${behind - 40} M-70,${hy + 40} q-10,40 -16,${behind - 40} M50,${hy + 70} q6,30 8,${behind - 80} M-50,${hy + 70} q-6,30 -8,${behind - 80}" stroke="#000" stroke-opacity=".25" stroke-width="4" fill="none"/></g>`;
  if (o.hair !== "long") for (const k of [-1, 1]) s += `<ellipse cx="${k * rx}" cy="${hy + 8}" rx="${o.earW ?? 15}" ry="22" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/><path d="M${k * (rx - 2)},${hy - 2} q${k * 8},8 ${k * 2},20" stroke="${OL}" stroke-width="2.5" fill="none" opacity=".6"/>`;
  s += `<path d="${HP}" fill="${skin}"/><path d="${HP}" fill="url(#gHead)"/>`;
  for (const k of [-1, 1]) s += `<ellipse cx="${k * 44}" cy="${hy + 36}" rx="18" ry="10" fill="#e39a7c" opacity=".13"/>`;
  if (o.stubble) { s += `<g clip-path="url(#${id}h)"><path d="M-90,${hy + 20} Q-86,${hy + 110} 0,${hy + 110} Q86,${hy + 110} 90,${hy + 20} Q60,${hy + 50} 32,${hy + 46} Q0,${hy + 32} -32,${hy + 46} Q-60,${hy + 50} -90,${hy + 20} Z" fill="${o.stubCol ?? "#4e4038"}" opacity="${o.stubble}"/>`;
    const r = rng(5); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 2 * rx, y = hy + 40 + r() * ry * 0.6; s += `<circle cx="${P(x)}" cy="${P(y)}" r="1.3" fill="#2a201c" opacity=".35"/>`; } s += `</g>`; }
  if (o.gaunt) for (const k of [-1, 1]) s += `<path d="M${k * 52},${hy + 22} q${-k * 6},26 ${-k * 2},48" stroke="${OL}" stroke-width="2.4" opacity=".4" fill="none"/>`;
  if (o.hair === "buzz" || o.hair === "shaved") { const op = o.hair === "buzz" ? (o.hairOp ?? 0.9) : 0.32, hl = o.hairline ?? 60;
    const cap = `M-86,${hy - 4} Q-88,${hy - 108} 0,${hy - 108} Q88,${hy - 108} 86,${hy - 4} Q80,${hy - hl + 26} 68,${hy - hl + 10} Q50,${hy - hl - 2} 26,${hy - hl} Q8,${hy - hl + 4} 0,${hy - hl - 2} Q-8,${hy - hl + 4} -26,${hy - hl} Q-50,${hy - hl - 2} -68,${hy - hl + 10} Q-80,${hy - hl + 26} -86,${hy - 4} Z`;
    s += `<g clip-path="url(#${id}h)"><g transform="${hs}" opacity="${op}"><clipPath id="${id}c"><path d="${cap}"/></clipPath><path d="${cap}" fill="${hc}"/><path d="${cap}" fill="url(#gHair)"/><g clip-path="url(#${id}c)">`;
    const r = rng(11); for (let i = 0; i < 200; i++) { const x = (r() - 0.5) * 176, y = hy - 110 + r() * (110 - hl + 30); const a = (r() - 0.5) * 0.8; s += `<path d="M${P(x)},${P(y)} l${P(Math.sin(a) * 4)},${P(Math.cos(a) * 5)}" stroke="${r() < 0.6 ? "#000" : "#fff"}" stroke-opacity="${r() < 0.6 ? 0.35 : 0.18}" stroke-width="1.6"/>`; }
    s += `</g><path d="M-50,${hy - 92} q40,-18 90,-6" stroke="#fff" stroke-opacity=".18" stroke-width="8" fill="none" stroke-linecap="round"/></g></g>`; }
  if (o.beard === "goatee") s += `<path d="M-28,${hy + 60} Q0,${hy + 52} 28,${hy + 60} Q32,${hy + 92} 0,${hy + 100} Q-32,${hy + 92} -28,${hy + 60} Z M-22,${hy + 70} Q0,${hy + 64} 22,${hy + 70} Q0,${hy + 76} -22,${hy + 70} Z" fill="${hc}" fill-rule="evenodd" opacity=".9" clip-path="url(#${id}h)"/>`;
  if (o.beard === "chin") s += `<g fill="${hc}" opacity=".9" clip-path="url(#${id}h)"><path d="M-12,${hy + ry - 14} Q0,${hy + ry - 20} 12,${hy + ry - 14} L10,${hy + ry} L-10,${hy + ry} Z"/><path d="M-6,${hy + 76} h12 v8 h-12 z"/></g>`;
  s += `<path d="${HP}" fill="none" stroke="${OL}" stroke-width="${SW + 1}"/>`;
  if (o.beard === "full") { const bc = o.beardCol ?? hc; s += `<path d="M${-rx + 4},${hy + 26} C${-rx + 4},${hy + ry * 0.7} ${-rx * jw - 2},${hy + ry + 6} 0,${hy + ry + 6} C${rx * jw + 2},${hy + ry + 6} ${rx - 4},${hy + ry * 0.7} ${rx - 4},${hy + 26} Q${rx - 14},${hy + 56} 32,${hy + 54} Q0,${hy + 48} -32,${hy + 54} Q${-rx + 14},${hy + 56} ${-rx + 4},${hy + 26} Z M-22,${hy + 66} Q0,${hy + 58} 22,${hy + 66} Q0,${hy + 80} -22,${hy + 66} Z" fill="${bc}" fill-rule="evenodd" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"/>`;
    const r = rng(9); for (let i = 0; i < 50; i++) { const x = (r() - 0.5) * 1.7 * rx, y = hy + 50 + r() * (ry - 40); s += `<path d="M${P(x)},${P(y)} l${P((r() - 0.5) * 3)},6" stroke="#fff" stroke-opacity=".22" stroke-width="1.6"/>`; } }
  if (o.beard === "mustache" || o.beard === "goatee" || o.beard === "full" || o.beard === "chin") { const th = o.beard === "chin" ? 4 : 8; s += `<path d="M-26,${hy + 60} Q-14,${hy + 60 - th} 0,${hy + 56} Q14,${hy + 60 - th} 26,${hy + 60} Q14,${hy + 60} 0,${hy + 61} Q-14,${hy + 60} -26,${hy + 60} Z" fill="${o.beardCol ?? hc}" stroke="${OL}" stroke-width="2"/>`; }
  // hair on top (scaled to the head's size)
  let H = "";
  if (o.hair === "short" || o.hair === "slick") { const sl = o.hair === "slick";
    H += `<path d="M-84,${hy + 2} Q-96,${hy - 126} ${sl ? 10 : -6},${hy - 122} Q96,${hy - 120} 86,${hy + 2} Q80,${hy - 44} ${sl ? 52 : 40},${hy - 62} Q${sl ? 0 : 10},${hy - 54} ${sl ? -40 : -30},${hy - 66} Q-74,${hy - 50} -84,${hy + 2} Z" fill="${hc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    H += `<path d="M-40,${hy - 104} q40,-14 80,0" stroke="#fff" stroke-opacity=".18" stroke-width="6" fill="none" stroke-linecap="round"/>`; }
  if (o.hair === "back") { // long hair combed straight back, high hairline, sideburns
    H += `<path d="M-86,${hy + 16} Q-98,${hy - 128} 0,${hy - 126} Q98,${hy - 128} 86,${hy + 16} L78,${hy + 16} Q80,${hy - 36} 62,${hy - 62} Q0,${hy - 84} -62,${hy - 62} Q-80,${hy - 36} -78,${hy + 16} Z" fill="${hc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    H += `<path d="M-50,${hy - 70} Q-40,${hy - 110} 0,${hy - 120} M-20,${hy - 76} Q-10,${hy - 112} 30,${hy - 118} M14,${hy - 78} Q30,${hy - 108} 60,${hy - 104} M44,${hy - 70} Q66,${hy - 92} 78,${hy - 60}" stroke="#fff" stroke-opacity=".22" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; }
  if (o.hair === "part") { // slicked side part with a lock swept across, long sideburns
    H += `<path d="M-86,${hy + 30} Q-94,${hy - 118} -10,${hy - 118} Q94,${hy - 118} 86,${hy + 30} L80,${hy + 30} Q84,${hy - 44} 52,${hy - 66} Q14,${hy - 82} -34,${hy - 56} Q-64,${hy - 52} -80,${hy - 14} L-80,${hy + 30} Z" fill="${hc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    H += `<path d="M-40,${hy - 120} Q-44,${hy - 96} -36,${hy - 70}" stroke="#000" stroke-opacity=".45" stroke-width="3.5" fill="none"/><path d="M-20,${hy - 108} Q30,${hy - 118} 70,${hy - 80} M-10,${hy - 90} Q30,${hy - 100} 60,${hy - 70}" stroke="#fff" stroke-opacity=".25" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; }
  if (o.hair === "long") H += `<path d="M-84,${hy + 10} Q-92,${hy - 118} 0,${hy - 120} Q92,${hy - 118} 84,${hy + 10} Q76,${hy - 50} 30,${hy - 72} Q10,${hy - 60} -16,${hy - 74} Q-70,${hy - 56} -84,${hy + 10} Z" fill="${hc}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M16,${hy - 116} q-20,24 -32,42" stroke="#000" stroke-opacity=".3" stroke-width="3" fill="none"/><path d="M-30,${hy - 108} q30,-10 60,0" stroke="#fff" stroke-opacity=".2" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (o.hat === "cap") H += `<path d="M-90,${hy - 52} Q-92,${hy - 140} 0,${hy - 142} Q92,${hy - 140} 90,${hy - 52} Z" fill="${o.hatCol ?? "#1f2738"}" stroke="${OL}" stroke-width="${SW}"/><path d="M-96,${hy - 52} L96,${hy - 52} L78,${hy - 30} L-78,${hy - 30} Z" fill="#111" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M0,${hy - 120} l8,14 l15,2 l-11,10 l3,15 l-15,-8 l-15,8 l3,-15 l-11,-10 l15,-2 z" fill="#e0b94a" stroke="${OL}" stroke-width="2"/>`;
  if (H) s += `<g transform="${hs}">${H}</g>`;
  // face
  const ex = o.eyeX ?? 30, ey = hy + 2, iris = o.iris ?? "#4d7fb0", br = o.brow ?? 0.25, lk = (o.look ?? 0) * 4;
  if (o.heavyBrow) s += `<path d="M-56,${ey - 22} Q-30,${ey - 34} -6,${ey - 22} M56,${ey - 22} Q30,${ey - 34} 6,${ey - 22}" stroke="#7a4a2a" stroke-opacity=".3" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  for (const k of [-1, 1]) { const x = k * ex;
    const bi = k * 10, bo = k * 50, by = ey - 30;
    if (o.eyes === "closed") { s += `<path d="M${x - 17},${ey} Q${x},${ey - 14} ${x + 17},${ey}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/><path d="M${bi},${by} Q${k * 30},${by - 9} ${bo},${by + 2}" fill="none" stroke="${o.browCol ?? "#2c241f"}" stroke-width="${o.browW ?? 7.5}" stroke-linecap="round"/>`; continue; }
    if (o.female) s += `<path d="M${x + k * 14},${ey - 8} l${k * 8},-6 M${x + k * 18},${ey - 3} l${k * 8},-3" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<path d="M${x - 18},${ey} Q${x},${ey - 15} ${x + 18},${ey} Q${x},${ey + 11} ${x - 18},${ey} Z" fill="#fbfaf6" stroke="${OL}" stroke-width="2.6"/>`;
    s += `<circle cx="${x + lk}" cy="${ey - 1}" r="${o.eyes === "wide" ? 5.5 : 7.5}" fill="${iris}"/><circle cx="${x + lk}" cy="${ey - 1}" r="7.5" fill="none" stroke="#1b2a3a" stroke-width="1.6"/><circle cx="${x + lk}" cy="${ey - 1}" r="3.6" fill="#111"/><circle cx="${x + 2.4 + lk}" cy="${ey - 3.8}" r="1.8" fill="#fff"/>`;
    if (o.eyes === "squint") s += `<path d="M${x - 21},${ey - 16} L${x + 21},${ey - 16} L${x + 21},${ey - 1} Q${x},${ey - 7} ${x - 21},${ey - 1} Z" fill="${skin}"/><path d="M${x - 19},${ey - 1} Q${x},${ey - 8} ${x + 19},${ey - 1}" fill="none" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/>`;
    else s += `<path d="M${x - 19},${ey - 1} Q${x},${ey - 16} ${x + 19},${ey - 1}" fill="none" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/>`;
    s += `<path d="M${x - 12},${ey + 10} Q${x},${ey + 14} ${x + 12},${ey + 9}" fill="none" stroke="${OL}" stroke-width="1.6" opacity=".45"/>`;
    s += `<path d="M${bi},${P(by + br * 14)} Q${k * 30},${P(by - 7 + (o.browFlat ? 5 : 0))} ${bo},${P(by + 2 - br * 4)}" fill="none" stroke="${o.browCol ?? "#2c241f"}" stroke-width="${o.browW ?? 7.5}" stroke-linecap="round"/>`; }
  const nl = o.nose ?? 1;
  s += `<path d="M-3,${hy + 12} Q${P(-11 * nl)},${P(hy + 12 + 28 * nl)} -3,${P(hy + 12 + 34 * nl)} L${P(9 * nl)},${P(hy + 11 + 34 * nl)}" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6,${hy + 18} q10,14 8,26" stroke="#7a4a2a" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (o.glasses) { const gc = o.glassCol ?? "#2a2622", gw = o.glasses === "thick" ? 6.5 : 4.2, ex2 = o.eyeX ?? 30, gy = hy + 1;
    for (const k of [-1, 1]) s += `<rect x="${k * ex2 - 25}" y="${gy - 17}" width="50" height="34" rx="12" fill="#dfeef8" fill-opacity=".18" stroke="${gc}" stroke-width="${gw}"/><path d="M${k * ex2 - 16},${gy - 10} l10,-4" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M${-ex2 + 25},${gy - 6} Q0,${gy - 14} ${ex2 - 25},${gy - 6} M${-ex2 - 25},${gy - 8} L-84,${gy - 12} M${ex2 + 25},${gy - 8} L84,${gy - 12}" fill="none" stroke="${gc}" stroke-width="${gw}" stroke-linecap="round"/>`; }
  const m = o.mouth ?? "calm";
  s += m === "smirk" ? `<path d="M-20,${hy + 66} Q2,${hy + 70} 22,${hy + 59}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M22,${hy + 59} l4,-3" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>`
     : m === "open" ? `<ellipse cx="0" cy="${hy + 66}" rx="13" ry="16" fill="#5a2020" stroke="${OL}" stroke-width="4"/><path d="M-7,${hy + 76} q7,-5 14,0" stroke="#e07a7a" stroke-width="4" fill="none"/>`
     : m === "grin" ? `<path d="M-30,${hy + 56} Q0,${hy + 64} 30,${hy + 56} Q26,${hy + 86} 0,${hy + 88} Q-26,${hy + 86} -30,${hy + 56} Z" fill="#fbfaf6" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><path d="M-26,${hy + 68} Q0,${hy + 74} 26,${hy + 68} M-10,${hy + 60} l0,24 M10,${hy + 60} l0,24" stroke="${OL}" stroke-width="2" fill="none"/>`
     : m === "smile" ? `<path d="M-22,${hy + 63} Q0,${hy + 67} 22,${hy + 63} Q18,${hy + 78} 0,${hy + 79} Q-18,${hy + 78} -22,${hy + 63} Z" fill="#fbfaf6" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-30,${hy + 58} q-4,4 -2,8 M30,${hy + 58} q4,4 2,8" stroke="${OL}" stroke-width="2.6" fill="none" opacity=".6"/>`
     : m === "leer" ? `<path d="M-24,${hy + 66} Q0,${hy + 70} 28,${hy + 54} Q16,${hy + 80} -6,${hy + 76} Q-18,${hy + 74} -24,${hy + 66} Z" fill="#f4eee0" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-14,${hy + 69} l0,6 M-2,${hy + 68} l0,8 M10,${hy + 64} l0,10 M20,${hy + 59} l0,9" stroke="${OL}" stroke-width="1.8"/><path d="M28,${hy + 54} q6,-4 8,-10" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>`
     : m === "sneer" ? `<path d="M-22,${hy + 68} Q-4,${hy + 62} 10,${hy + 66} Q18,${hy + 58} 24,${hy + 56}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`
     : m === "lips" ? `<path d="M-18,${hy + 66} Q-8,${hy + 58} 0,${hy + 62} Q8,${hy + 58} 18,${hy + 66} Q0,${hy + 78} -18,${hy + 66} Z" fill="#c9686a" stroke="${OL}" stroke-width="3"/><path d="M-6,${hy + 70} q6,2 12,0" stroke="#fff" stroke-opacity=".4" stroke-width="2.4" fill="none"/>`
     : m === "grim" ? `<path d="M-22,${hy + 68} Q0,${hy + 62} 22,${hy + 68}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/>`
     : `<path d="M-18,${hy + 66} Q0,${hy + 70} 18,${hy + 66}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
  if (o.beard !== "full") s += `<path d="M-10,${hy + 80} q10,4 20,0" stroke="${OL}" stroke-width="2" opacity=".35" fill="none"/>`;
  if (o.jawline) s += `<path d="M${-rx + 16},${hy + 52} Q${-rx * jw},${hy + ry - 8} 0,${hy + ry - 2}" fill="none" stroke="${OL}" stroke-width="2.5" opacity=".3"/>`;
  if (o.cheek) for (const k of [-1, 1]) s += `<path d="M${k * 58},${hy + 30} q${-k * 4},14 ${-k * 12},22" stroke="${OL}" stroke-width="2.2" opacity=".3" fill="none"/>`;
  if (o.scar) s += `<path d="M48,${hy - 40} l8,22" stroke="#b77a66" stroke-width="3" opacity=".8"/>`;
  return s + `</g>`;
}
