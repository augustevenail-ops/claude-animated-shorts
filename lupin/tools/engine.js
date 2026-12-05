// 2D puppet-show engine: poses, camera, labels, effects and transitions, all as SVG strings. Frame size 1080x1920.
const Wd = 1080, Ht = 1920;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const eout = (x) => 1 - Math.pow(1 - cl(x), 3);
const back = (x) => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const F = (n) => (+n).toFixed(1);
// ---------- poses: arms/legs for a body whose shoulder pivot is at x = +-s (y -746); local time t ----------
// each returns {arms:{L:[elbow,wrist],R:[elbow,wrist]}, legs?, dy?, gun?}; L side is negative x
const sym = (e, w) => ({ L: [[-e[0], e[1]], [-w[0], w[1]]], R: [e, w] });
const POSES = {
  idle: (t, s, ph) => { const a = 3 * Math.sin(t * 1.6 + ph); return { arms: sym([s + 6 + a, -625], [s + 8 + a, -490]), dy: 3 * Math.sin(t * 2 + ph) }; },
  walk: (t, s, ph, W) => { const p = t * 7 + ph, n = Math.sin(p), c = Math.cos(p);
    return { arms: { L: [[-s - 6 - 14 * n, -625], [-s - 8 - 34 * n, -495]], R: [[s + 6 + 14 * n, -625], [s + 8 + 34 * n, -495]] },
      legs: { L: [[-36 * W + 18 * n, -272 + 8 * Math.max(0, n)], [-38 * W + 34 * n, -40 + 22 * Math.max(0, n)]], R: [[36 * W - 18 * n, -272 + 8 * Math.max(0, -n)], [38 * W - 34 * n, -40 + 22 * Math.max(0, -n)]] }, dy: -10 * Math.abs(c) }; },
  point: (t, s, ph) => { const j = 5 * Math.sin(t * 5 + ph); return { arms: { L: [[-s - 6, -625], [-s - 8, -490]], R: [[s + 112, -770], [s + 236 + j, -800 + j]] }, dy: 2 * Math.sin(t * 2 + ph) }; },
  talk: (t, s, ph) => { const j = Math.sin(t * 4 + ph); return { arms: { L: [[-s - 6, -625], [-s - 8, -490]], R: [[s + 34, -628], [s + 110 + 14 * j, -700 - 20 * j]] }, dy: 2 * Math.sin(t * 2 + ph) }; },
  head: (t, s, ph) => { const j = 5 * Math.sin(t * 9 + ph); return { arms: sym([s + 70, -870], [74 + j, -975]), dy: 2 * Math.sin(t * 6 + ph) }; },
  up: (t, s, ph) => { const j = 4 * Math.sin(t * 7 + ph); return { arms: sym([s + 46, -862], [s + 64 + j, -990]), dy: 0 }; },
  gun: (t, s, ph) => ({ arms: { L: [[-s - 6, -625], [-s - 8, -490]], R: [[s + 100, -730], [s + 222, -748]] }, dy: Math.sin(t * 2 + ph), gun: 1 }),
  shrug: (t, s, ph) => { const k = 0.5 + 0.5 * Math.sin(t * 3 + ph); return { arms: sym([s + 46, -640], [s + 128, -690 - 24 * k]), dy: -4 * k }; },
  hold: (t, s, ph) => ({ arms: sym([s + 20, -636], [44, -650]), dy: 2 * Math.sin(t * 2 + ph) }),
  throw: (t, s, ph) => { const k = sm(t / 0.45); return { arms: { L: [[-s - 6, -625], [-s - 8, -490]], R: [[lerp(s + 20, s + 80, k), lerp(-636, -830, k)], [lerp(44, s + 190, k), lerp(-650, -930, k)]] }, dy: 0 }; },
  tied: (t, s, ph) => { const j = 4 * Math.sin(t * 11 + ph); return { arms: sym([s + 18, -630], [s - 30 + j, -540]), dy: 2 * Math.sin(t * 9 + ph) }; },
  reveal: (t, s, ph) => { const k = sm(t / 0.5); return { arms: sym([lerp(s + 6, s + 96, k), lerp(-625, -720, k)], [lerp(s + 8, s + 190, k), lerp(-490, -660, k)]), dy: 0 }; },
  fist: (t, s, ph) => ({ arms: { L: [[-s - 6, -625], [-s - 8, -490]], R: [[s + 40, -640], [s + 30, -770]] }, dy: Math.sin(t * 2 + ph) }),
};
// a puppet: name from CAST, feet at (x, y), scale sc; o overrides options; blinks on its own
function P_(name, x, y, sc, t, pose = "idle", o = {}, flip = 1) {
  const base = { ...(CAST[name] ?? {}), ...o }, W = base.build ?? 1, M = base.muscle ?? 0, s = (base.female ? 68 : 76) * W + 16 * M - 6, ph = (x * 0.013 + name.length) % 6.28;
  const p = POSES[pose](t, s, ph, W), blink = ((t + ph) % 3.7) < 0.12 && !base.eyes;
  const body = character({ ...base, arms: o.arms ?? p.arms, legs: o.legs ?? p.legs, eyes: blink ? "closed" : base.eyes }), bk = typeof SHOTLT === "number" ? back(cl((SHOTLT - ((x + 300) % 600) / 2400) / 0.32)) : 1, sqx = 1 + 0.07 * (1 - bk), sqy = 0.86 + 0.14 * bk, tr = `translate(${F(x)},${F(y + (p.dy ?? 0) * sc)}) scale(${F(sc * flip * sqx)},${F(sc * sqy)})`;
  let g = (o.noShadow ? "" : `<g transform="translate(${F(26 * sc)},${F(-10 * sc)})" opacity=".32" filter="url(#cshadow)"><g transform="${tr}">${body}</g></g>`) + `<g transform="${tr}">${body}`;
  if (p.gun) { const [wx, wy] = p.arms.R[1]; g += `<g transform="translate(${wx - 6},${wy - 30})"><rect x="0" y="0" width="84" height="26" rx="4" fill="#2a2a2e" stroke="#24211f" stroke-width="5"/><rect x="4" y="18" width="24" height="44" rx="4" fill="#3a2e26" stroke="#24211f" stroke-width="5" transform="rotate(14 16 22)"/></g>`; }
  return g + `</g>`;
}
// ---------- camera: zoom z on point (cx, cy) ----------
let SHOTLT = null; let CAMK = { z: 1, r: 0, p: 1, py: 760 };
const cam = (svg, z, cx, cy, rot = 0) => { const l = typeof LIGHT === "string" ? LIGHT : ""; if (l) LIGHT = ""; const K = CAMK;
  const g = `<g transform="translate(540,960) rotate(${F(rot + K.r)}) scale(${(z * K.z).toFixed(4)}) translate(${F(-cx)},${F(-cy)})">${svg}${l}</g>`;
  return K.p === 1 ? g : `<g transform="translate(540,${K.py}) scale(${K.p.toFixed(4)}) translate(-540,${-K.py})">${g}</g>`; };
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
  return `<g transform="translate(${x},${y}) rotate(${o.rot ?? -8}) scale(${F(k)})" opacity="${F(cl(u / 0.06))}"><rect x="${F(-w / 2)}" y="${-sz * 0.72}" width="${F(w)}" height="${sz * 1.3}" rx="12" fill="${o.bg ?? "#f3ece0"}" fill-opacity="${o.bg ? 1 : 0.85}" stroke="${c}" stroke-width="12"/><text x="0" y="${sz * 0.36}" text-anchor="middle" font-family="${FONT}" font-size="${sz}" fill="${c}" letter-spacing="4">${text}</text></g>`;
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
function shotAt(i, t) { const S = SHOTS[i], lt = t - S.t0, u = cl(lt / (S.t1 - S.t0)); if (S.dof === undefined) S.dof = /2560|3650/.test(S.draw.toString()); LIGHT = ""; DOF = S.dof; SHOTLT = lt; CAMK = { z: 1 + 0.075 * (1 - eout(lt / 0.4)), r: (S.rd ?? 0) * (u - 0.5) * 2, p: S.pt2 !== undefined && lt >= S.pt2 ? S.pk2 : S.pt !== undefined && lt >= S.pt ? (S.pk ?? 1.3) : 1, py: S.py ?? 760 }; let g = S.draw(lt, u); CAMK = { z: 1, r: 0, p: 1, py: 760 }; SHOTLT = null; DOF = false; for (const [a, b] of S.glitch ?? []) if (lt >= a && lt < b) g = `<g filter="url(#glitch)" transform="translate(${(Math.round(lt * 30) % 2 ? 16 : -16)},0)">${g}</g>`; return g; }
const AMBD = `<defs><radialGradient id="leak" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".9"/><stop offset=".5" stop-color="#ff8a5a" stop-opacity=".3"/><stop offset="1" stop-color="#ff8a5a" stop-opacity="0"/></radialGradient></defs>`;
function AMB(t) { let s = AMBD + `<ellipse cx="${F(540 + 620 * Math.sin(t * 0.23))}" cy="${F(300 + 200 * Math.sin(t * 0.17 + 1))}" rx="760" ry="560" fill="url(#leak)" opacity=".16" style="mix-blend-mode:screen"/>`;
  for (let i = 0; i < 22; i++) { const sp = 30 + (i * 37) % 50, x = ((i * 211) % 1080) + 30 * Math.sin(t * 0.8 + i), y = 1920 - (((t * sp) + i * 397) % 2100), r = 2.5 + (i % 4) * 1.6, a = 0.18 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.3));
    s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="#fff6dc" opacity="${F(a)}"/>`; }
  return s; }
function frameSVG(t) {
  UID = 0;
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1); if (i < 0) i = SHOTS.length - 1;
  const S = SHOTS[i], lt = t - S.t0, TR = 0.3, k = lt / TR; let body = shotAt(i, t);
  if (i > 0 && k < 1 && S.tr && S.tr !== "cut") { const prev = shotAt(i - 1, Math.min(t, SHOTS[i - 1].t1 - 1e-3)), e = sm(k);
    if (S.tr === "push") body = `<g transform="translate(${F(-Wd * e)},0)">${prev}</g><g transform="translate(${F(Wd * (1 - e))},0)">${body}</g>`;
    else if (S.tr === "pushup") body = `<g transform="translate(0,${F(-Ht * e)})">${prev}</g><g transform="translate(0,${F(Ht * (1 - e))})">${body}</g>`;
    else if (S.tr === "whip") { const b = F(60 * Math.sin(Math.PI * e)); body = `<filter id="wb${i}" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation="${b} 0"/></filter><g filter="url(#wb${i})"><g transform="translate(${F(-Wd * 1.1 * e)},0)">${prev}</g><g transform="translate(${F(Wd * 1.1 * (1 - e))},0)">${body}</g></g>`; }
    else if (S.tr === "spin") body = `<g opacity="${F(1 - e)}" transform="translate(540,960) rotate(${F(25 * e)}) scale(${F(1 + 1.2 * e)}) translate(-540,-960)">${prev}</g><g opacity="${F(Math.min(1, e * 1.6))}" transform="translate(540,960) rotate(${F(-20 * (1 - e))}) scale(${F(0.55 + 0.45 * e)}) translate(-540,-960)">${body}</g><rect width="${Wd}" height="${Ht}" fill="#fff" opacity="${F(0.35 * Math.sin(Math.PI * e))}"/>`;
    else if (S.tr === "fade") body = `${prev}<g opacity="${F(e)}">${body}</g>`;
    else if (S.tr === "zoom") body = `<g opacity="${F(1 - e)}" transform="translate(540,960) scale(${F(1 + 2 * e)}) translate(-540,-960)">${prev}</g><g opacity="${F(e)}" transform="translate(540,960) scale(${F(0.6 + 0.4 * e)}) translate(-540,-960)">${body}</g>`;
    else if (S.tr === "flash") body = `${k < 0.4 ? prev : body}<rect width="${Wd}" height="${Ht}" fill="#fffbe8" opacity="${F(1 - Math.abs(k - 0.4) / 0.6)}"/>${k > 0.2 && k < 0.7 ? rays(t, "#e8dcb8") : ""}`;
    else if (S.tr === "tear") { let d = `M${F(Wd * (1.15 - 1.4 * e))},-20`; for (let j = 0; j <= 24; j++) d += ` L${F(Wd * (1.15 - 1.4 * e) + ((j * 53) % 7 - 3) * 14 - j * 18)},${F(j * 82)}`; d += ` L-200,1980 L-200,-20 Z`;
      body = `${body}<clipPath id="tc${i}"><path d="${d}"/></clipPath><g clip-path="url(#tc${i})">${prev}</g><path d="${d.split(" L-200")[0]}" fill="none" stroke="#f4efe2" stroke-width="16"/>`; }
    else if (S.tr === "iris") { const r = e < 0.5 ? 1400 * (1 - e * 2) : 1400 * (e * 2 - 1); body = `<clipPath id="ic${i}"><circle cx="540" cy="900" r="${F(Math.max(1, r))}"/></clipPath><rect width="${Wd}" height="${Ht}" fill="#0c0c0e"/><g clip-path="url(#ic${i})">${e < 0.5 ? prev : body}</g>`; } }
  if (S.flashAt) for (const f of S.flashAt) { const d = lt - f; if (d >= 0 && d < 0.25) body += `<rect width="${Wd}" height="${Ht}" fill="#fff" opacity="${F(0.8 * (1 - d / 0.25))}"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}" viewBox="0 0 ${Wd} ${Ht}">${DEFS0}${BGDEFS}${BGDEFS2}${typeof DEFS3 === "string" ? DEFS3 : ""}<rect width="${Wd}" height="${Ht}" fill="#111"/>${body}${AMB(t)}${vignette(0.42)}<rect width="${Wd}" height="${Ht}" fill="url(#grain)" opacity=".5"/>${SUBS(t)}</svg>`;
}
