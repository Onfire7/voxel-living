// Plants, side pieces, tables, and what lies on the floor.
import { component, frame, rects, box, pixels, animate, slot } from '../voxel.mjs';

const INK = '#3a3340';
const steam = (x, y) => animate('steam', 3, { translateY: [[0, 1], [100, -3]], opacity: [[0, 0], [30, 0.9], [100, 0]] }, rects('#ffffff/.7', [x, y - 5, 1.5, 3], [x + 2.5, y - 8, 1.5, 3]));
const sway = (...c) => animate('sway', 7, { translateX: [[0, 0], [50, 1.5], [100, 0]] }, ...c);

// ---- Left corner, behind the standing spot. Ground line y 238. -------------
const pf = frame(6, 238);
const pot = (w = 24, h = 20, X = 0) => [pf.shadow(X - 2, -2, w + 4, 20), pf.box(X, 0, 0, w, h, 16, '@pot'), pf.box(X - 1.5, h, -1.5, w + 3, 4, 19, '@pot'), pf.top(X + 1, h + 4, 1, w - 2, 14, '#4b3428')];
const leaf = (x, y, w, h, d = 4) => box(x, y, w, h, d, '@leaf');
export const plant = component({
  fig: () => [pot(), box(23, 208, 4, 60, 3, '#7a5638'), sway([[8, 176, 18, 14], [28, 182, 18, 14], [4, 156, 18, 16], [28, 162, 20, 16], [12, 140, 22, 16], [24, 146, 18, 14], [16, 124, 18, 14]].map((l) => leaf(...l, 5)))],
  snake: () => [pot(26, 18), [[8, 60], [14, 78], [20, 66], [26, 84], [32, 58]].flatMap(([x, h], i) => [box(x + 6, 212 - (i % 2) * 5, 5, h, 3, '@leaf'), rects('#f0e08a/.7', [x + 6, 212 - (i % 2) * 5 - h, 1.2, h]), rects('k.14', ...[...Array(5)].map((_, k) => [x + 7.2, 218 - h + k * 9, 3.8, 2]))])],
  monstera: () => [pot(), rects('#5f8a4e', [24, 160, 3, 48], [16, 176, 3, 32], [34, 172, 3, 36]), sway([[4, 176, 24, 20], [28, 174, 24, 20], [14, 154, 26, 22]].flatMap(([x, y, w, h]) => [leaf(x, y, w, h, 3), rects('k.2', [x + 4, y - h + 5, 2, 7], [x + w - 7, y - h + 6, 2, 7], [x + 4, y - 7, 2, 4]), rects('w.25', [x + w / 2 - 1, y - h, 1.5, h])]))],
  cactus: () => [pot(26, 16), box(20, 214, 13, 68, 9, '@leaf'), box(8, 184, 12, 7, 6, '@leaf'), box(8, 184, 7, 24, 6, '@leaf'), box(33, 176, 12, 7, 6, '@leaf'), box(39, 176, 7, 22, 6, '@leaf'), rects('w.45', ...[...Array(6)].flatMap((_, i) => [[23, 152 + i * 10, 1.5, 3], [29, 156 + i * 10, 1.5, 3]])), box(24, 146, 7, 5, 5, '#ff8fab')],
  palm: () => [pot(), box(22, 210, 5, 64, 4, '#9a7048'), sway(rects('@leaf', [6, 138, 40, 6], [0, 144, 12, 6], [-4, 150, 8, 12], [40, 144, 12, 6], [48, 150, 7, 12], [14, 128, 10, 10], [8, 122, 10, 8], [30, 126, 10, 12], [38, 120, 10, 8], [14, 144, 8, 14], [32, 144, 8, 16], [22, 132, 8, 12]), rects('w.25', [6, 138, 40, 2], [0, 144, 6, 2], [46, 144, 6, 2], [8, 122, 10, 2], [38, 120, 10, 2]), rects('k.15', [14, 152, 8, 6], [32, 152, 8, 8], [-4, 158, 8, 4], [48, 158, 7, 4]))],
  olive: () => [pot(22, 22), box(20, 204, 3, 50, 3, '#8a6a4c'), sway([[10, 166, 14, 8], [26, 170, 14, 8], [6, 152, 14, 9], [24, 154, 18, 9], [12, 140, 14, 8], [28, 140, 12, 8], [18, 130, 12, 8]].map((l) => leaf(...l, 4)), rects('#5b4a6b', [14, 162, 2.5, 3], [34, 166, 2.5, 3], [28, 149, 2.5, 3]))],
  pampas: () => [pf.shadow(0, -2, 24, 18), pf.box(2, 0, 0, 20, 34, 14, '@pot'), pf.box(6, 34, 3, 12, 6, 9, '@pot'), sway(rects('#b99a6b', [15, 150, 1.5, 44], [23, 140, 1.5, 54], [31, 152, 1.5, 42]), [[11, 160, 9, 26], [19, 148, 9, 30], [28, 162, 9, 24]].map((l) => box(...l, 3, '#ecd9b4')))],
}, { probability: 92 });

// ---- Right of the couch. Ground line y 240, x 262..312 --------------------
const sf = frame(260, 240);
const glow = (x, y, w, h) => animate('glow', 4, { opacity: [[0, 1], [50, 0.7], [100, 1]] }, rects('#ffe9a8/.2', [x - 10, y - 4, w + 20, h + 14], [x - 4, y - 10, w + 8, h + 26]));
const sideTable = (h = 32) => [sf.shadow(0, -2, 36, 28), ...[[2, 20], [28, 20], [2, 2], [28, 2]].flatMap(([X, Z]) => sf.box(X, 0, Z, 3, h, 3, '@wood')), sf.box(0, h, 0, 33, 4, 25, '@wood')];
export const side = component({
  floorLamp: () => [sf.shadow(4, 0, 26, 20), sf.box(6, 0, 2, 22, 3, 16, INK), box(284, 226, 2.5, 74, 2, INK), glow(266, 122, 40, 28), box(268, 152, 34, 26, 12, '#fff0c2'), rects('#ffffff/.4', [272, 130, 5, 18])],
  arcLamp: () => [sf.shadow(14, 0, 26, 20), sf.box(16, 0, 2, 22, 4, 16, INK), rects('#c9a24b', [296, 128, 3, 100], [270, 125, 29, 3], [270, 125, 3, 12]), glow(258, 136, 26, 18), box(258, 154, 26, 17, 8, '#c9a24b'), rects('#fff0c2', [260, 154, 22, 3])],
  tableLamp: () => [sideTable(), sf.box(11, 36, 7, 10, 14, 8, '@accent'), glow(270, 156, 26, 22), sf.box(4, 50, 3, 24, 19, 14, '#fff0c2')],
  recordPlayer: () => [sideTable(28), sf.box(3, 32, 3, 27, 9, 18, '@accent'), sf.top(7, 41, 5, 18, 14, INK), sf.top(13, 41, 9.5, 6, 5, '#f3c14b'), sf.box(24, 41, 15, 3, 3, 3, '#e8e4da')],
  bookcase: () => [
    sf.shadow(0, -2, 38, 26), sf.box(0, 0, 0, 36, 88, 22, '@wood'), ...[8, 35, 62].map((H) => sf.front(3, H, 0, 30, 22, 'k.35')),
    ...[[8, [['#d9604f', 17], ['#f3c14b', 14], ['#4a7fa8', 19], ['#fbf7ee', 15]]], [35, [['#6aa57a', 18], ['#8a5a83', 15]]], [62, [['@accent', 16], ['#fbf7ee', 19], ['#4a7fa8', 14], ['#f3c14b', 17], ['#d9604f', 15]]]].flatMap(([H, list]) => list.map(([c, h], i) => sf.front(4 + i * 5.5, H, 0, 5, h, c))),
    sf.front(20, 35, 0, 10, 8, '@pot'), sf.front(19, 43, 0, 12, 8, '@leaf'), sf.box(8, 88, 6, 12, 9, 8, '@pot'), ...[[8, 0, 5, 10], [14, 0, 6, 15]].flatMap(([X, , w, h]) => sf.box(X, 97, 8, w, h, 4, '@leaf')),
  ],
  aquarium: () => [
    sf.shadow(-4, -2, 44, 28), sf.box(-4, 0, 0, 40, 30, 24, '@wood'), sf.front(15.5, 3, 0, 1.5, 24, 'k.3'), sf.box(-3, 30, 1, 38, 28, 22, '#7fd0e6', { top: '.55', side: '.12' }), sf.front(-3, 30, 1, 38, 4, '#e9d6a4'), sf.front(1, 34, 1, 3, 13, '#4f9d69'), sf.front(28, 34, 1, 3, 17, '#4f9d69'), sf.front(5, 34, 1, 2, 7, '#4f9d69'),
    animate('swim', 6, { translateX: [[0, 0], [50, 8], [100, 0]] }, sf.front(9, 44, 1, 7, 4, '#ff8a3d'), sf.front(7, 45, 1, 2, 4, '#ff8a3d'), sf.front(16, 38, 1, 6, 3.5, '#f3d34b')),
  ],
  catTree: () => [
    sf.shadow(-2, -2, 40, 28), sf.box(0, 0, 0, 34, 5, 24, '@accent'), sf.box(20, 5, 10, 7, 60, 7, '#d9c39a'), rects('k.1', ...[...Array(11)].map((_, i) => [290, 167 + i * 5.4, 7, 1.5])), sf.box(0, 5, 3, 16, 24, 16, '@accent'), sf.front(4, 5, 3, 8, 14, 'k.45'), sf.box(6, 65, 3, 28, 5, 20, '@accent'),
    pixels(279, 144.5, 3, ['#...#..', '##.##..', '#o#o#..', '######.', '.######', '.######'], { '#': '#e39a4d', o: INK }), rects('w.25', [279, 144.5, 3, 3], [291, 144.5, 3, 3]),
  ],
  fireplace: () => [
    sf.shadow(-4, -2, 44, 24), sf.box(6, 60, 6, 22, 58, 12, INK), sf.box(0, 6, 0, 34, 54, 22, INK), sf.box(4, 0, 4, 4, 6, 4, INK), sf.box(26, 0, 2, 4, 6, 4, INK), sf.front(5, 16, 0, 24, 30, '#2a1c1c'), sf.front(8, 16, 0, 18, 4, '#7a4a2c'),
    animate('fire', 1.4, { opacity: [[0, 1], [35, 0.75], [60, 1], [80, 0.85], [100, 1]] }, sf.front(8, 20, 0, 18, 8, '#f2702f'), sf.front(10, 28, 0, 6, 7, '#f2702f'), sf.front(18, 28, 0, 6, 11, '#f2702f'), sf.front(12, 20, 0, 10, 8, '#ffc94d')),
  ],
  plantStand: () => [sideTable(24), sf.box(8, 28, 5, 17, 14, 13, '@pot'), ...[[2, 42, 6, 10, 16], [21, 44, 6, 11, 14], [10, 44, 5, 13, 24], [6, 58, 7, 8, 10], [20, 58, 7, 9, 12]].flatMap(([X, H, Z, w, h]) => sf.box(X, H, Z, w, h, 5, '@leaf'))],
}, { probability: 94 });

// ---- Coffee table. Top surface: height 22, front edge y 280, back y 256. ---
const T = frame(96, 302);
export const table = component({
  wood: () => [T.shadow(-2, -2, 92, 34), ...[[3, 24], [81, 24], [3, 2], [81, 2]].flatMap(([X, Z]) => T.box(X, 0, Z, 4, 18, 4, '@wood')), T.box(0, 18, 0, 88, 4, 30, '@wood')],
  slab: () => [T.shadow(-2, -2, 92, 34), T.box(6, 0, 2, 10, 17, 26, '@wood'), T.box(72, 0, 2, 10, 17, 26, '@wood'), T.box(0, 17, 0, 88, 5, 30, '@wood')],
  shelf: () => [T.shadow(-2, -2, 92, 34), T.box(3, 0, 25, 4, 18, 4, '@wood'), T.box(81, 0, 25, 4, 18, 4, '@wood'), T.box(3, 5, 2, 82, 3, 27, '@wood'), T.box(14, 8, 6, 22, 3, 14, '#4a7fa8'), T.box(16, 11, 7, 18, 3, 12, '#f7efe0'), T.box(54, 8, 6, 18, 7, 12, '@accent'), T.box(3, 0, 2, 4, 18, 4, '@wood'), T.box(81, 0, 2, 4, 18, 4, '@wood'), T.box(0, 18, 0, 88, 4, 30, '@wood')],
  glass: () => [T.shadow(-2, -2, 92, 34, '.08'), ...[[1, 26], [84, 26], [1, 1], [84, 1]].flatMap(([X, Z]) => T.box(X, 0, Z, 3, 19, 3, '#c9a24b')), T.box(0, 19, 0, 88, 3, 30, '#cfe9ee', { top: '.5', side: '.15' }), T.top(12, 22, 4, 10, 22, 'w.45'), T.top(26, 22, 4, 4, 22, 'w.45')],
  trunk: () => [T.shadow(-2, -2, 92, 34), T.box(0, 0, 0, 88, 22, 30, '@wood'), ...[10, 72].flatMap((X) => [T.front(X, 0, 0, 6, 22, '#c9a24b'), T.top(X, 22, 0, 6, 30, '#c9a24b/.8')]), T.front(0, 14, 0, 88, 1.5, 'k.3'), T.front(40, 10, 0, 8, 8, '#c9a24b')],
  ottoman: () => [T.shadow(-2, -2, 92, 34), ...[[4, 24], [80, 24], [4, 2], [80, 2]].flatMap(([X, Z]) => T.box(X, 0, Z, 4, 5, 4, '@wood')), T.box(0, 5, 0, 88, 17, 30, '@accent'), T.front(0, 12, 0, 88, 1.5, 'k.18'), ...[14, 34, 54, 74].flatMap((X) => [T.top(X, 22, 8, 3, 3, 'k.2'), T.top(X, 22, 20, 3, 3, 'k.2')])],
  drawers: () => [T.shadow(-2, -2, 92, 34), ...[[3, 24], [81, 24], [3, 2], [81, 2]].flatMap(([X, Z]) => T.box(X, 0, Z, 4, 6, 4, '@wood')), T.box(0, 6, 0, 88, 16, 30, '@wood'), T.front(3, 9, 0, 40, 10, 'w.3'), T.front(45, 9, 0, 40, 10, 'w.3'), T.front(20, 13, 0, 6, 2, INK), T.front(62, 13, 0, 6, 2, INK)],
});

// Items stand on the table top and stay below y 239, under the seated feet.
const t = frame(96, 280);
const mug = (X, Z, c = '#f7efe0') => [t.box(X, 0, Z, 6, 6, 5, c), t.top(X + 1, 6, 1 + Z, 4, 3, '#6b432c'), steam(...t.p(X + 3, 8, Z + 2))];
const stack = (X, Z) => [t.box(X, 0, Z, 24, 3.5, 14, '#4a7fa8'), t.box(X + 2, 3.5, Z + 1, 20, 3.5, 12, '#f3c14b'), t.box(X + 1, 7, Z + 1, 18, 3, 11, '@accent')];
export const tableTop = component({
  books: () => [stack(10, 8), mug(60, 10)],
  flowers: () => [t.box(38, 0, 11, 9, 10, 7, '@pot'), rects('@leaf', [148, 250, 2, 12], [152, 248, 2, 14], [144, 254, 3, 5]), rects('#ff8fab', [142, 246, 6, 6]), rects('#ffffff', [147, 242, 6, 6]), rects('#f3c14b', [152.5, 245, 6, 6], [149, 244, 2, 2]), stack(6, 8), mug(68, 8)],
  laptop: () => [t.box(30, 0, 6, 30, 2, 16, '#b9bec8'), t.top(33, 2, 11, 24, 8, 'k.3'), t.box(30, 2, 21, 30, 17, 1.5, '#b9bec8'), t.front(32, 4, 21, 26, 13, '#33405e'), t.front(34, 12, 21, 12, 2, '#7fd0e6'), t.front(34, 8, 21, 18, 2, '#f3c14b'), mug(70, 6)],
  games: () => [t.box(8, 0, 8, 26, 6, 14, INK), t.front(11, 2, 8, 6, 1.5, '#6ee7a0'), t.box(46, 0, 5, 15, 4, 7, '#f7efe0'), t.box(66, 0, 12, 15, 4, 7, '@accent'), t.top(49, 4, 7, 3, 3, INK), t.top(55, 4, 7, 3, 3, '#d9604f'), t.top(69, 4, 14, 3, 3, INK)],
  pizza: () => [t.box(22, 0, 3, 38, 2.5, 23, '#e6cfa5'), t.top(26, 2.5, 5.5, 30, 18, '#d79a4e'), t.top(28.5, 2.5, 7, 25, 15, '#f6cf65'), ...[[31, 9], [39, 8], [47, 10], [34, 16], [43, 16]].map(([X, Z]) => t.top(X, 2.5, Z, 4, 3.5, '#c8412f')), mug(70, 8, '@accent')],
  teaSet: () => [t.box(16, 0, 4, 48, 2, 21, '@accent'), t.box(24, 2, 10, 14, 11, 9, '#f7efe0'), t.box(28, 13, 13, 5, 2.5, 3, '#c9a24b'), t.box(38, 7, 13, 5, 2.5, 3, '#f7efe0'), steam(...t.p(42, 11, 14)), t.box(48, 2, 7, 6, 5, 5, '#f7efe0'), t.box(52, 2, 16, 6, 5, 5, '#f7efe0')],
  fruit: () => [t.box(28, 0, 8, 26, 6, 14, '@pot'), t.box(31, 6, 14, 7, 6, 5, '#d9604f'), t.box(39, 6, 14, 7, 7, 5, '#f39c3d'), t.box(46, 6, 13, 6, 5, 5, '#8dbb4f'), t.box(35, 6, 9, 7, 5, 4, '#f3d34b'), t.box(43, 6, 9, 7, 5, 4, '#d9604f'), t.box(64, 0, 8, 16, 2, 12, '#f7efe0')],
  candles: () => [t.box(26, 0, 6, 36, 2, 16, '#f7efe0'), ...[[31, 9, 9], [41, 12, 14], [51, 9, 7]].flatMap(([X, Z, h]) => [t.box(X, 2, Z, 6, h, 5, '@accent', { top: '.5' }), animate('fire', 1.4, { opacity: [[0, 1], [35, 0.75], [60, 1], [80, 0.85], [100, 1]] }, t.front(X + 3, h + 3, Z + 2, 2, 4, '#ffb43d'))])],
  chess: () => [t.box(26, 0, 4, 32, 2.5, 22, '#f0dcb4'), ...[0, 1, 2, 3].flatMap((j) => [0, 1, 2, 3].filter((i) => (i + j) % 2).map((i) => t.top(26 + i * 8, 2.5, 4 + j * 5.5, 8, 5.5, '#7a4a2c'))), ...[[29, 21, INK, 7], [45, 21, INK, 9], [36, 16, INK, 5], [30, 6, '#ffffff', 5], [39, 6, '#ffffff', 9], [49, 7, '#ffffff', 6]].flatMap(([X, Z, c, h]) => t.box(X, 2.5, Z, 3, h, 2.5, c)), mug(70, 8)],
}, { probability: 92 });

// ---- Floor right front. Ground line y 308. The empty variants keep the spot free. --
export const STAND_FEET = 308;
const r = frame(238, 308);
const stand = () => slot('stand', 278, STAND_FEET);
const PET = {
  cat: [
    '#...#.......', '##.##.......', '#####.....##', '#o#o#......#', '##p##......#', '.##########.', '.##########.', '.#########..', '.##.##.##...'],
  dog: [
    '.####.......', 'd####d....#.', 'd#o#od....#.', 'd#####...##.', '.#nn######..', '..########..', '..########..', '..##..###...', '..##...##...'],
};
const pet = (rows, colors, unit = 4) => [r.shadow(8, -1, 40, 10), pixels(246, 308 - rows.length * unit, unit, rows, colors)];
export const floorItem = component({
  empty: { weight: 5, draw: stand },
  pouf: () => [r.shadow(-2, -2, 48, 30), r.box(0, 0, 0, 42, 20, 28, '@accent'), r.front(0, 9, 0, 42, 2, 'k.15'), r.top(17, 20, 10, 8, 7, 'k.15')],
  cat: () => pet(PET.cat, { '#': '#6b6675', o: '#ffe08a', p: '#ff9fb0' }),
  gingerCat: () => pet(PET.cat, { '#': '#e39a4d', o: INK, p: '#ff9fb0' }),
  dog: () => pet(PET.dog, { '#': '#d9ab73', d: '#8a5a38', o: INK, n: INK }),
  basket: () => [r.shadow(0, -2, 38, 26), r.box(2, 0, 0, 34, 20, 22, '#c99c5f'), rects('k.12', ...[4, 9, 14].map((H) => [240, 308 - H - 2, 34, 2])), r.box(6, 20, 5, 13, 9, 11, '@accent'), r.box(20, 20, 6, 11, 7, 10, '#f7efe0')],
  bookStack: () => [r.shadow(0, -2, 42, 24), r.box(2, 0, 0, 38, 6, 20, '#d9604f'), r.box(5, 6, 1, 32, 5, 18, '#f7efe0'), r.box(2, 11, 0, 36, 6, 19, '#4a7fa8'), r.box(7, 17, 2, 28, 5, 15, '#f3c14b')],
  toyBlocks: () => [r.shadow(0, -2, 50, 22), r.box(18, 0, 10, 15, 15, 12, '#4a7fa8'), r.box(0, 0, 0, 15, 15, 12, '#d9604f'), r.box(24, 0, -2, 15, 15, 12, '#f3c14b'), r.box(12, 15, 5, 15, 15, 12, '#6aa57a'), r.front(5, 5, 0, 5, 5, 'w.7'), r.front(29, 5, -2, 5, 5, 'w.7')],
  floorCushion: () => [r.shadow(-2, -2, 50, 32), r.box(0, 0, 0, 44, 8, 30, '@couch'), r.box(3, 8, 2, 38, 7, 26, '@accent')],
});
export const standLeft = () => slot('stand', 42, STAND_FEET);
