// Couches. The front plane sits on y 240. Seats are 20 high so that a standing
// Voxel Art avatar reads as sitting on the edge, with the legs in front.
import { component, frame, slot, use, rects } from '../voxel.mjs';

export const SEAT_FEET = 232;
const f = frame(40, 240);
const W = 202;
const seats = (...centers) => centers.map((c) => slot('seat', 46 + c, SEAT_FEET));
const legs = (X, w, color = '@wood', h = 6, Z1 = 38) => [
  f.shadow(X - 2, -3, w + 4, 46),
  ...[[X + 4, Z1], [X + w - 8, Z1], [X + 4, 1], [X + w - 8, 1]].flatMap(([x, z]) => f.box(x, 0, z, 4, h, 4, color)),
];
const pillow = (name, X, H = 20) => { const [x, y] = f.p(X, H, 22); return use(name, x, y - 26); };
const cushions = (X, w, count, H, h, d, color = '@couch') => {
  const each = w / count;
  return [...Array(count)].flatMap((_, i) => f.box(X + i * each + 0.5, H, 0, each - 1, h, d, color));
};
const backs = (X, w, count, H, h) => {
  const each = w / count;
  return [...Array(count)].flatMap((_, i) => f.box(X + i * each + 0.5, H, 26, each - 1, h, 5, '@couch'));
};
const THREE = [43, 101, 159];

function sofa({ X = 0, w = W, arm = 14, armH = 34, backH = 54, base = 6, count = 3, legColor, detail = () => [], pillows = true }) {
  const inner = w - 2 * arm, x0 = X + arm;
  return [
    legs(X, w, legColor, base),
    f.box(X, base, 0, arm, armH - base, 44, '@couch'),
    f.box(x0, base, 31, inner, backH - base, 13, '@couch'),
    backs(x0, inner, count, 20, backH - 25),
    f.box(x0, base, 0, inner, 13 - base, 31, '@couch', { top: '.2' }), f.front(x0, base, 0, inner, 13 - base, 'k.12'),
    cushions(x0, inner, count, 13, 7, 27),
    detail({ x0, inner }),
    pillows ? [pillow('pillowLeft', x0 + 1), pillow('pillowRight', x0 + inner - 27)] : [],
    f.box(X + w - arm, base, 0, arm, armH - base, 44, '@couch'),
  ];
}

export const couch = component({
  classic: { weight: 2, draw: () => [sofa({}), seats(...THREE)] },
  midCentury: () => [
    legs(0, W, '@wood', 12),
    f.box(8, 12, 32, W - 16, 42, 9, '@couch'), backs(10, W - 20, 3, 20, 30),
    f.box(4, 10, 0, W - 8, 4, 40, '@wood'), cushions(8, W - 16, 3, 14, 6, 27),
    pillow('pillowLeft', 14), pillow('pillowRight', W - 40),
    // Open wooden arms
    ...[0, W - 6].flatMap((X) => [f.box(X, 10, 36, 6, 24, 4, '@wood'), f.box(X, 10, 0, 6, 24, 4, '@wood'), f.box(X, 34, 0, 6, 4, 42, '@wood')]),
    seats(...THREE),
  ],
  chesterfield: () => [
    sofa({
      arm: 16, armH: 44, backH: 48, count: 3, pillows: false,
      detail: ({ x0, inner }) => [
        ...[27, 36].map((H, j) => rects('k.28', ...[...Array(11)].map((_, i) => { const [x, y] = f.p(x0 + 8 + i * 15 + (j ? 7 : 0), H, 26); return [x, y, 2.5, 2.5]; }).filter(([x]) => x < 40 + x0 + inner + 22))),
      ],
    }),
    f.box(-2, 38, -2, 19, 8, 47, '@couch'), f.box(W - 17, 38, -2, 19, 8, 47, '@couch'),
    ...[1, W - 14].map((X) => rects('k.2', ...[0, 1, 2].map((i) => { const [x, y] = f.p(X + 5, 14 + i * 8, 0); return [x, y, 3, 3]; }))),
    seats(...THREE),
  ],
  loveseat: () => [sofa({ X: 26, w: 150, count: 2, backH: 56, armH: 36 }), seats(70.5, 131.5)],
  modular: () => [
    f.shadow(-2, -3, W + 4, 48),
    ...[0, 1, 2].flatMap((i) => { const X = i * 67.5, w = 67; return [
      f.box(X, 2, 30, w, 42, 14, '@couch'), f.box(X, 2, 0, w, 10, 30, '@couch'), f.front(X, 2, 0, w, 10, 'k.08'), f.box(X + 1, 12, 0, w - 2, 8, 28, '@couch')]; }),
    pillow('pillowLeft', 4), pillow('pillowRight', W - 34), seats(35, 101, 168),
  ],
  channel: () => [
    legs(0, W, '#c9a24b', 6),
    f.box(4, 6, 34, W - 8, 50, 10, '@couch'),
    ...[...Array(12)].flatMap((_, i) => f.box(9 + i * 15.4, 18, 28, 14.6, i === 0 || i === 11 ? 32 : 42, 8, '@couch')),
    f.box(4, 6, 0, W - 8, 7, 34, '@couch', { top: '.2' }), f.front(4, 6, 0, W - 8, 7, 'k.12'), f.box(4, 13, 0, W - 8, 7, 30, '@couch'),
    pillow('pillowLeft', 12), pillow('pillowRight', W - 42), seats(...THREE),
  ],
  camelback: () => [
    legs(0, W, '@wood', 8),
    f.box(0, 8, 0, 12, 34, 42, '@couch'),
    f.box(12, 8, 30, W - 24, 36, 12, '@couch'), f.box(34, 44, 30, W - 68, 8, 12, '@couch'), f.box(62, 52, 30, W - 124, 7, 12, '@couch'),
    f.box(12, 8, 0, W - 24, 5, 30, '@couch'), f.front(12, 8, 0, W - 24, 5, 'k.12'), f.box(12, 13, 0, W - 24, 7, 28, '@couch'),
    pillow('pillowLeft', 14), pillow('pillowRight', W - 40),
    f.box(W - 12, 8, 0, 12, 34, 42, '@couch'), seats(...THREE),
  ],
  pallet: () => [
    f.shadow(-2, -3, W + 4, 48),
    f.box(0, 0, 40, W, 50, 4, '@wood'), rects('k.2', ...[14, 28].map((H) => { const [x, y] = f.p(0, H, 40); return [x, y - 24, W, 2]; })),
    ...[0, 6].flatMap((H) => [f.box(0, H, 0, W, 5, 40, '@wood')]), f.front(0, 5, 0, W, 1.5, 'k.35'),
    ...[0, 1, 2].flatMap((i) => f.box(3 + i * 65.5, 20, 30, 64.5, 24, 9, '@couch')),
    f.box(2, 11, 0, W - 4, 9, 32, '@couch'),
    pillow('pillowLeft', 8), pillow('pillowRight', W - 38), seats(...THREE),
  ],
  patchwork: () => [
    sofa({ pillows: false, detail: ({ x0, inner }) => [
      ...['@accent', '#f3c14b', '#6aa57a'].map((c, i) => f.front(x0 + i * 58 + 12, 25, 26, 14, 14, c + '/.75')),
      ...['#f3c14b', '#4a7fa8', '@accent'].flatMap((c, i) => [f.top(x0 + i * 58 + 26, 20, 4, 18, 14, c + '/.7')]),
    ] }),
    f.front(1, 14, 0, 11, 11, '@accent/.8'), f.front(W - 12, 12, 0, 10, 10, '#f3c14b/.8'), seats(...THREE),
  ],
  armchairs: () => [
    sofa({ X: 0, w: 84, count: 1, arm: 11, backH: 58, pillows: false }),
    sofa({ X: 118, w: 84, count: 1, arm: 11, backH: 58, pillows: false }),
    seats(42, 160),
  ],
});

// Pillows are 30 x 30, one alias per side.
const p = (...detail) => [frame(0, 26).box(0, 0, 0, 24, 21, 4, '@accent'), ...detail];
export const pillowLeft = component({
  solid: () => p(),
  striped: () => p(rects('w.55', [4, 5, 4, 21], [12, 5, 4, 21], [20, 5, 3, 21])),
  dotted: () => p(rects('w.65', [4, 9, 3, 3], [14, 9, 3, 3], [9, 14, 3, 3], [19, 14, 3, 3], [4, 19, 3, 3], [14, 19, 3, 3])),
  cross: () => p(rects('w.7', [10, 9, 4, 13], [5, 13.5, 14, 4])),
  mustard: () => [frame(0, 26).box(0, 0, 0, 24, 21, 4, '#f3c14b'), rects('w.4', [0, 12, 24, 3], [0, 18, 24, 3])],
  cream: () => [frame(0, 26).box(0, 0, 0, 24, 21, 4, '#f7efe0'), rects('@accent', [5, 10, 14, 2], [5, 14, 14, 2], [5, 18, 14, 2])],
}, { width: 30, height: 30, probability: 80 });
export const pillowRight = { extends: 'pillowLeft' };
