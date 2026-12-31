// Furniture that only the larger rooms use: long L-shaped couches and seats for the front row.
import { component, frame, rects, use } from '../voxel.mjs';

// The couch front is on y 110 and starts at x 60. The chaise reaches 50 further to the front.
export const ORIGIN = { x: 60, y: 110 };
export const SEAT = 58;
export const CHAISE = 50;
const ARM = 14;
const f = frame(ORIGIN.x, ORIGIN.y);

/** Seat centers, relative to the couch origin. */
export const chaiseSeat = { x: ARM + SEAT / 2 - CHAISE + 6, y: CHAISE * 0.8 - 8 };
export const couchSeats = (count) => [...Array(count)].map((_, i) => ({ x: ARM + SEAT * (i + 1.5) + 6, y: -8 }));

function sectional(count, { base = 6, arm = 34, back = 54, backs = count + 1, detail = () => [], foot = '@wood', plinth = false }) {
  const inner = SEAT * (count + 1), right = ARM + inner;
  const each = inner / backs;
  const leg = (X, Z) => (plinth ? [] : f.box(X, 0, Z, 4, base, 4, foot));
  return [
    f.shadow(-2, -3, right + ARM + 4, 47), f.shadow(ARM - 2, -CHAISE - 3, SEAT + 4, CHAISE),
    leg(4, 38), leg(right + 6, 38), leg(4, 1),
    plinth ? f.box(2, 0, 2, right + ARM - 4, base, 40, foot) : [],
    arm ? f.box(0, base, 0, ARM, arm - base, 44, '@couch') : [],
    f.box(ARM, base, 31, inner, back - base, 13, '@couch'),
    [...Array(backs)].map((_, i) => f.box(ARM + i * each + 0.5, 20, 26, each - 1, back - 25, 5, '@couch')),
    f.box(ARM + SEAT, base, 0, SEAT * count, 13 - base, 31, '@couch', { top: '.2' }), f.front(ARM + SEAT, base, 0, SEAT * count, 13 - base, 'k.12'),
    [...Array(count)].map((_, i) => f.box(ARM + SEAT * (i + 1) + 0.5, 13, 0, SEAT - 1, 7, 27, '@couch')),
    detail({ right, inner }),
    use('pillowLeft', ...pillow(ARM + 2)), use('pillowRight', ...pillow(right - 27)),
    leg(ARM + 3, 1 - CHAISE), leg(ARM + SEAT - 7, 1 - CHAISE),
    plinth ? f.box(ARM + 2, 0, 2 - CHAISE, SEAT - 4, base, CHAISE, foot) : [],
    f.box(ARM, base, -CHAISE, SEAT, 13 - base, CHAISE + 26, '@couch'), f.front(ARM, base, -CHAISE, SEAT, 13 - base, 'k.12'),
    f.box(ARM, 13, -CHAISE, SEAT, 7, CHAISE + 26, '@couch'),
    arm ? f.box(right, base, 0, ARM, arm - base, 44, '@couch') : f.box(right, base, 0, ARM, 20 - base, 44, '@couch'),
    leg(right + 6, 1),
  ];
}
const pillow = (X) => { const [x, y] = f.p(X, 20, 22); return [x, y - 26]; };

const styles = {
  classic: {},
  tufted: {
    arm: 42, back: 50, foot: '#c9a24b',
    detail: ({ inner }) => [27, 36].map((H, j) => rects('k.28', ...[...Array(Math.floor(inner / 15) - 1)].map((_, i) => {
      const [x, y] = f.p(ARM + 8 + i * 15 + j * 7, H, 26);
      return [x, y, 2.5, 2.5];
    }))),
  },
  channel: { back: 56, backs: 18, foot: '#c9a24b' },
  modular: { base: 3, arm: 0, back: 46, plinth: true, foot: '#3a3340' },
  platform: { base: 6, arm: 24, back: 52, plinth: true },
};
const couches = (count) => component(
  Object.fromEntries(Object.entries(styles).map(([name, style]) => [name, () => sectional(count, style)])),
  { width: 560, height: 170 },
);
export const sectionalCouch = couches(4);
export const longCouch = couches(5);

// Front row seats are 60 x 60. The front bottom edge is centered on (24, 54).
const s = frame(0, 54);
const seatAt = (...parts) => [s.shadow(-3, -2, 54, 32), ...parts];
export const guestSeat = component({
  pouf: () => seatAt(s.box(-2, 0, 0, 52, 20, 28, '@accent'), s.front(-2, 9, 0, 52, 2, 'k.15')),
  cushions: () => seatAt(s.box(-3, 0, 0, 54, 10, 30, '@couch'), s.box(-1, 10, 1, 50, 9, 28, '@accent')),
  stool: () => seatAt(...[[1, 22], [43, 22], [1, 2], [43, 2]].flatMap(([X, Z]) => s.box(X, 0, Z, 4, 14, 4, '@wood')), s.box(-2, 14, 0, 52, 6, 28, '@accent')),
  crate: () => seatAt(s.box(-1, 0, 0, 50, 17, 28, '#c99c5f'), rects('k.2', [-1, 42, 50, 1.5], [-1, 47.5, 50, 1.5]), s.box(1, 17, 1, 46, 4, 26, '#f7efe0')),
  chair: () => seatAt(
    ...[[1, 26], [43, 26], [1, 2], [43, 2]].flatMap(([X, Z]) => s.box(X, 0, Z, 4, 8, 4, '@wood')),
    s.box(-2, 8, 24, 52, 34, 8, '@couch'), s.box(-2, 8, 0, 52, 12, 24, '@couch'),
  ),
}, { width: 60, height: 60 });
