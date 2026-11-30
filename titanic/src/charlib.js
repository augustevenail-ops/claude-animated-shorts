// 2D painting helpers (Canvas2D only, no 3D engine).
const W = 1080, H = 1920;
const INK = "#160e1f";
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function mk(w = W, h = H) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function path(g, pts, close = true) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); }
function fillPoly(g, pts, fill, lw = 0, ink = INK) {
  path(g, pts); if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
}
function line(g, pts, lw, col = INK, cap = "round") { path(g, pts, false); g.lineWidth = lw; g.strokeStyle = col; g.lineCap = cap; g.lineJoin = "round"; g.stroke(); }
function lin(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, c]) => gr.addColorStop(t, c)); return gr; }
function rad(g, x, y, r0, r1, stops, x1 = x, y1 = y) { const gr = g.createRadialGradient(x, y, r0, x1, y1, r1); stops.forEach(([t, c]) => gr.addColorStop(t, c)); return gr; }
/** additive soft glow */
function glow(g, x, y, r, col, a = 1) {
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a;
  g.fillStyle = rad(g, x, y, 0, r, [[0, col], [0.25, col.replace(/[\d.]+\)$/, (m) => (parseFloat(m) * 0.45).toFixed(3) + ")")], [1, "rgba(0,0,0,0)"]]);
  g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
/** draw canvas src onto g with blur */
function blurDraw(g, src, px, op = "source-over", alpha = 1) {
  g.save(); g.filter = `blur(${px}px)`; g.globalCompositeOperation = op; g.globalAlpha = alpha; g.drawImage(src, 0, 0); g.restore();
}
/** bloom: blurred copies of the bright layer added on top */
function bloom(g, src, strength = 1) {
  blurDraw(g, src, 6, "lighter", 0.9 * strength);
  blurDraw(g, src, 22, "lighter", 0.7 * strength);
  blurDraw(g, src, 60, "lighter", 0.5 * strength);
}
/** painted grain: soft value noise overlay (keeps the "painted texture" feel) */
function grain(g, amt = 0.06, scale = 3, seed = 9) {
  const n = mk(Math.ceil(W / scale), Math.ceil(H / scale)), ng = n.getContext("2d"), id = ng.createImageData(n.width, n.height), r = rng(seed);
  for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  ng.putImageData(id, 0, 0);
  g.save(); g.globalAlpha = amt; g.globalCompositeOperation = "overlay"; g.imageSmoothingEnabled = true; g.filter = "blur(0.6px)"; g.drawImage(n, 0, 0, W, H); g.restore();
}
/** brushy texture inside current clip: many short translucent strokes */
function brushStrokes(g, x0, y0, x1, y1, n, cols, len, w, angle = 0, seed = 1, alpha = 0.15) {
  const r = rng(seed); g.save(); g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), a = angle + (r() - 0.5) * 0.5, l = len * (0.5 + r());
    g.strokeStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = alpha * (0.5 + r()); g.lineWidth = w * (0.5 + r());
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.restore();
}
function vignette(g, k = 0.45, col = "rgba(5,6,30,") {
  g.save(); g.fillStyle = rad(g, W / 2, H * 0.48, H * 0.25, H * 0.78, [[0, col + "0)"], [1, col + k + ")"]]); g.fillRect(0, 0, W, H); g.restore();
}
// ---- vector math / pinhole camera (used to lay out drawn shapes in perspective) ----
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } };
function camera(pos, target, fovV, roll = 0) {
  const fw = v3.norm(v3.sub(target, pos)); let rt = v3.norm(v3.cross(fw, [0, 1, 0])); let up = v3.cross(rt, fw);
  const c = Math.cos(roll), s = Math.sin(roll); const rt2 = rt.map((v, i) => v * c + up[i] * s), up2 = up.map((v, i) => up[i] * c - rt[i] * s);
  const f = H / 2 / Math.tan((fovV * Math.PI) / 360);
  const P = (p) => { const d = v3.sub(p, pos); const z = v3.dot(d, fw); return [W / 2 + (f * v3.dot(d, rt2)) / z, H / 2 - (f * v3.dot(d, up2)) / z, z]; };
  P.pos = pos; P.f = f; return P;
}
/** clip a 3D polygon to world y >= y0 (keeps what is above the water) */
function clipAbove(poly, y0 = 0) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], ia = a[1] >= y0, ib = b[1] >= y0;
    if (ia) out.push(a);
    if (ia !== ib) { const t = (y0 - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y0, a[2] + (b[2] - a[2]) * t]); }
  }
  return out;
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
function mixHex(a, b, t) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = (s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); return "#" + [c(16), c(8), c(0)].map((v) => v.toString(16).padStart(2, "0")).join(""); }
// Cartoon characters in the reference style: big round white head, thick plum-brown outline, dot eyes,
// bean-shaped coloured body, thin stick limbs with ball hands. Anchor = head centre, R = head radius (px).
const CINK = "#3a211c";
const SKIN = "#f4dcc8";
function bean(cx, top, bot, wTop, wBot) {
  // closed bean outline as points
  const pts = [], n = 40;
  for (let i = 0; i <= n; i++) { // right side top -> bottom
    const t = i / n, y = top + (bot - top) * t, w = wTop + (wBot - wTop) * Math.sin((t * Math.PI) / 2) ** 1.4;
    const round = t > 0.82 ? Math.sqrt(Math.max(0, 1 - ((t - 0.82) / 0.18) ** 2)) : 1, rt = t < 0.12 ? Math.sqrt(1 - ((0.12 - t) / 0.12) ** 2) : 1;
    pts.push([cx + w * round * rt, y]);
  }
  for (let i = n; i >= 0; i--) { const p = pts[i]; pts.push([2 * cx - p[0], p[1]]); }
  return pts;
}
/**
 * o: { x, y, R, body, legs: true|false, pose: {armL:[dx,dy], armR:[dx,dy]} (hand positions in R units from head centre),
 *      eyes: 'dot'|'wide'|'lid'|'shut', brows: [inner, outer] (R units, + = down), mouth: 'line'|'o'|'frown'|'smile'|'open'|'grit',
 *      look: [lx, ly] (feature offset in R units), hat, hair, lifejacket, key: {ang, col}, rim: {ang, col}, shade: colour, tilt }
 */
function drawChar(g, o) {
  const R = o.R, x = o.x, y = o.y, lw = Math.max(2.5, 0.065 * R), look = o.look || [0, 0];
  const keyAng = o.keyAng ?? -2.3; // direction the light comes FROM (canvas radians)
  const shadeCol = o.shade || "#d9b8a4";
  g.save();
  g.translate(x, y); if (o.tilt) g.rotate(o.tilt); g.translate(-x, -y);
  const top = y + 0.78 * R, bot = y + 2.95 * R * (o.short ?? 1);
  // ---- legs ----
  if (o.legs !== false) {
    const lb = bot + 2.3 * R, sp = o.stance ?? 0.3;
    for (const s of [-1, 1]) {
      const hx = x + s * 0.28 * R, fx = x + s * sp * R * 1.25;
      line(g, [[hx, bot - 0.15 * R], [fx, lb]], 0.065 * R, '#1a1612');
      line(g, [[fx, lb], [fx + s * 0.18 * R, lb + 0.02 * R]], 0.11 * R, o.boots || CINK);
    }
  }
  // ---- arms (behind body first) ----
  const shoulder = (s) => [x + s * 0.48 * R, top + 0.45 * R];
  const hand = (s) => { const h = (o.pose && (s < 0 ? o.pose.armL : o.pose.armR)) || [s * 0.95, 2.35]; return [x + h[0] * R, y + h[1] * R]; };
  const arm = (s) => {
    const a = shoulder(s), b = hand(s), m = [(a[0] + b[0]) / 2 + s * 0.12 * R, (a[1] + b[1]) / 2 + 0.05 * R];
    line(g, [a, m, b], 0.065 * R, CINK); g.fillStyle = CINK; ell(g, b[0], b[1], 0.11 * R, 0.11 * R); g.fill();
  };
  if (o.armsBehind) { arm(-1); arm(1); }
  // ---- body ----
  const bp = bean(x, top, bot, 0.52 * R * (o.wide ?? 1), 0.74 * R * (o.wide ?? 1));
  path(g, bp); g.save(); g.clip();
  g.fillStyle = o.body; g.fillRect(x - 2 * R, top - R, 4 * R, 4 * R);
  // painted form shade on the side away from the key, soft highlight toward it
  const kx = Math.cos(keyAng), ky = Math.sin(keyAng);
  g.fillStyle = rad(g, x + kx * 0.5 * R, (top + bot) / 2 + ky * 0.4 * R, 0.2 * R, 1.5 * R, [[0, "rgba(255,255,255,0.18)"], [0.55, "rgba(255,255,255,0)"], [1, "rgba(20,10,60,0.45)"]]);
  g.fillRect(x - 2 * R, top - R, 4 * R, 4 * R);
  if (o.dress) { g.fillStyle = o.dress; g.fillRect(x - 2 * R, top + 0.95 * (bot - top), 4 * R, R); }
  if (o.coatLine) line(g, [[x, top + 0.2 * R], [x, bot]], 0.04 * R, "rgba(20,10,30,0.5)");
  if (o.buttons) for (let i = 0; i < 3; i++) { g.fillStyle = o.buttons; ell(g, x + 0.12 * R, top + (0.45 + i * 0.4) * R, 0.06 * R, 0.06 * R); g.fill(); }
  if (o.tie) { fillPoly(g, [[x - 0.08 * R, top + 0.05 * R], [x + 0.08 * R, top + 0.05 * R], [x + 0.06 * R, top + 0.8 * R], [x, top + 0.92 * R], [x - 0.06 * R, top + 0.8 * R]], o.tie, 0.03 * R, CINK); }
  if (o.collar) { fillPoly(g, [[x - 0.3 * R, top - 0.02 * R], [x, top + 0.28 * R], [x + 0.3 * R, top - 0.02 * R]], o.collar, 0.035 * R, CINK); }
  if (o.lifejacket) { // white cork life belt blocks
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const bx = x + s * 0.32 * R, by = top + (0.3 + i * 0.55) * R;
      fillPoly(g, [[bx - 0.22 * R, by], [bx + 0.22 * R, by], [bx + 0.22 * R, by + 0.48 * R], [bx - 0.22 * R, by + 0.48 * R]], "#eef0f4", 0.035 * R, CINK);
    }
    line(g, [[x - 0.55 * R, top + 0.9 * R], [x + 0.55 * R, top + 0.9 * R]], 0.05 * R, "#c9b48a");
  }
  if (o.rim) { // rim light on the body edge facing the light source
    g.globalCompositeOperation = "lighter";
    const rx = Math.cos(o.rim.ang), ry = Math.sin(o.rim.ang);
    g.lineWidth = 0.22 * R; g.strokeStyle = o.rim.col; g.filter = `blur(${0.06 * R}px)`;
    g.translate(-rx * 0.1 * R, -ry * 0.1 * R); path(g, bp); g.stroke();
    g.filter = "none"; g.globalCompositeOperation = "source-over";
  }
  g.restore();
  path(g, bp); g.lineWidth = lw; g.strokeStyle = CINK; g.lineJoin = "round"; g.stroke();
  if (!o.armsBehind) { arm(-1); arm(1); }
  // ---- head ----
  if (o.hairBack) { g.fillStyle = o.hairBack; ell(g, x - look[0] * 0.2 * R, y + 0.15 * R, 1.08 * R, 1.05 * R); g.fill(); g.lineWidth = lw; g.strokeStyle = CINK; g.stroke(); }
  ell(g, x, y, R, 0.97 * R); g.save(); g.clip();
  g.fillStyle = SKIN; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  g.fillStyle = rad(g, x + kx * 0.55 * R, y + ky * 0.55 * R, 0.4 * R, 2.0 * R, [[0, "rgba(255,255,255,0)"], [0.45, "rgba(255,255,255,0)"], [1, shadeCol]]);
  g.fillRect(x - R, y - R, 2 * R, 2 * R);
  if (o.faceTint) { g.globalCompositeOperation = "multiply"; g.fillStyle = o.faceTint; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.globalCompositeOperation = "source-over"; }
  if (o.rim) {
    g.globalCompositeOperation = "lighter"; const rx = Math.cos(o.rim.ang), ry = Math.sin(o.rim.ang);
    g.fillStyle = rad(g, x + rx * 1.15 * R, y + ry * 1.15 * R, 0.55 * R, 1.0 * R, [[0, o.rim.col], [1, "rgba(0,0,0,0)"]]);
    g.fillRect(x - R, y - R, 2 * R, 2 * R); g.globalCompositeOperation = "source-over";
  }
  g.restore();
  ell(g, x, y, R, 0.97 * R); g.lineWidth = lw * 1.05; g.strokeStyle = CINK; g.stroke();
  // ---- face ----
  const fx = x + look[0] * R, fy = y + look[1] * R, ex = 0.3 * R;
  const eye = (s) => {
    const cx = fx + s * ex, cy = fy - 0.02 * R;
    if (o.eyes === "wide") {
      g.fillStyle = "#fff"; ell(g, cx, cy, 0.17 * R, 0.19 * R); g.fill(); g.lineWidth = 0.045 * R; g.strokeStyle = CINK; g.stroke();
      g.fillStyle = CINK; ell(g, cx + (o.pupil?.[0] ?? 0) * R, cy + (o.pupil?.[1] ?? 0) * R, 0.07 * R, 0.075 * R); g.fill();
    } else if (o.eyes === "lid") {
      g.fillStyle = CINK; ell(g, cx, cy + 0.02 * R, 0.075 * R, 0.085 * R); g.fill();
      line(g, [[cx - 0.12 * R, cy - 0.04 * R], [cx + 0.12 * R, cy - 0.04 * R]], 0.05 * R, CINK);
    } else if (o.eyes === "shut") {
      line(g, [[cx - 0.1 * R, cy], [cx + 0.1 * R, cy + 0.01 * R]], 0.045 * R, CINK);
    } else { g.fillStyle = CINK; ell(g, cx, cy, 0.075 * R, 0.1 * R); g.fill(); }
  };
  eye(-1); eye(1);
  if (o.brows) for (const s of [-1, 1]) {
    const cx = fx + s * ex, cy = fy - 0.27 * R;
    line(g, [[cx - s * 0.1 * R, cy + o.brows[0] * R], [cx + s * 0.12 * R, cy + o.brows[1] * R]], 0.05 * R, CINK);
  }
  if (o.mustache) { const my = fy + 0.3 * R; g.fillStyle = o.mustache; path(g, [[fx - 0.24 * R, my + 0.06 * R], [fx - 0.12 * R, my - 0.05 * R], [fx, my], [fx + 0.12 * R, my - 0.05 * R], [fx + 0.24 * R, my + 0.06 * R], [fx, my + 0.05 * R]]); g.fill(); }
  const my = fy + 0.42 * R;
  const m = o.mouth || "line";
  if (m === "line") line(g, [[fx - 0.08 * R, my], [fx + 0.08 * R, my]], 0.04 * R, CINK);
  else if (m === "frown") line(g, [[fx - 0.11 * R, my + 0.04 * R], [fx, my - 0.02 * R], [fx + 0.11 * R, my + 0.04 * R]], 0.04 * R, CINK);
  else if (m === "smile") line(g, [[fx - 0.12 * R, my - 0.03 * R], [fx, my + 0.04 * R], [fx + 0.12 * R, my - 0.03 * R]], 0.04 * R, CINK);
  else if (m === "o") { g.fillStyle = "#3a1622"; ell(g, fx, my, 0.06 * R, 0.08 * R); g.fill(); }
  else if (m === "open") { fillPoly(g, [[fx - 0.13 * R, my - 0.05 * R], [fx + 0.13 * R, my - 0.05 * R], [fx + 0.08 * R, my + 0.12 * R], [fx - 0.08 * R, my + 0.12 * R]], "#4a1a28", 0.035 * R, CINK); }
  else if (m === "grit") { fillPoly(g, [[fx - 0.15 * R, my - 0.06 * R], [fx + 0.15 * R, my - 0.06 * R], [fx + 0.15 * R, my + 0.07 * R], [fx - 0.15 * R, my + 0.07 * R]], "#fff", 0.035 * R, CINK);
    line(g, [[fx - 0.15 * R, my], [fx + 0.15 * R, my]], 0.025 * R, CINK); for (const k of [-0.05, 0.05]) line(g, [[fx + k * R, my - 0.06 * R], [fx + k * R, my + 0.07 * R]], 0.025 * R, CINK); }
  if (o.sweat) { const sx = x + 0.75 * R, sy = y - 0.35 * R; fillPoly(g, [[sx, sy - 0.18 * R], [sx + 0.1 * R, sy + 0.02 * R], [sx, sy + 0.1 * R], [sx - 0.1 * R, sy + 0.02 * R]], "#8fd3ff", 0.03 * R, CINK); }
  // ---- hats / hair ----
  const hatInk = 0.06 * R;
  if (o.hair) { // cap of hair over the crown
    path(g, []); g.beginPath(); g.ellipse(x, y, R * 1.02, 0.99 * R, 0, Math.PI * 1.02, Math.PI * 1.98); g.closePath();
    g.fillStyle = o.hair; g.fill(); g.lineWidth = hatInk; g.strokeStyle = CINK; g.stroke();
    if (o.bun) { g.fillStyle = o.hair; ell(g, x + 0.1 * R, y - 1.02 * R, 0.3 * R, 0.24 * R); g.fill(); g.stroke(); }
    if (o.bow) { fillPoly(g, [[x + 0.6 * R, y - 0.75 * R], [x + 0.95 * R, y - 0.95 * R], [x + 0.95 * R, y - 0.5 * R]], o.bow, hatInk * 0.7, CINK);
      fillPoly(g, [[x + 0.6 * R, y - 0.75 * R], [x + 0.3 * R, y - 1.0 * R], [x + 0.35 * R, y - 0.55 * R]], o.bow, hatInk * 0.7, CINK); }
  }
  if (o.hat === "bowler") {
    const by = y - 0.62 * R; g.beginPath(); g.ellipse(x, by, 0.62 * R, 0.62 * R, 0, Math.PI, 0); g.closePath();
    g.fillStyle = lin(g, x - 0.6 * R, by - 0.6 * R, x + 0.6 * R, by, [[0, o.hatCol || "#3a2a2e"], [1, "#150d14"]]); g.fill(); g.lineWidth = hatInk; g.strokeStyle = CINK; g.stroke();
    fillPoly(g, [[x - 0.62 * R, by - 0.12 * R], [x + 0.62 * R, by - 0.12 * R], [x + 0.62 * R, by], [x - 0.62 * R, by]], "#6a3a2a", 0, CINK);
    g.fillStyle = o.hatCol || "#2a1e22"; ell(g, x, by + 0.02 * R, 0.95 * R, 0.13 * R); g.fill(); g.lineWidth = hatInk; g.stroke();
  } else if (o.hat === "wide") {
    const by = y - 0.55 * R; g.fillStyle = o.hatCol || "#efe2c6"; ell(g, x, by, 1.45 * R, 0.24 * R, -0.05); g.fill(); g.lineWidth = hatInk; g.strokeStyle = CINK; g.stroke();
    g.beginPath(); g.ellipse(x, by - 0.05 * R, 0.68 * R, 0.5 * R, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    fillPoly(g, [[x - 0.67 * R, by - 0.2 * R], [x + 0.67 * R, by - 0.2 * R], [x + 0.67 * R, by - 0.05 * R], [x - 0.67 * R, by - 0.05 * R]], o.ribbon || "#7a2f5a", 0, CINK);
    for (const [dx, c] of [[0.45, o.flower || "#ff8fb0"], [0.75, "#ffd27a"]]) { g.fillStyle = c; ell(g, x + dx * R, by - 0.28 * R, 0.17 * R, 0.15 * R); g.fill(); g.lineWidth = hatInk * 0.7; g.stroke(); }
  } else if (o.hat === "officer") {
    const by = y - 0.6 * R;
    fillPoly(g, [[x - 0.7 * R, by + 0.05 * R], [x + 0.7 * R, by + 0.05 * R], [x + 0.95 * R, by - 0.38 * R], [x - 0.95 * R, by - 0.38 * R]], o.hatCol || "#1f2a5c", hatInk, CINK);
    fillPoly(g, [[x - 0.95 * R, by - 0.38 * R], [x + 0.95 * R, by - 0.38 * R], [x + 0.85 * R, by - 0.52 * R], [x - 0.85 * R, by - 0.52 * R]], o.hatTop || "#1f2a5c", hatInk, CINK);
    g.fillStyle = "#121318"; g.beginPath(); g.ellipse(x + look[0] * 0.3 * R, by + 0.08 * R, 0.75 * R, 0.2 * R, 0, 0, Math.PI); g.closePath(); g.fill(); g.lineWidth = hatInk; g.strokeStyle = CINK; g.stroke();
    g.fillStyle = "#f2c64a"; ell(g, x, by - 0.18 * R, 0.17 * R, 0.13 * R); g.fill(); g.lineWidth = hatInk * 0.6; g.stroke();
  } else if (o.hat === "flatcap") {
    const by = y - 0.5 * R; g.beginPath(); g.ellipse(x, by, 1.0 * R, 0.55 * R, 0, Math.PI, 0); g.closePath();
    g.fillStyle = o.hatCol || "#6b5a48"; g.fill(); g.lineWidth = hatInk; g.strokeStyle = CINK; g.stroke();
    g.beginPath(); g.ellipse(x + 0.35 * R, by + 0.02 * R, 0.75 * R, 0.16 * R, 0, 0, Math.PI); g.closePath(); g.fillStyle = "#4a3e32"; g.fill(); g.stroke();
  } else if (o.hat === "scarf") {
    g.beginPath(); g.ellipse(x, y - 0.05 * R, 1.12 * R, 1.08 * R, 0, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(x + 0.95 * R, y + 0.55 * R); g.lineTo(x + 0.75 * R, y + 0.6 * R);
    g.ellipse(x, y, 0.82 * R, 0.85 * R, 0, Math.PI * 1.9, Math.PI * 1.1, true); g.lineTo(x - 0.95 * R, y + 0.55 * R); g.closePath();
    g.fillStyle = o.hatCol || "#7a3b52"; g.fill(); g.lineWidth = hatInk; g.strokeStyle = CINK; g.stroke();
  }
  g.restore();
}

export { drawChar, rng as crng };
