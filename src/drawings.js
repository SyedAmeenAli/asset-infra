// Architect's drawings, generated as SVG from plan.js. Units inside the SVG are metres.
import { W, D, FH, FLOORS, WALLS, ROOMS, COLUMNS, BALCONY, FIT, OPEN, OUT, pieces, fmt, fmtArea } from './plan.js';
const n = v => +v.toFixed(3), X = W / 2, Z = D / 2;
const rect = (x, y, w, h, c = '', extra = '') => `<rect class="${c}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${extra}/>`;
const line = (x1, y1, x2, y2, c = '') => `<path class="${c}" d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}"/>`;
// A string of dimensions. pts are positions along the line; dir 'h' runs left to right at y = at, 'v' runs down at x = at.
function dims(pts, at, dir, unit, minor = false) {
  const h = dir === 'h'; let s = h ? line(pts[0], at, pts.at(-1), at, 'dim') : line(at, pts[0], at, pts.at(-1), 'dim');
  pts.forEach(p => { s += h ? line(p - .1, at + .1, p + .1, at - .1, 'tick') + line(p, at - .22, p, at + .22, 'dim') : line(at - .1, p + .1, at + .1, p - .1, 'tick') + line(at - .22, p, at + .22, p, 'dim'); });
  for (let i = 1; i < pts.length; i++) { const m = (pts[i] + pts[i - 1]) / 2, t = fmt(Math.abs(pts[i] - pts[i - 1]), unit);
    s += `<text class="dt${minor ? ' minor' : ''}" text-anchor="middle" ${h ? `x="${n(m)}" y="${n(at - .14)}"` : `transform="translate(${n(at - .14)} ${n(m)}) rotate(-90)"`}>${t}</text>`; }
  return s;
}
const svg = (vb, body, label) => `<svg viewBox="${vb.join(' ')}" role="img" aria-label="${label}">${body}</svg>`;

export function planSVG(unit) {
  let s = '';
  ROOMS.forEach(r => { s += `<g class="room" data-room="${r.id}">${rect(r.x0, r.z0, r.w, r.d, 'fill')}</g>`; });
  // furniture
  s += '<g class="fit">'; FIT.forEach(f => { const x = f.x - f.w / 2, y = f.z - f.d / 2; s += rect(x, y, f.w, f.d);
    if (f.k === 'bed') s += [x + .12, f.x + .08].map(u => rect(u, f.flip ? y + f.d - .48 : y + .1, f.w / 2 - .2, .38)).join(''); if (f.k === 'sofa') s += line(x + .25, y, x + .25, y + f.d); }); s += '</g>';
  // stairs: two flights around a landing
  s += '<g class="fit">'; for (let k = 0; k <= 9; k++) s += line(-4.27, -4.9 + k * .27, -2.95, -4.9 + k * .27) + line(-2.65, -4.9 + k * .27, -1.33, -4.9 + k * .27); s += rect(-2.95, -4.9, .3, 2.43) + '</g>';
  s += rect(BALCONY.x0, Z, BALCONY.x1 - BALCONY.x0, BALCONY.d, 'thin');
  WALLS.forEach(w => { const h = w.ax === 'x';
    pieces(w).filter(p => p[2] === 0 && p[3] > 2.5).forEach(p => { s += h ? rect(p[0] - p[1] / 2, w.c - w.t / 2, p[1], w.t, 'wall') : rect(w.c - w.t / 2, p[0] - p[1] / 2, w.t, p[1], 'wall'); });
    w.holes.forEach(q => { const a = q.at - q.w / 2, b = q.at + q.w / 2;
      if (!q.door && !q.open) for (const k of [-.5, 0, .5]) s += h ? line(a, w.c + k * w.t, b, w.c + k * w.t, 'win') : line(w.c + k * w.t, a, w.c + k * w.t, b, 'win');
      if (q.door) { const [side, hinge] = q.swing || [-1, -1], p0 = hinge > 0 ? a : b, p1 = hinge > 0 ? b : a, e = w.c + side * q.w;
        s += h ? `<path class="door" d="M${n(p0)} ${n(w.c)}L${n(p0)} ${n(e)}A${q.w} ${q.w} 0 0 ${(hinge > 0) === (side > 0) ? 0 : 1} ${n(p1)} ${n(w.c)}"/>` : `<path class="door" d="M${n(w.c)} ${n(p0)}L${n(e)} ${n(p0)}A${q.w} ${q.w} 0 0 ${(hinge > 0) === (side > 0) ? 1 : 0} ${n(w.c)} ${n(p1)}"/>`; }
    }); });
  COLUMNS.forEach(([x, z]) => { s += rect(x - .18, z - .25, .36, .5, 'col'); });
  ROOMS.forEach(r => { const cx = (r.x0 + r.x1) / 2, cy = (r.z0 + r.z1) / 2 + ({ stair: -1.45, living: -1.4, kitchen: .35, bath2: -.72, bed1: -.86, bed2: .65, dining: 1.45, study: .95, bath1: .1 }[r.id] || 0), big = r.w > 2.5;
    s += `<text class="rn" data-room="${r.id}" text-anchor="middle" x="${n(r.id === 'kitchen' || r.id === 'study' ? cx + .15 : cx)}" y="${n(cy)}">${r.name}</text>`; if (big) s += `<text class="rd" data-room="${r.id}" text-anchor="middle" x="${n(cx)}" y="${n(cy + .42)}">${fmt(r.w, unit)} × ${fmt(r.d, unit)}</text>`; });
  s += dims([-X, -2.2, 1.7, X], Z + 1.75, 'h', unit, true) + dims([-X, X], Z + 2.6, 'h', unit) + dims([-Z, -2.1, 1.1, 4.1, Z], -X - .7, 'v', unit, true) + dims([-Z, Z], -X - 1.55, 'v', unit);
  s += dims([-Z, -2.1, 2.2, Z], X + .95, 'v', unit, true) + dims([-X, -1.1, .5, X], -Z - .45, 'h', unit, true);
  return svg([-6.7, -7.1, 12.6, 16], s, `Floor plan, ${fmt(W, unit)} wide and ${fmt(D, unit)} deep, with nine rooms`);
}

const roof = FH * (FLOORS + 1), PAR = 1;
export function elevationSVG(unit) {
  let s = line(-6.2, 0, 6.6, 0, 'ground');
  for (const x of [-4.2, 0, 4.2]) s += rect(x - .2, -FH, .4, FH, 'thin');
  s += rect(-4.1, -FH, 3, FH, 'thin soft') + rect(-X, -roof - PAR, W, roof + PAR - FH, 'face') + rect(-4.1, -roof - PAR - 1.7, 3, 1.7, 'face');
  s += rect(-X, -roof, 2.3, roof - FH, 'pink');
  for (let f = 1; f <= FLOORS; f++) { const y = -FH * f; s += line(-X, y, X, y, 'hair');
    const x0 = -X, x1 = -2.2; s += `<path class="hair" d="M${x0} ${y - 2.4}L${x1} ${y - .4}M${x0} ${y - .3}L${x1} ${y - 2.7}"/>`;
    OPEN.front.forEach(o => { const x = o.u - o.w / 2, yy = y - o.v - o.h; s += rect(x, yy, o.w, o.h, 'glass') + line(o.u, yy, o.u, yy + o.h, 'win'); if (o.v > .5) s += rect(x - .2, yy - .15, o.w + .4, .09, 'thin'); });
    if (f % 2) s += rect(1.64, y - 2.45, .62, 1.95, 'brown');
    s += rect(BALCONY.x0, y, 2.9, .16, 'slab'); s += line(BALCONY.x0, y - 1, BALCONY.x1, y - 1, 'win'); for (let i = 0; i <= 14; i++) s += line(BALCONY.x0 + i * .207, y - 1, BALCONY.x0 + i * .207, y, 'hair');
    if (f % 2 === 0) s += `<path class="frame" d="M-1.47 ${y}V${y - 2.7}H1.57V${y}"/>`; }
  const lv = [0]; for (let i = 1; i <= FLOORS + 1; i++) lv.push(-FH * i); lv.push(-roof - PAR);
  s += dims(lv, X + .95, 'v', unit, true) + dims([0, -roof - PAR], X + 1.85, 'v', unit) + dims([-X, X], 1.1, 'h', unit);
  return svg([-6.4, -21.4, 13.6, 23.2], s, `Front elevation, ${fmt(roof + PAR, unit)} to the top of the parapet`);
}
export function sectionSVG(unit) {
  let s = ''; const F = 1.85;
  s += `<path class="soil" d="M-8 0H8.6V2.6H-8Z"/>`;
  for (const z of [-5.65, -1.9, 1.9, 5.65]) s += rect(z - .85, F - .35, 1.7, .35, 'cut') + rect(z - .55, F - .7, 1.1, .35, 'cut') + rect(z - .25, -.02, .5, F - .65, 'cut') + rect(z - .25, -roof, .5, roof, 'thin');
  s += line(-8, 0, 8.6, 0, 'ground');
  for (let f = 1; f <= FLOORS + 1; f++) { const y = -FH * f; s += rect(-Z, y, D, .15, 'cut');
    for (const z of [-5.65, -1.9, 1.9, 5.65]) s += rect(z - .25, y, .5, .42, 'cut');
    if (f <= FLOORS) { s += rect(Z, y, BALCONY.d, .13, 'cut') + rect(Z + BALCONY.d - .06, y - 1, .06, 1, 'cut'); s += rect(Z - OUT, y - WALLTOP, OUT, WALLTOP - 2.17, 'cut') + rect(-Z, y - WALLTOP, OUT, WALLTOP, 'cut') + rect(-2.16, y - WALLTOP, IN_, WALLTOP - 2.15, 'cut') + line(Z - .1, y, Z - .1, y - 2.17, 'win'); }
    let p = `M-2.5 ${y + FH}`; for (let k = 0; k < 9; k++) p += `v-.167h-.27`; let q = `M-4.93 ${y + FH - 1.5}`; for (let k = 0; k < 9; k++) q += `v-.167h.27`; s += `<path class="stairline" d="${p}"/><path class="stairline" d="${q}"/>`; }
  s += rect(-Z, -roof - PAR, .23, PAR, 'cut') + rect(Z - .23, -roof - PAR, .23, PAR, 'cut') + rect(-5.4, -roof - 2.6, 4, 2.6, 'thin') + rect(-5.6, -roof - 2.75, 4.4, .15, 'cut');
  ['Living', 'Living', 'Living', 'Living', 'Living'].forEach((t, i) => { s += `<text class="rn" text-anchor="middle" x="3.8" y="${n(-FH * (i + 1) - 1.15)}">${t}</text>`; }); s += `<text class="rn" text-anchor="middle" x="3.8" y="-1.15">Parking</text>`;
  const lv = [F, 0]; for (let i = 1; i <= FLOORS + 1; i++) lv.push(-FH * i);
  s += dims(lv, 8.2, 'v', unit, true) + dims([-Z, Z], 3.5, 'h', unit) + dims([Z, Z + BALCONY.d], 3.5, 'h', unit, true);
  return svg([-8.2, -21.4, 17.4, 25.6], s, `Section through the building, footings ${fmt(F, unit)} below ground`);
}
const WALLTOP = FH - .15, IN_ = .115;
export const roomList = unit => ROOMS.map(r => `<li><button type="button" data-room="${r.id}" aria-pressed="false"><span>${r.name}</span><span>${fmt(r.w, unit)} × ${fmt(r.d, unit)}</span><span class="n">${fmtArea(r.area, unit)}</span></button></li>`).join('');
