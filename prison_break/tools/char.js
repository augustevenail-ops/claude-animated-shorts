// Flat 2D "puppet" character builder (SVG). Feet at y=0, up is negative. Returns an SVG <g> string.
// Look: beige skin, thick dark outline, simple line face, jointed stick limbs, mitten hands, soft side shading.
const OL = "#262626", SW = 5;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const P = (n) => n.toFixed(1);
// a limb segment between two points, rounded, with outline
function seg(a, b, w, fill, extra = "") {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), an = Math.atan2(dy, dx) * 180 / Math.PI;
  return `<g transform="translate(${P(a[0])},${P(a[1])}) rotate(${P(an)})"><rect x="${P(-w / 2)}" y="${P(-w / 2)}" width="${P(L + w)}" height="${P(w)}" rx="${P(w / 2)}" fill="${fill}" stroke="${OL}" stroke-width="${SW}"/>${extra}<rect x="${P(-w / 2 + 4)}" y="${P(w / 2 - 12)}" width="${P(L + w - 8)}" height="8" rx="4" fill="#000" opacity=".12"/></g>`;
}
function hand(p, r, skin, dir = 1) {
  const [x, y] = p;
  return `<g transform="translate(${P(x)},${P(y)}) scale(${dir},1)"><path d="M-${r * 0.75},-${r * 0.2} q0,-${r * 0.9} ${r * 0.8},-${r * 0.85} q${r * 0.85},0 ${r * 0.8},${r * 0.9} l0,${r * 0.75} q0,${r * 0.35} -${r * 0.25},${r * 0.35} q-${r * 0.2},0 -${r * 0.2},-${r * 0.3} q0,${r * 0.4} -${r * 0.3},${r * 0.4} q-${r * 0.25},0 -${r * 0.25},-${r * 0.35} q0,${r * 0.35} -${r * 0.3},${r * 0.35} q-${r * 0.3},0 -${r * 0.3},-${r * 0.45} z" fill="${skin}" stroke="${OL}" stroke-width="${SW - 1}" stroke-linejoin="round"/>
  <path d="M-${r * 0.72},-${r * 0.1} q-${r * 0.45},${r * 0.1} -${r * 0.3},${r * 0.45} q${r * 0.15},${r * 0.2} ${r * 0.35},0" fill="${skin}" stroke="${OL}" stroke-width="${SW - 1}" stroke-linejoin="round"/></g>`;
}
// procedural tattoo ink inside a clip: blueprint lines, scrolls, a few faces of a "wing" motif
function ink(id, box, seed, dense = 1) {
  const r = rng(seed), [x0, y0, w, h] = box; let s = `<g clip-path="url(#${id})" fill="none" stroke="#2c3a4c" stroke-linecap="round" opacity=".88">`;
  for (let i = 0; i < 14 * dense; i++) { const x = x0 + r() * w, y = y0 + r() * h, l = 20 + r() * 60; s += `<path d="M${P(x)},${P(y)} l${P(l)},0 m-${P(l * 0.5)},-6 l0,12" stroke-width="2"/>`; }
  for (let i = 0; i < 22 * dense; i++) { const x = x0 + r() * w, y = y0 + r() * h, k = 14 + r() * 34;
    s += `<path d="M${P(x)},${P(y)} c${P(k)},${P(-k)} ${P(2 * k)},${P(k * 0.4)} ${P(k)},${P(k)} s${P(-k * 1.2)},${P(-k * 0.2)} ${P(-k * 0.4)},${P(-k * 0.9)}" stroke-width="${P(2 + r() * 2.5)}"/>`; }
  for (let i = 0; i < 10 * dense; i++) { const x = x0 + r() * w, y = y0 + r() * h; s += `<circle cx="${P(x)}" cy="${P(y)}" r="${P(4 + r() * 9)}" stroke-width="2.2"/>`; }
  for (let i = 0; i < 6 * dense; i++) { const x = x0 + r() * w, y = y0 + r() * h, k = 25 + r() * 30; // feather wings
    for (let j = 0; j < 5; j++) s += `<path d="M${P(x)},${P(y + j * 7)} q${P(k * 0.5)},${P(-k * 0.5)} ${P(k)},${P(-k * 0.1 + j * 2)}" stroke-width="2.6"/>`; }
  return s + `</g>`;
}
let UID = 0;
function character(o) {
  const id = "c" + (UID++), skin = o.skin ?? "#ecd3b6", skinS = o.skinShade ?? "#d9b896";
  const W = o.build ?? 1, sh = 118 * W, wa = 98 * W, hipY = -470, shY = -755, neckY = -800, hy = -905;
  const shirt = o.shirt ?? "#7da3c4", pants = o.pants ?? "#33435a", shoes = o.shoes ?? "#2a2422";
  const armW = 40 * (0.85 + 0.15 * W), legW = 50 * (0.85 + 0.15 * W);
  const arms = o.arms ?? { L: [[-sh - 8, -600], [-sh - 4, -455]], R: [[sh + 8, -600], [sh + 4, -455]] };
  const sleeve = o.sleeve ?? "long"; // long | rolled | none
  let s = `<g>`;
  s += `<defs><clipPath id="${id}t"><path d="M${-sh},${shY + 10} Q${-sh},${shY - 12} ${-sh + 30},${shY - 16} L${sh - 30},${shY - 16} Q${sh},${shY - 12} ${sh},${shY + 10} L${wa},${hipY + 15} L${-wa},${hipY + 15} Z"/></clipPath>
  <clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="80" ry="95"/></clipPath></defs>`;
  // legs
  const legs = o.legs ?? { L: [[-46 * W, -245], [-50 * W, -40]], R: [[46 * W, -245], [50 * W, -40]] };
  for (const k of ["L", "R"]) { const hip = [k === "L" ? -46 * W : 46 * W, hipY + 10], [kn, an] = legs[k];
    s += seg(hip, kn, legW, pants) + seg(kn, an, legW * 0.92, pants);
    s += `<path d="M${P(an[0] - 34)},${P(an[1] + 30)} q0,-38 34,-40 q40,0 44,34 l0,6 z" fill="${shoes}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round" transform="translate(${k === "L" ? 0 : 0},0)"/>`; }
  // back arm sleeves drawn after torso? draw arms behind torso first (upper part), forearms on top later
  const armSeg = (k) => { const shp = [k === "L" ? -sh + 14 : sh - 14, shY + 12], [el, wr] = arms[k];
    const upper = sleeve === "none" ? skin : shirt, lower = sleeve === "long" ? shirt : skin;
    let t = seg(shp, el, armW, upper, sleeve === "none" && o.tattoo ? `<g opacity=".9">${tatStrip(Math.hypot(el[0] - shp[0], el[1] - shp[1]), armW, (o.seed ?? 3) + (k === "L" ? 1 : 2))}</g>` : "");
    t += seg(el, wr, armW * 0.92, lower, sleeve !== "long" && o.tattoo ? `<g opacity=".9">${tatStrip(Math.hypot(wr[0] - el[0], wr[1] - el[1]), armW * 0.92, (o.seed ?? 3) + (k === "L" ? 5 : 7))}</g>` : "");
    if (sleeve === "rolled") { const m = [el[0] + (wr[0] - el[0]) * 0.08, el[1] + (wr[1] - el[1]) * 0.08]; t += seg(el, m, armW * 1.12, shirt); }
    t += hand(wr, 26 * (0.9 + 0.1 * W), skin, k === "L" ? -1 : 1); return t; };
  // torso
  const torsoPath = `M${-sh},${shY + 10} Q${-sh},${shY - 12} ${-sh + 30},${shY - 16} L${sh - 30},${shY - 16} Q${sh},${shY - 12} ${sh},${shY + 10} L${wa},${hipY + 15} L${-wa},${hipY + 15} Z`;
  s += `<rect x="-26" y="${neckY}" width="52" height="60" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/>`;
  if (o.outfit === "suit") {
    s += `<path d="${torsoPath}" fill="${o.jacket ?? "#2b3446"}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    s += `<path d="M-48,${shY - 16} L0,${shY + 120} L48,${shY - 16} Z" fill="#f4f1ea" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M-14,${shY - 6} L14,${shY - 6} L8,${shY + 10} L18,${shY + 120} L0,${shY + 140} L-18,${shY + 120} L-8,${shY + 10} Z" fill="${o.tie ?? "#1d2230"}" stroke="${OL}" stroke-width="3.5"/>`;
    s += `<path d="M-48,${shY - 16} L-12,${shY + 160} M48,${shY - 16} L12,${shY + 160}" stroke="${OL}" stroke-width="4" fill="none"/>`;
    s += `<circle cx="0" cy="${shY + 190}" r="6" fill="${OL}"/><circle cx="0" cy="${shY + 240}" r="6" fill="${OL}"/>`;
  } else if (o.outfit === "bare") {
    s += `<path d="${torsoPath}" fill="${skin}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    if (o.tattoo) s += ink(id + "t", [-sh, shY - 20, sh * 2, hipY - shY + 40], o.seed ?? 3, 1.6);
    s += `<path d="M-60,${shY + 60} q30,22 56,4 M60,${shY + 60} q-30,22 -56,4 M0,${shY + 130} l0,120" stroke="${OL}" stroke-width="3" fill="none" opacity=".55"/>`;
    s += `<path d="${torsoPath}" fill="none" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  } else {
    s += `<path d="${torsoPath}" fill="${shirt}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    // chambray work shirt: open collar, placket, two chest pockets with flaps
    s += `<path d="M-40,${shY - 16} L0,${shY + 40} L40,${shY - 16}" fill="${skin}" stroke="${OL}" stroke-width="4"/>`;
    s += `<path d="M-58,${shY - 18} L-30,${shY + 30} L-4,${shY + 34} L-40,${shY - 16} Z M58,${shY - 18} L30,${shY + 30} L4,${shY + 34} L40,${shY - 16} Z" fill="${o.collar ?? shirt}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`;
    s += `<path d="M0,${shY + 40} L0,${hipY + 15}" stroke="${OL}" stroke-width="3.5"/>`;
    for (const y of [shY + 80, shY + 150, shY + 220]) s += `<circle cx="9" cy="${y}" r="4.5" fill="#e8e4da" stroke="${OL}" stroke-width="2"/>`;
    for (const x of [-62 * W, 62 * W]) s += `<rect x="${x - 30}" y="${shY + 70}" width="60" height="58" rx="5" fill="none" stroke="${OL}" stroke-width="3.5"/><path d="M${x - 30},${shY + 70} l0,18 l60,0 l0,-18" fill="${o.shirtD ?? "#6b91b2"}" stroke="${OL}" stroke-width="3.5"/>`;
    if (o.number) s += `<text x="${62 * W}" y="${shY + 160}" font-family="Arial" font-weight="700" font-size="20" text-anchor="middle" fill="#1d2a3a">${o.number}</text>`;
    s += `<path d="M${-wa},${hipY + 15} L${wa},${hipY + 15}" stroke="${OL}" stroke-width="4"/>`;
  }
  s += `<g clip-path="url(#${id}t)"><path d="${torsoPath}" fill="#000" opacity=".10" transform="translate(${sh * 1.45},0)"/></g>`; // right-side shade
  s += armSeg("L") + armSeg("R");
  // head
  s += `<ellipse cx="-80" cy="${hy + 8}" rx="15" ry="22" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/><ellipse cx="80" cy="${hy + 8}" rx="15" ry="22" fill="${skin}" stroke="${OL}" stroke-width="${SW}"/>`;
  s += `<ellipse cx="0" cy="${hy}" rx="80" ry="95" fill="${skin}"/>`;
  s += `<ellipse cx="34" cy="${hy + 6}" rx="62" ry="92" fill="${skinS}" opacity=".45" clip-path="url(#${id}h)"/>`;
  if (o.stubble) s += `<path d="M-74,${hy + 20} Q-70,${hy + 92} 0,${hy + 96} Q70,${hy + 92} 74,${hy + 20} Q50,${hy + 50} 30,${hy + 44} Q0,${hy + 30} -30,${hy + 44} Q-50,${hy + 50} -74,${hy + 20} Z" fill="#5a4a40" opacity="${o.stubble}" clip-path="url(#${id}h)"/>`;
  if (o.hair === "buzz" || o.hair === "shaved") { const op = o.hair === "buzz" ? 0.9 : 0.28;
    s += `<path d="M-84,${hy - 10} Q-86,${hy - 104} 0,${hy - 104} Q86,${hy - 104} 84,${hy - 10} Q76,${hy - 40} 62,${hy - 52} Q30,${hy - 64} 0,${hy - 62} Q-30,${hy - 64} -62,${hy - 52} Q-76,${hy - 40} -84,${hy - 10} Z" fill="${o.hairCol ?? "#3a2e28"}" opacity="${op}" clip-path="url(#${id}h)"/>`;
    const r = rng(11); for (let i = 0; i < 90; i++) { const a = Math.PI * (1.05 + 0.9 * r()), rr = 40 + 50 * r(); const x = Math.cos(a) * rr * 0.95, y = hy - 20 + Math.sin(a) * rr; if (y < hy - 50 || Math.abs(x) > 66) s += `<circle cx="${P(x)}" cy="${P(y)}" r="1.6" fill="#1a1412" opacity="${op * 0.6}" clip-path="url(#${id}h)"/>`; } }
  s += `<ellipse cx="0" cy="${hy}" rx="80" ry="95" fill="none" stroke="${OL}" stroke-width="${SW + 1}"/>`;
  // face
  const ex = 31, ey = hy + 2, iris = o.iris ?? "#4d7fb0", br = o.brow ?? 0.25; // brow: + = frown inward
  for (const k of [-1, 1]) { const x = k * ex;
    s += `<path d="M${x - 17},${ey} Q${x},${ey - 14} ${x + 17},${ey} Q${x},${ey + 10} ${x - 17},${ey} Z" fill="#fbfaf6" stroke="${OL}" stroke-width="3"/>`;
    s += `<circle cx="${x + (o.look ?? 0) * 4}" cy="${ey - 1}" r="7" fill="${iris}"/><circle cx="${x + (o.look ?? 0) * 4}" cy="${ey - 1}" r="3.4" fill="#111"/><circle cx="${x + 2 + (o.look ?? 0) * 4}" cy="${ey - 3.5}" r="1.6" fill="#fff"/>`;
    s += `<path d="M${x - 18},${ey - 1} Q${x},${ey - 15} ${x + 18},${ey - 1}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
    const bi = k * 12, bo = k * 48, by = ey - 30; s += `<path d="M${bi},${by + br * 14} Q${k * 30},${by - 6} ${bo},${by + 2 - br * 4}" fill="none" stroke="${o.browCol ?? OL}" stroke-width="${o.browW ?? 7}" stroke-linecap="round"/>`; }
  s += `<path d="M-3,${hy + 14} Q-10,${hy + 40} -2,${hy + 46} L8,${hy + 45}" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const m = o.mouth ?? "calm";
  s += m === "smirk" ? `<path d="M-20,${hy + 66} Q2,${hy + 70} 22,${hy + 60}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`
     : m === "grim" ? `<path d="M-22,${hy + 68} Q0,${hy + 62} 22,${hy + 68}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/>`
     : `<path d="M-18,${hy + 66} Q0,${hy + 70} 18,${hy + 66}" fill="none" stroke="${OL}" stroke-width="4" stroke-linecap="round"/>`;
  if (o.jawline) s += `<path d="M-60,${hy + 58} Q-40,${hy + 88} 0,${hy + 92}" fill="none" stroke="${OL}" stroke-width="2.5" opacity=".35"/>`;
  if (o.neckTat) s += `<path d="M-20,${neckY + 10} q10,18 22,6 q12,-12 18,14" fill="none" stroke="#2c3a4c" stroke-width="2.5"/>`;
  return s + `</g>`;
}
function tatStrip(L, w, seed) { const r = rng(seed); let s = `<g fill="none" stroke="#2c3a4c" stroke-linecap="round">`;
  for (let i = 0; i < L / 14; i++) { const x = r() * L, y = (r() - 0.5) * w * 0.7, k = 6 + r() * 12; s += `<path d="M${P(x)},${P(y)} c${P(k)},${P(-k)} ${P(2 * k)},${P(k * 0.5)} ${P(k)},${P(k)}" stroke-width="${P(1.6 + r() * 1.6)}"/>`; }
  for (let i = 0; i < L / 40; i++) { const x = r() * L; s += `<path d="M${P(x)},${P(-w * 0.35)} l0,${P(w * 0.7)}" stroke-width="1.6"/>`; }
  return s + `</g>`; }
