// Walls and floor.
import { component, rects, rect, poly, path, g, SIZE } from '../voxel.mjs';

export const CORNER = 44; // x of the corner between left and back wall
export const FLOOR = 200; // y where the back wall meets the floor
const LEFT = `matrix(1 -.8 0 1 0 ${CORNER * 0.8})`; // left wall, x 0..44

// Draws a pattern on both walls. `draw` gets the x range it has to fill.
const walls = (draw) => [draw(CORNER, SIZE), g({ transform: LEFT }, draw(-1, CORNER))];

const grid = (from, to, step, offset = 0) => {
  const out = [];
  for (let v = CORNER + offset + Math.floor((from - CORNER - offset) / step) * step; v < to; v += step) out.push(v);
  return out;
};
// Keeps rectangles inside the x range of a wall.
const fit = (from, to, list) => list.flatMap(([x, y, w, h]) => {
  const a = Math.max(x, from), b = Math.min(x + w, to);
  return b > a ? [[a, y, b - a, h]] : [];
});
const TOP = -40, H = FLOOR - TOP;
const rowsOf = (step, from = 4, to = FLOOR) => { const r = []; for (let y = from; y < to; y += step) r.push(y); return r; };

const motif = (sx, sy, cells, color) => walls((a, b) => {
  const list = [];
  rowsOf(sy, -36, FLOOR - 14).forEach((y, j) => grid(a - sx, b, sx, j % 2 ? sx / 2 : 0).forEach((x) =>
    cells.forEach(([cx, cy, w, h]) => list.push([x + cx, y + cy, w, h]))));
  const fitted = fit(a, b, list);
  return fitted.length ? rects(color, ...fitted) : [];
});

export const wallpaper = component({
  plain: { weight: 3, draw: () => [] },
  stripes: () => walls((a, b) => rects('w.3', ...fit(a, b, grid(a - 20, b, 20).map((x) => [x, TOP, 10, H])))),
  pinstripes: () => walls((a, b) => rects('k.08', ...fit(a, b, grid(a - 12, b, 12).map((x) => [x + 4, TOP, 2, H])))),
  dots: () => motif(24, 14, [[10, 0, 4, 4]], 'w.45'),
  crosses: () => motif(28, 16, [[12, 0, 2, 6], [10, 2, 6, 2]], 'k.12'),
  diamonds: () => motif(32, 16, [[14, 0, 4, 2], [12, 2, 8, 2], [10, 4, 12, 4], [12, 8, 8, 2], [14, 10, 4, 2]], 'w.26'),
  floral: () => [
    motif(36, 20, [[14, 2, 2, 2], [18, 2, 2, 2], [14, 6, 2, 2], [18, 6, 2, 2], [16, 0, 2, 2], [16, 8, 2, 2]], 'w.6'),
    motif(36, 20, [[16, 3, 2, 4]], '@accent/.6'),
    motif(36, 20, [[16, 10, 2, 6], [18, 12, 2, 2]], '@leaf/.4'),
  ],
  bricks: () => walls((a, b) => {
    const list = rowsOf(10, -40).flatMap((y, j) => [
      [a, y, b - a, 1], ...grid(a - 24, b, 24, j % 2 ? 12 : 0).map((x) => [x, y, 1, 10]),
    ]);
    const tint = rowsOf(10, -40).flatMap((y, j) => grid(a - 24, b, 24, j % 2 ? 12 : 0)
      .filter((x) => (((x * 7 + y * 13) % 5) + 5) % 5 === 0).map((x) => [x + 1, y + 1, 23, 9]));
    const t = fit(a, b, tint);
    return [t.length ? rects('k.07', ...t) : [], rects('w.4', ...fit(a, b, list))];
  }),
  shiplap: () => walls((a, b) => [
    rects('k.1', ...rowsOf(16, -40).map((y) => [a, y, b - a, 1.5])),
    rects('w.3', ...rowsOf(16, -40).map((y) => [a, y + 1.5, b - a, 1.5])),
  ]),
  wainscot: () => walls((a, b) => [
    rect(a, 140, b - a, 60, 'w.62'), rect(a, 137, b - a, 4, 'w.85'), rect(a, 141, b - a, 2, 'k.12'),
    rects('k.09', ...fit(a, b, grid(a - 34, b, 34).flatMap((x) => [[x + 5, 149, 24, 1.5], [x + 5, 149, 1.5, 36]]))),
    rects('w.6', ...fit(a, b, grid(a - 34, b, 34).flatMap((x) => [[x + 5, 184, 24, 1.5], [x + 28, 149, 1.5, 36]]))),
  ]),
  twoTone: () => walls((a, b) => [rect(a, 118, b - a, 82, '@accent/.42'), rect(a, 116, b - a, 2, 'w.6')]),
  colorBlock: () => walls((a, b) => a < 0 ? [] : [
    rects('@accent/.34', [130, 90, 110, 110], [138, 74, 94, 16], [146, 62, 78, 12], [158, 54, 54, 8]),
  ]),
  plaid: () => walls((a, b) => [
    rects('w.22', ...fit(a, b, grid(a - 32, b, 32).map((x) => [x, TOP, 14, H]))),
    rects('w.22', ...rowsOf(32, -36).map((y) => [a, y, b - a, 14])),
    rects('k.07', ...fit(a, b, grid(a - 32, b, 32).map((x) => [x + 22, TOP, 2, H])), ...rowsOf(32, -36).map((y) => [a, y + 22, b - a, 2])),
  ]),
});

// Drawn over the wallpaper on every room: left wall in shade, baseboards, corner.
export const wallTrim = [
  g({ transform: LEFT }, rect(-1, -40, CORNER + 1, 240, 'k.13'), rect(-1, 190, CORNER + 1, 10, 'w.5'), rect(-1, 188, CORNER + 1, 2, 'w.75')),
  rects('w.72', [CORNER, 190, SIZE - CORNER, 10]),
  rects('w.6', [CORNER, 188, SIZE - CORNER, 2]),
  rects('k.1', [CORNER, 198, SIZE - CORNER, 2]),
  rects('k.08', [CORNER, 0, 1.5, 200]),
];

// Floor space: X runs along the back wall, T comes towards the viewer.
const FLOOR_SPACE = `matrix(1 0 -1 .8 0 ${FLOOR})`;
// Reaches past the small room, because larger rooms show more floor.
const X0 = CORNER, X1 = 526, DEPTH = 206;
const base = () => poly('@floor', [CORNER, 200], [320, 200], [320, 365], [-162, 365]);
const onFloor = (...children) => [base(), g({ transform: FLOOR_SPACE }, ...children)];
const span = (from, to, step) => { const r = []; for (let v = from; v < to; v += step) r.push(v); return r; };

const planks = (width, length) => {
  const seams = [], light = [], dark = [];
  span(0, DEPTH, width).forEach((t, j) => {
    seams.push([X0, t, X1 - X0, 1]);
    span(X0 - ((j * 37) % length), X1, length).forEach((x, i) => {
      const a = Math.max(x, X0), w = Math.min(x + length, X1) - a;
      if (w <= 0) return;
      if (x > X0) seams.push([x, t, 1, width]);
      const tone = (i * 5 + j * 3) % 7;
      if (tone < 2) light.push([a, t, w, width]);
      if (tone > 4) dark.push([a, t, w, width]);
    });
  });
  return onFloor(rects('w.1', ...light), rects('k.05', ...dark), rects('k.13', ...seams));
};

export const floor = component({
  planks: { weight: 2, draw: () => planks(15, 92) },
  boards: () => planks(25, 140),
  checker: () => onFloor(rects('w.42', ...span(0, DEPTH, 25).flatMap((t, j) =>
    span(X0 + (j % 2 ? 25 : 0), X1, 50).map((x) => [x, t, 25, 25])))),
  tiles: () => onFloor(rects('w.35', ...span(0, DEPTH, 30).map((t) => [X0, t, X1 - X0, 1.5]), ...span(X0, X1, 30).map((x) => [x, 0, 1.5, DEPTH]))),
  parquet: () => onFloor(
    rects('k.07', ...span(0, DEPTH, 24).flatMap((t, j) => span(X0 + (j % 2 ? 24 : 0), X1, 48).map((x) => [x, t, 24, 24]))),
    rects('k.12', ...span(0, DEPTH, 24).flatMap((t, j) => span(X0, X1, 24).flatMap((x, i) =>
      (i + j) % 2 ? [[x, t, 1, 24], [x + 8, t, 1, 24], [x + 16, t, 1, 24]] : [[x, t, 24, 1], [x, t + 8, 24, 1], [x, t + 16, 24, 1]]))),
  ),
  carpet: () => onFloor(rects('w.14', ...span(3, DEPTH, 12).flatMap((t, j) => span(X0 + 4 + (j % 2 ? 9 : 0), X1, 18).map((x) => [x, t, 5, 3])))),
});

// Rugs lie in floor space as well. The area is 172 wide and 88 deep.
const RUG = { x: 170, t: 53, w: 176, d: 88 };
const rug = (...children) => [
  g({ transform: FLOOR_SPACE },
    rect(RUG.x - 1, RUG.t + 3, RUG.w + 2, RUG.d + 1, 'k.16'),
    g({ transform: `translate(${RUG.x} ${RUG.t})` }, ...children)),
];
const body = () => rect(0, 0, RUG.w, RUG.d, '@rug');
const ring = (inset, size, color) => rects(color,
  [inset, inset, RUG.w - 2 * inset, size], [inset, RUG.d - inset - size, RUG.w - 2 * inset, size],
  [inset, inset + size, size, RUG.d - 2 * (inset + size)], [RUG.w - inset - size, inset + size, size, RUG.d - 2 * (inset + size)]);
const fringe = () => rects('#f7f1e3', ...span(2, RUG.d - 2, 6).flatMap((t) => [[-6, t, 6, 3], [RUG.w, t, 6, 3]]));

export const rugs = component({
  border: () => rug(body(), ring(6, 5, 'w.6')),
  doubleBorder: () => rug(body(), ring(0, 5, '@accent'), ring(10, 3, 'w.55')),
  stripes: () => rug(fringe(), body(), rects('w.5', ...span(12, RUG.w - 8, 32).map((x) => [x, 0, 12, RUG.d])), rects('@accent', ...span(28, RUG.w - 8, 32).map((x) => [x, 0, 4, RUG.d]))),
  checker: () => rug(body(), rects('w.45', ...span(0, RUG.d, 22).flatMap((t, j) => span(j % 2 ? 22 : 0, RUG.w, 44).map((x) => [x, t, 22, 22])))),
  persian: () => rug(fringe(), body(), ring(5, 4, '@accent'), ring(12, 2, '#f7f1e3/.8'),
    rects('#f7f1e3/.85', [64, 36, 48, 16], [72, 28, 32, 32], [80, 22, 16, 44]),
    rects('@accent', [74, 38, 28, 12], [82, 30, 12, 28]),
    rects('#f7f1e3/.7', [22, 22, 8, 8], [146, 22, 8, 8], [22, 58, 8, 8], [146, 58, 8, 8], [42, 40, 8, 8], [126, 40, 8, 8])),
  diamonds: () => rug(body(), ...['w.55', '@accent'].map((c, k) => rects(c, ...[8, 64, 120].flatMap((x) => {
    const s = k * 12; const w = 48 - 2 * s;
    return [[x + s, 36 + (k ? 2 : 0), w, k ? 12 : 16], [x + s + 6, 28 + k * 5, w - 12, k ? 22 : 32], [x + s + 12 - k * 4, 20 + k * 9, w - 24 + k * 8, k ? 26 : 48]].filter((r) => r[2] > 0);
  })))),
  round: () => {
    // An ellipse in 4 unit rows.
    const disc = (inset) => {
      const rx = RUG.w / 2 - inset, ry = RUG.d / 2 - inset * 0.7;
      return span(2, RUG.d, 4).flatMap((t) => {
        const k = 1 - ((t - RUG.d / 2) / ry) ** 2;
        const half = k > 0 ? Math.round((rx * Math.sqrt(k)) / 4) * 4 : 0;
        return half ? [[RUG.w / 2 - half, t - 2, 2 * half, 4]] : [];
      });
    };
    return g({ transform: FLOOR_SPACE }, g({ transform: `translate(${RUG.x} ${RUG.t})` },
      g({ transform: 'translate(-2 3)' }, rects('k.14', ...disc(0))),
      rects('@rug', ...disc(0)), rects('@accent', ...disc(12)), rects('@rug', ...disc(20)), rects('w.4', ...disc(44))));
  },
  shaggy: () => rug(
    rects('@rug', [-3, 4, RUG.w + 6, RUG.d - 8], [4, -3, RUG.w - 8, RUG.d + 6]),
    rects('w.4', ...span(4, RUG.d - 4, 10).flatMap((t, j) => span(6 + (j % 2) * 8, RUG.w - 8, 16).map((x) => [x, t, 5, 4]))),
    rects('k.1', ...span(9, RUG.d - 4, 10).flatMap((t, j) => span(12 + (j % 2) * 8, RUG.w - 8, 16).map((x) => [x, t, 5, 3])))),
}, { probability: 92 });
