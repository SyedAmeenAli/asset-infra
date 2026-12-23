// One real floor, in metres. The drawings, the bill and the Blender renders all use these numbers.
// x runs left to right, z runs back to front. The street is at the bottom of the plan (z = +6).
export const W = 9, D = 12, FH = 3, FLOORS = 5, OUT = .23, IN = .115;
const X = W / 2, Z = D / 2;

// Openings on each outside face. u is measured along the face as seen from outside, v is the sill height.
export const OPEN = {
  front: [{ u: -3.35, v: .95, w: .8, h: .95 }, { u: -.55, v: .02, w: 1, h: 2.15, door: 1 }, { u: .75, v: .8, w: 1.1, h: 1.35 }, { u: 3.1, v: .8, w: 1.5, h: 1.35 }],
  side: [-4, -.6, 3.2].map(u => ({ u, v: .8, w: 1.5, h: 1.35 })),
  back: [{ u: -2.6, v: .8, w: 1.4, h: 1.35 }, { u: .3, v: 1.6, w: .6, h: .6 }, { u: 2.6, v: .8, w: 1.4, h: 1.35 }],
};

// Walls along their centre line. at = position of an opening along the wall's own axis.
const o = OUT / 2;
export const WALLS = [
  { ax: 'x', c: Z - o, a: -X, b: X, t: OUT, holes: OPEN.front.map(h => ({ ...h, at: h.u })) },
  { ax: 'x', c: -Z + o, a: -X, b: X, t: OUT, holes: OPEN.back.map(h => ({ ...h, at: -h.u })) },
  { ax: 'z', c: X - o, a: -Z + OUT, b: Z - OUT, t: OUT, holes: OPEN.side.map(h => ({ ...h, at: -h.u })) },
  { ax: 'z', c: -X + o, a: -Z + OUT, b: Z - OUT, t: OUT, holes: OPEN.side.map(h => ({ ...h, at: h.u })) },
  { ax: 'x', c: -2.1, a: -X + OUT, b: X - OUT, t: IN, holes: [{ at: -1.65, v: 0, w: 1, h: 2.15, door: 1, swing: [1, 1], main: 1 }, { at: 1.2, v: 0, w: .9, h: 2.1, door: 1, swing: [-1, -1] }] },
  { ax: 'z', c: -1.1, a: -Z + OUT, b: -2.1, t: IN, holes: [] },
  { ax: 'z', c: .5, a: -Z + OUT, b: -2.1, t: IN, holes: [{ at: -3.1, v: 0, w: .8, h: 2.1, door: 1, swing: [-1, 1] }] },
  { ax: 'z', c: -2.2, a: -2.1, b: Z - OUT, t: IN, holes: [{ at: -.35, v: 0, w: 1, h: 2.1, open: 1 }, { at: 1.95, v: 0, w: .9, h: 2.1, door: 1, swing: [-1, 1] }, { at: 4.85, v: 0, w: .8, h: 2.1, door: 1, swing: [-1, 1] }] },
  { ax: 'x', c: 1.1, a: -X + OUT, b: -2.2, t: IN, holes: [] },
  { ax: 'x', c: 4.1, a: -X + OUT, b: -2.2, t: IN, holes: [] },
  { ax: 'z', c: 1.7, a: 2.2, b: Z - OUT, t: IN, holes: [{ at: 2.85, v: 0, w: .9, h: 2.1, door: 1, swing: [1, 1] }] },
  { ax: 'x', c: 2.2, a: 1.7, b: X - OUT, t: IN, holes: [] },
];

const i = IN / 2, room = (id, name, x0, x1, z0, z1, extra) => {
  const r = { id, name, x0: x0 + (x0 === -X ? OUT : i), x1: x1 - (x1 === X ? OUT : i), z0: z0 + (z0 === -Z ? OUT : i), z1: z1 - (z1 === Z ? OUT : i), ...extra };
  r.w = r.x1 - r.x0; r.d = r.z1 - r.z0; r.area = r.w * r.d; return r;
};
export const ROOMS = [
  room('living', 'Living', -2.2, 1.7, -2.1, 6, { note: 'Opens to the balcony and the street side' }),
  room('dining', 'Dining', 1.7, 4.5, -2.1, 2.2, { openLeft: 1, note: 'Open to the living room, window to the side' }),
  room('bed1', 'Bedroom 1', 1.7, 4.5, 2.2, 6, { note: 'Windows on two sides' }),
  room('bed2', 'Bedroom 2', .5, 4.5, -6, -2.1, { note: 'Quiet side, with its own bathroom' }),
  room('kitchen', 'Kitchen', -4.5, -2.2, -2.1, 1.1, { note: 'Counter under the window' }),
  room('study', 'Study', -4.5, -2.2, 1.1, 4.1, { note: 'Works as a guest room' }),
  room('bath1', 'Bath 1', -4.5, -2.2, 4.1, 6, { note: 'Shared, opens to the living room' }),
  room('bath2', 'Bath 2', -1.1, .5, -6, -2.1, { note: 'Attached to bedroom 2' }),
  room('stair', 'Stairs', -4.5, -1.1, -6, -2.1, { note: 'Common stair, one landing for each floor' }),
];
ROOMS[1].x0 = 1.7; ROOMS[1].w = ROOMS[1].x1 - 1.7; ROOMS[1].area = ROOMS[1].w * ROOMS[1].d;
ROOMS[0].x1 = 1.7; ROOMS[0].w = 1.7 - ROOMS[0].x0; ROOMS[0].area = ROOMS[0].w * ROOMS[0].d;

export const COLUMNS = []; for (const x of [-4.2, 0, 4.2]) for (const z of [-5.65, -1.9, 1.9, 5.65]) COLUMNS.push([x, z]);
export const BALCONY = { x0: -1.4, x1: 1.5, d: 1.12 };

// Furniture and fittings: k = kind, centre x z, width depth
export const FIT = [
  { x: 3.28, z: -4.75, w: 1.8, d: 2, k: 'bed' }, { x: .82, z: -4.7, w: .55, d: 1.9 }, { x: 2.15, z: -5.5, w: .42, d: .4 },
  { x: 3.35, z: 4.7, w: 1.6, d: 2, k: 'bed', flip: 1 }, { x: 2.75, z: 2.55, w: 1.4, d: .5 },
  { x: -1.62, z: 3.4, w: .9, d: 2, k: 'sofa' }, { x: -.25, z: 3.4, w: .6, d: 1.05 }, { x: 1.42, z: 4.7, w: .4, d: 1.6 }, { x: .55, z: 2.55, w: .7, d: .7 },
  { x: 3, z: 0, w: .95, d: 1.75 }, ...[-.45, .45].flatMap(z => [2.3, 3.72].map(x => ({ x, z, w: .46, d: .46 }))),
  { x: -3.95, z: -.5, w: .64, d: 2.9 }, { x: -3, z: -1.7, w: 1.25, d: .6 }, { x: -3.95, z: .68, w: .6, d: .6 },
  { x: -3.93, z: 2.75, w: .65, d: 1.4 }, { x: -3.2, z: 2.75, w: .5, d: .5 },
  { x: -3.9, z: 4.8, w: .62, d: .4, k: 'wc' }, { x: -2.9, z: 5.55, w: .55, d: .4 },
  { x: -.3, z: -5.41, w: .4, d: .62, k: 'wc' }, { x: -.82, z: -4.2, w: .4, d: .5 },
];

// Pipe and wire runs as [x, height, z] points
export const RUNS = {
  wire: [
    [[-.95, 1.5, -1.98], [-.95, 2.5, -1.98], [-.2, 2.5, -1.98], [-.2, 2.5, 5.6]], [[-.2, 2.5, -.35], [-2.08, 2.5, -.35], [-4.1, 2.5, -.35]], [[-.2, 2.5, 2.5], [-2.08, 2.5, 2.5], [-2.08, 1.2, 2.5]], [[-2.08, 2.5, 2.5], [-3.4, 2.5, 2.5]],
    [[-.2, 2.5, 4.2], [-2.08, 2.5, 4.2], [-2.08, 1.2, 4.2]], [[-.2, 2.5, 3.6], [1.8, 2.5, 3.6], [1.8, 1.2, 3.6]], [[1.8, 2.5, 3.6], [3.1, 2.5, 3.6]], [[-.2, 2.5, 0], [3.1, 2.5, 0]], [[.45, 2.5, -1.98], [.45, 2.5, -2.2], [1.85, 2.5, -2.2], [1.85, 1.2, -2.2]], [[1.85, 2.5, -2.2], [2.5, 2.5, -2.2], [2.5, 2.5, -4]],
  ],
  water: [
    [[-4.2, 2.3, 5.6], [-4.2, .5, 5.6], [-4.2, .5, 4.25]], [[-4.2, .5, 5.6], [-2.9, .5, 5.68]], [[-4.2, .5, 4.25], [-4.2, .5, 1.2], [-4.2, 1, 1.2], [-4.2, 1, -1.8], [-2.6, 1, -1.96]],
    [[-1, 2.3, -5.6], [-1, .5, -5.6], [-.3, .5, -5.7]], [[-1, .5, -5.6], [-1, .5, -4.2]],
  ],
  drain: [[[-3.9, .08, 4.75], [-2.9, .08, 4.9], [-2.9, .08, 5.5], [-4.05, .08, 5.65]], [[-3.95, .08, -1.6], [-3.95, .08, 5.6]], [[-.3, .08, -5.4], [-.3, .08, -5.72], [-1, .08, -5.72], [-1, 2.4, -5.72]], [[-4.05, .08, 5.65], [-4.05, 2.4, 5.65]]],
};

/* ---------- measuring ---------- */
export const WALL_H = FH - .34;
// Cut a wall into solid boxes around its openings: [centre along axis, length, bottom, height]
export function pieces(w, h = WALL_H) {
  const out = []; let p = w.a; [...w.holes].sort((m, n) => m.at - n.at).forEach(q => {
    const l = q.at - q.w / 2, r = q.at + q.w / 2; if (l > p) out.push([(p + l) / 2, l - p, 0, h]);
    if (q.v > .03) out.push([q.at, q.w, 0, q.v]); if (q.v + q.h < h) out.push([q.at, q.w, q.v + q.h, h - q.v - q.h]); p = r;
  });
  if (w.b > p) out.push([(p + w.b) / 2, w.b - p, 0, h]); return out;
}
export const faceArea = w => pieces(w).reduce((s, q) => s + q[1] * q[3], 0);
const len = runs => runs.reduce((s, r) => s + r.slice(1).reduce((t, p, k) => t + Math.hypot(...p.map((v, j) => v - r[k][j])), 0), 0);
export function measure() {
  const floor = W * D, brickVol = WALLS.reduce((s, w) => s + faceArea(w) * w.t, 0), holes = WALLS.flatMap(w => w.holes);
  return {
    concrete: floor * .13 + COLUMNS.length * .23 * .45 * FH + 2.9 * 1.12 * .12, steel: (floor * .13 + COLUMNS.length * .23 * .45 * FH) * 95,
    bricks: brickVol * 500, wallArea: WALLS.reduce((s, w) => s + faceArea(w), 0), plaster: WALLS.reduce((s, w) => s + faceArea(w) * 2, 0) + floor,
    wire: len(RUNS.wire), water: len(RUNS.water), drain: len(RUNS.drain), tiles: ROOMS.reduce((s, r) => s + r.area, 0),
    doors: holes.filter(h => h.door).length, windows: holes.filter(h => !h.door && !h.open).length, floor,
  };
}
export const SQFT = 10.7639;
export const fmt = (m, unit = 'ft') => { if (unit === 'm') return m.toFixed(2) + ' m'; const t = Math.round(m * 39.3701), f = Math.floor(t / 12), n = t % 12; return `${f}′${n ? n + '″' : ''}`; };
export const fmtArea = (a, unit = 'ft') => unit === 'm' ? a.toFixed(1) + ' sq m' : Math.round(a * SQFT) + ' sq ft';
