// 2D puppet-show engine: poses, camera, labels, effects and transitions, all as SVG strings. Frame size 1080x1920.
const Wd = 1080, Ht = 1920;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const eout = (x) => 1 - Math.pow(1 - cl(x), 3);
const back = (x) => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const F = (n) => (+n).toFixed(1);
// ---------- poses: return {arms, legs, dy} for a body of build W at local time t ----------
const POSES = {
  idle: (t, W, ph) => { const a = 3 * Math.sin(t * 1.6 + ph); return { arms: { L: [[-98 * W + a, -625], [-102 * W + a, -490]], R: [[98 * W - a, -625], [102 * W - a, -490]] }, dy: 3 * Math.sin(t * 2 + ph) }; },
  walk: (t, W, ph) => { const p = t * 7 + ph, s = Math.sin(p), c = Math.cos(p);
    return { arms: { L: [[-98 * W - 14 * s, -625], [-102 * W - 30 * s, -495]], R: [[98 * W + 14 * s, -625], [102 * W + 30 * s, -495]] },
      legs: { L: [[-36 * W + 18 * s, -272 + 8 * Math.max(0, s)], [-38 * W + 34 * s, -40 + 22 * Math.max(0, s)]], R: [[36 * W - 18 * s, -272 + 8 * Math.max(0, -s)], [38 * W - 34 * s, -40 + 22 * Math.max(0, -s)]] }, dy: -10 * Math.abs(c) }; },
  point: (t, W, ph) => { const j = 6 * Math.sin(t * 5 + ph); return { arms: { L: [[-98 * W, -625], [-102 * W, -490]], R: [[170 * W, -760], [240 * W + j, -870 + j]] }, dy: 2 * Math.sin(t * 2 + ph) }; },
  head: (t, W, ph) => { const j = 5 * Math.sin(t * 9 + ph); return { arms: { L: [[-170 * W, -820], [-80 * W + j, -950]], R: [[170 * W, -820], [80 * W - j, -950]] }, dy: 2 * Math.sin(t * 6 + ph) }; },
  up: (t, W, ph) => ({ arms: { L: [[-160 * W, -830], [-170 * W, -980]], R: [[160 * W, -830], [170 * W, -980]] }, dy: 0 }),
  gun: (t, W, ph) => ({ arms: { L: [[-98 * W, -625], [-102 * W, -490]], R: [[190 * W, -720], [300 * W, -735]] }, dy: 0, gun: 1 }),
  shrug: (t, W, ph) => { const k = 0.5 + 0.5 * Math.sin(t * 3 + ph); return { arms: { L: [[-140 * W, -640], [-200 * W, -700 - 20 * k]], R: [[140 * W, -640], [200 * W, -700 - 20 * k]] }, dy: -4 * k }; },
  hold: (t, W, ph) => ({ arms: { L: [[-110 * W, -620], [-40 * W, -640]], R: [[110 * W, -620], [40 * W, -640]] }, dy: 2 * Math.sin(t * 2 + ph) }),
  throw: (t, W, ph) => { const k = sm(t / 0.5); return { arms: { L: [[-98 * W, -625], [-102 * W, -490]], R: [[lerp(110, 170, k) * W, lerp(-620, -800, k)], [lerp(40, 260, k) * W, lerp(-640, -900, k)]] }, dy: 0 }; },
  tied: (t, W, ph) => { const j = 4 * Math.sin(t * 11 + ph); return { arms: { L: [[-110 * W, -620], [-60 * W + j, -520]], R: [[110 * W, -620], [60 * W - j, -520]] }, dy: 2 * Math.sin(t * 9 + ph) }; },
  shirt: (t, W, ph) => { const k = sm(t / 0.6); return { arms: { L: [[lerp(-98, -170, k) * W, lerp(-625, -820, k)], [lerp(-102, -60, k) * W, lerp(-490, -980, k)]], R: [[lerp(98, 170, k) * W, lerp(-625, -820, k)], [lerp(102, 60, k) * W, lerp(-490, -980, k)]] }, dy: 0 }; },
};
// a puppet at (x, y) with scale s; pose name; o = overrides; walk: {from, to} moves x over the shot
function P_(name, x, y, s, t, pose = "idle", o = {}, flip = 1) {
  const base = CAST[name] ?? {}, W = (o.build ?? base.build ?? 1), ph = (x * 0.013 + name.length) % 6.28;
  const p = POSES[pose](t, W, ph);
  let g = `<g transform="translate(${F(x)},${F(y + (p.dy ?? 0) * s)}) scale(${F(s * flip)},${F(s)})">${character({ ...base, ...o, arms: o.arms ?? p.arms, legs: o.legs ?? p.legs })}`;
  if (p.gun) { const [wx, wy] = p.arms.R[1]; g += `<g transform="translate(${wx + 10},${wy - 26})"><rect x="0" y="0" width="70" height="22" rx="4" fill="#2a2a2e" stroke="#24211f" stroke-width="4"/><rect x="2" y="16" width="22" height="40" rx="4" fill="#3a2e26" stroke="#24211f" stroke-width="4" transform="rotate(12 12 20)"/></g>`; }
  return g + `</g>`;
}
// ---------- camera: zoom z on point (cx, cy) ----------
const cam = (svg, z, cx, cy, rot = 0) => `<g transform="translate(540,960) rotate(${F(rot)}) scale(${z.toFixed(4)}) translate(${F(-cx)},${F(-cy)})">${svg}</g>`;
// ---------- labels and effects ----------
const FONT = "LL";
function tag(text, x, y, t0, t, o = {}) { // pop-in banner (name tags, keywords)
  const u = t - t0; if (u < 0) return ""; const k = back(u / 0.28), sc = (o.size ?? 64) / 64, w = text.length * 34 * sc + 60 * sc, h = 92 * sc;
  const bg = o.bg ?? "#141414", fg = o.fg ?? "#f2c230", bd = o.bd ?? "#f2c230";
  return `<g transform="translate(${x},${y}) rotate(${o.rot ?? -2}) scale(${F(k)})"><rect x="${F(-w / 2)}" y="${F(-h / 2)}" width="${F(w)}" height="${F(h)}" rx="${F(10 * sc)}" fill="${bg}" stroke="${bd}" stroke-width="${F(6 * sc)}"/><text x="0" y="${F(22 * sc)}" text-anchor="middle" font-family="${FONT}" font-size="${F(62 * sc)}" fill="${fg}">${text}</text></g>`;
}
function stamp(text, x, y, t0, t, o = {}) { // slams down from big, red ink with a frame
  const u = t - t0; if (u < 0) return ""; const k = u < 0.18 ? lerp(2.4, 1, eout(u / 0.18)) : 1 + 0.04 * Math.exp(-(u - 0.18) * 12) * Math.sin((u - 0.18) * 40);
  const c = o.col ?? "#c0322b", sz = o.size ?? 110, w = text.length * sz * 0.56 + 70;
  return `<g transform="translate(${x},${y}) rotate(${o.rot ?? -8}) scale(${F(k)})" opacity="${F(cl(u / 0.06))}"><rect x="${F(-w / 2)}" y="${-sz * 0.72}" width="${F(w)}" height="${sz * 1.3}" rx="12" fill="#f3ece0" fill-opacity=".85" stroke="${c}" stroke-width="12"/><text x="0" y="${sz * 0.36}" text-anchor="middle" font-family="${FONT}" font-size="${sz}" fill="${c}" letter-spacing="4">${text}</text></g>`;
}
function arrow(x0, y0, x1, y1, t0, t, col = "#f2c230") { // hand-drawn curved arrow that draws itself
  const u = cl((t - t0) / 0.35); if (u <= 0) return ""; const mx = (x0 + x1) / 2 + (y1 - y0) * 0.3, my = (y0 + y1) / 2 - (x1 - x0) * 0.3, L = 900;
  const a = Math.atan2(y1 - my, x1 - mx);
  return `<path d="M${x0},${y0} Q${F(mx)},${F(my)} ${x1},${y1}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${F(L * (1 - u))}"/>` + (u >= 1 ? `<path d="M${F(x1 - 46 * Math.cos(a - 0.5))},${F(y1 - 46 * Math.sin(a - 0.5))} L${x1},${y1} L${F(x1 - 46 * Math.cos(a + 0.5))},${F(y1 - 46 * Math.sin(a + 0.5))}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` : "");
}
function burst(x, y, r, t0, t, col = "#fff6d0") { // comic starburst for shock beats
  const u = t - t0; if (u < 0 || u > 0.5) return ""; const k = eout(u / 0.12) * (1 - sm((u - 0.3) / 0.2)); let d = "";
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, rr = (i % 2 ? 0.45 : 1) * r * k; d += `${i ? "L" : "M"}${F(x + Math.cos(a) * rr)},${F(y + Math.sin(a) * rr)}`; }
  return `<path d="${d}Z" fill="${col}" stroke="#24211f" stroke-width="6"/>`;
}
function speedLines(t, n = 26, col = "#ffffff", seed = 3) { let s = ""; for (let i = 0; i < n; i++) { const y = (i * 137 + seed * 53) % Ht, x = ((i * 397 - t * 2400) % (Wd + 600) + Wd + 600) % (Wd + 600) - 300, w = 120 + (i * 61) % 260; s += `<rect x="${F(x)}" y="${y}" width="${w}" height="${3 + (i % 3) * 2}" fill="${col}" opacity=".35"/>`; } return s; }
function rays(t, col = "#fff8e0") { let s = ""; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + t * 0.2; s += `<path d="M540,960 L${F(540 + Math.cos(a) * 1500)},${F(960 + Math.sin(a) * 1500)}" stroke="${col}" stroke-width="${2 + (i % 3) * 2}" opacity=".5"/>`; } return s; }
function vignette(a = 0.55) { return `<rect width="${Wd}" height="${Ht}" fill="url(#vgn)" opacity="${a}"/>`; }
function drawCircle(x, y, r, t0, t, d = 0.6, col = "#c0322b") { const u = cl((t - t0) / d); if (u <= 0) return ""; const L = 6.3 * r; return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${F(L)}" stroke-dashoffset="${F(L * (1 - u))}" transform="rotate(-90 ${x} ${y})"/>`; }
function qmarks(x, y, t0, t) { const u = t - t0; if (u < 0) return ""; let s = ""; [[-90, 0, -12], [0, -50, 6], [90, 0, 14]].forEach(([dx, dy, r], i) => { const k = back((u - i * 0.12) / 0.3); if (k > 0) s += `<text x="${x + dx}" y="${y + dy}" transform="rotate(${r} ${x + dx} ${y + dy}) scale(1)" font-family="${FONT}" font-size="${F(130 * k)}" fill="#f2c230" stroke="#24211f" stroke-width="6" text-anchor="middle">?</text>`; }); return s; }
const DEFS0 = `<defs><radialGradient id="vgn" cx=".5" cy=".45" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient>
<filter id="glitch" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/><feOffset in="r" dx="-14" result="r2"/><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb"/><feOffset in="gb" dx="14" result="gb2"/><feBlend in="r2" in2="gb2" mode="screen"/></filter>
<pattern id="grain" width="200" height="200" patternUnits="userSpaceOnUse"><rect width="200" height="200" fill="none"/>${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 73) % 200}" cy="${(i * 131) % 200}" r="1.2" fill="#000" opacity=".12"/>`).join("")}</pattern></defs>`;
// ---------- frame composition with transitions ----------
// SHOTS: [{t0, t1, draw(lt, u) -> svg (world, 1080x1920), tr: 'cut'|'push'|'pushup'|'tear'|'flash'|'zoom'|'fade'|'iris', glitch:[[a,b]]}]
function shotAt(i, t) { const S = SHOTS[i], lt = t - S.t0, u = cl(lt / (S.t1 - S.t0)); let g = S.draw(lt, u); for (const [a, b] of S.glitch ?? []) if (lt >= a && lt < b) g = `<g filter="url(#glitch)" transform="translate(${(Math.round(lt * 30) % 2 ? 16 : -16)},0)">${g}</g>`; return g; }
function frameSVG(t) {
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1); if (i < 0) i = SHOTS.length - 1;
  const S = SHOTS[i], lt = t - S.t0, TR = 0.3, k = lt / TR; let body = shotAt(i, t);
  if (i > 0 && k < 1 && S.tr && S.tr !== "cut") { const prev = shotAt(i - 1, Math.min(t, SHOTS[i - 1].t1 - 1e-3)), e = sm(k);
    if (S.tr === "push") body = `<g transform="translate(${F(-Wd * e)},0)">${prev}</g><g transform="translate(${F(Wd * (1 - e))},0)">${body}</g>`;
    else if (S.tr === "pushup") body = `<g transform="translate(0,${F(-Ht * e)})">${prev}</g><g transform="translate(0,${F(Ht * (1 - e))})">${body}</g>`;
    else if (S.tr === "fade") body = `${prev}<g opacity="${F(e)}">${body}</g>`;
    else if (S.tr === "zoom") body = `<g opacity="${F(1 - e)}" transform="translate(540,960) scale(${F(1 + 2 * e)}) translate(-540,-960)">${prev}</g><g opacity="${F(e)}" transform="translate(540,960) scale(${F(0.6 + 0.4 * e)}) translate(-540,-960)">${body}</g>`;
    else if (S.tr === "flash") body = `${k < 0.4 ? prev : body}<rect width="${Wd}" height="${Ht}" fill="#fffbe8" opacity="${F(1 - Math.abs(k - 0.4) / 0.6)}"/>${k > 0.2 && k < 0.7 ? rays(t, "#e8dcb8") : ""}`;
    else if (S.tr === "tear") { let d = `M${F(Wd * (1.15 - 1.4 * e))},-20`; for (let j = 0; j <= 24; j++) d += ` L${F(Wd * (1.15 - 1.4 * e) + ((j * 53) % 7 - 3) * 14 - j * 18)},${F(j * 82)}`; d += ` L-200,1980 L-200,-20 Z`;
      body = `${body}<clipPath id="tc${i}"><path d="${d}"/></clipPath><g clip-path="url(#tc${i})">${prev}</g><path d="${d.split(" L-200")[0]}" fill="none" stroke="#f4efe2" stroke-width="16"/>`; }
    else if (S.tr === "iris") { const r = e < 0.5 ? 1400 * (1 - e * 2) : 1400 * (e * 2 - 1); body = `<clipPath id="ic${i}"><circle cx="540" cy="900" r="${F(Math.max(1, r))}"/></clipPath><rect width="${Wd}" height="${Ht}" fill="#0c0c0e"/><g clip-path="url(#ic${i})">${e < 0.5 ? prev : body}</g>`; } }
  if (S.flashAt) for (const f of S.flashAt) { const d = lt - f; if (d >= 0 && d < 0.25) body += `<rect width="${Wd}" height="${Ht}" fill="#fff" opacity="${F(0.8 * (1 - d / 0.25))}"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}">${DEFS0}<rect width="${Wd}" height="${Ht}" fill="#111"/>${body}${vignette(0.5)}<rect width="${Wd}" height="${Ht}" fill="url(#grain)" opacity=".6"/></svg>`;
}
