// Shared flat-character kit: white glossy head, thick ink outline, round limbs, hands as grey discs.
const INK = '#07080f';
const SKIN = '<radialGradient id="skin" cx="0.42" cy="0.36" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#dfe4ee"/><stop offset="1" stop-color="#a9b2c6"/></radialGradient>';
function arm(sx, sy, hx, hy, coat, side) {
  const mx = (sx + hx) / 2 + side * 16, my = (sy + hy) / 2 - 10;
  const d = `M${sx},${sy} Q${mx},${my} ${hx},${hy}`;
  return `<path d="${d}" stroke="${INK}" stroke-width="42" stroke-linecap="round" fill="none"/>` +
         `<path d="${d}" stroke="${coat}" stroke-width="30" stroke-linecap="round" fill="none"/>` +
         `<circle cx="${hx}" cy="${hy}" r="20" fill="#8d93a3" stroke="${INK}" stroke-width="7"/>`;
}
function leg(x, trouser) {
  const d = `M${x},-150 L${x * 1.12},-30`;
  return `<path d="${d}" stroke="${INK}" stroke-width="46" stroke-linecap="round"/>` +
         `<path d="${d}" stroke="${trouser}" stroke-width="32" stroke-linecap="round"/>` +
         `<ellipse cx="${x * 1.2}" cy="-14" rx="31" ry="15" fill="#15131a" stroke="${INK}" stroke-width="7"/>`;
}
const POSES = {
  stand: [[-74, -168], [74, -168]],
  reach: [[-98, -318], [76, -170]],
  climb: [[-102, -332], [102, -314]],
  hold:  [[-34, -198], [66, -178]],
};
function hairPath(style, hc, hat) {
  switch (style) {
    case 'cap': return `<path d="M-60,-326 Q-56,-394 0,-394 Q56,-394 60,-326 Q0,-342 -60,-326 Z" fill="${hc}" stroke="${INK}" stroke-width="8"/>` +
                       `<path d="M-60,-326 L-96,-318 Q-70,-302 -58,-314" fill="${hc}" stroke="${INK}" stroke-width="7"/>`;
    case 'bun':  return `<path d="M-60,-322 Q-52,-386 0,-386 Q54,-386 60,-322 Q30,-342 0,-340 Q-30,-342 -60,-322 Z" fill="${hc}" stroke="${INK}" stroke-width="8"/>` +
                       `<circle cx="0" cy="-392" r="20" fill="${hc}" stroke="${INK}" stroke-width="7"/>`;
    case 'curls': { let s = ''; for (let a = -80; a <= 80; a += 20) { const r = a * Math.PI / 180; s += `<circle cx="${Math.sin(r) * 56}" cy="${-322 - Math.cos(r) * 56}" r="19" fill="${hc}" stroke="${INK}" stroke-width="6"/>`; } return s; }
    case 'bowler': return `<rect x="-44" y="-426" width="88" height="66" rx="12" fill="${hat}" stroke="${INK}" stroke-width="8"/>` +
                          `<rect x="-44" y="-374" width="88" height="10" fill="#c9a25a"/>` +
                          `<ellipse cx="0" cy="-362" rx="84" ry="14" fill="${hat}" stroke="${INK}" stroke-width="8"/>`;
    case 'bonnet': return `<path d="M-74,-320 Q0,-428 74,-320 Q0,-340 -74,-320 Z" fill="${hat}" stroke="${INK}" stroke-width="8"/>` +
                          `<path d="M-40,-322 Q0,-300 40,-322" stroke="#c9a25a" stroke-width="8" fill="none"/>`;
  }
  return '';
}
function face(view, expr) {
  const brow = (a, b, c, d) => `<path d="M${a},${b} L${c},${d}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  if (view === 'back') return '';
  if (view === 'profile') {
    const eyeY = -324, ex = 26;
    const eyes = `<ellipse cx="${ex}" cy="${eyeY}" rx="6" ry="${expr === 'fear' ? 10 : 8}" fill="${INK}"/>`;
    const nose = `<path d="M56,-330 L72,-306 L56,-300" fill="#dfe4ee" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    let mouth = `<path d="M44,-290 Q54,-286 60,-292" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (expr === 'shout') mouth = `<ellipse cx="50" cy="-288" rx="8" ry="11" fill="${INK}"/>`;
    if (expr === 'smile') mouth = `<path d="M42,-294 Q56,-280 62,-296" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const b = expr === 'fear' || expr === 'shout' ? brow(14, -344, 34, -352) : brow(14, -340, 34, -342);
    return eyes + nose + mouth + b;
  }
  // front
  const big = expr === 'fear' ? 9 : 6.5, tall = expr === 'fear' ? 11 : 8.5;
  const eyes = `<ellipse cx="-20" cy="-322" rx="${big}" ry="${tall}" fill="${INK}"/><ellipse cx="20" cy="-322" rx="${big}" ry="${tall}" fill="${INK}"/>`;
  let mouth;
  if (expr === 'smile') mouth = `<path d="M-22,-300 Q0,-272 22,-300 Q0,-290 -22,-300 Z" fill="${INK}"/>`;
  else if (expr === 'shout') mouth = `<ellipse cx="0" cy="-290" rx="13" ry="16" fill="${INK}"/>`;
  else if (expr === 'fear') mouth = `<path d="M-14,-296 Q-7,-306 0,-296 Q7,-286 14,-296" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  else mouth = `<path d="M-12,-294 Q0,-289 12,-294" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  let brows = '';
  if (expr === 'fear') brows = brow(-32, -346, -12, -340) + brow(32, -346, 12, -340);
  if (expr === 'shout') brows = brow(-30, -340, -12, -346) + brow(30, -340, 12, -346);
  return eyes + mouth + brows;
}
// one character, origin at the feet centre, ~400 units tall
function figure(o) {
  const v = Object.assign({ view: 'front', pose: 'stand', coat: '#2b3f78', trouser: '#222a44', hair: 'cap', hc: '#3b2a22', hat: '#1d1f2a', expr: 'calm', side: 1 }, o);
  const [L, R] = POSES[v.pose];
  const bodyHead = v.view === 'back' ? `<circle cx="0" cy="-322" r="58" fill="${v.hc}" stroke="${INK}" stroke-width="9"/>` : `<circle cx="0" cy="-322" r="58" fill="url(#skin)" stroke="${INK}" stroke-width="9"/>`;
  const torso = `<path d="M-64,-268 Q-74,-150 -60,-132 L60,-132 Q74,-150 64,-268 Q0,-288 -64,-268 Z" fill="${v.coat}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
  const collar = `<path d="M-30,-272 L0,-240 L30,-272" fill="none" stroke="#e8e2d2" stroke-width="7" stroke-linejoin="round"/>` +
                 [-220, -190, -160].map((y) => `<circle cx="0" cy="${y}" r="5" fill="#f2b441"/>`).join('');
  const belt = v.view === 'back' ? `<path d="M-60,-176 Q0,-166 60,-176" stroke="${INK}" stroke-width="7" fill="none"/><path d="M-30,-270 L-44,-150" stroke="${INK}" stroke-width="5" fill="none"/><path d="M30,-270 L44,-150" stroke="${INK}" stroke-width="5" fill="none"/>` : '';
  const armsBack = v.view === 'profile' ? '' : '';
  return `<g>${leg(-22, v.trouser)}${leg(22, v.trouser)}${torso}${collar}${belt}` +
         arm(-58, -256, L[0], L[1], v.coat, -1) + arm(58, -256, R[0], R[1], v.coat, 1) +
         bodyHead + face(v.view, v.expr) + hairPath(v.hair, v.hc, v.hat) + armsBack + `</g>`;
}
function wrap(inner, x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`; }
