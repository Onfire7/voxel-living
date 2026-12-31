// The room sizes. Seeds always give the small one. The larger ones are chosen with
// the `roomVariant` option and show the same pieces from further away.
import { SIZE, component, g, slot, use } from './voxel.mjs';
import { wallTrim, FLOOR } from './parts/shell.mjs';
import { standLeft } from './parts/props.mjs';
import { ORIGIN, chaiseSeat, couchSeats } from './parts/lounge.mjs';

const small = () => [
  use('wallpaper'), ...wallTrim, use('window'), use('art'), use('shelf'),
  use('floor'), use('rug'), use('plant'), use('couch'), use('side'),
  use('table'), use('tableTop'), use('floorItem'), standLeft(),
];

/**
 * A room for a crowd. All positions are in the units of the small room, and the
 * whole width is SIZE / zoom of them. Rows are drawn from back to front, with the
 * markers between the zoomed groups.
 */
function crowd({ zoom, wall, couch, seats, at, behind = [], front, rug, decor, plant, side, table }) {
  const zoomed = (...parts) => g({ transform: `scale(${zoom})` }, ...parts);
  const place = (spots, kind = 'seat') => spots.map(({ x, y }) => slot(kind, x, y, zoom));
  const onCouch = ({ x, y }) => ({ x: x + at.x, y: y + at.y });
  return [
    // Walls and floor keep their scale, so that patterns stay readable.
    g({ transform: `translate(0 ${wall * zoom - FLOOR})` }, use('wallpaper'), ...wallTrim, use('floor')),
    zoomed(
      ...decor.map(([name, x, y]) => use(name, x, y)),
      g({ transform: `translate(${rug.x} ${rug.y})scale(${rug.scale})` }, use('rug')),
      use('plant', ...plant), side ? use('side', ...side) : [],
    ),
    ...place(behind, 'stand'),
    zoomed(use(couch, at.x - ORIGIN.x, at.y - ORIGIN.y)),
    ...place(couchSeats(seats).map(onCouch)),
    ...place([onCouch(chaiseSeat)]),
    zoomed(
      table ? [use('table', ...table), use('tableTop', ...table)] : [],
      ...front.map(({ x, y }, i) => use(`guestSeat${i + 1}`, x - 30, y - 51)),
    ),
    ...place(front),
  ];
}
const row = (count, from, step, y) => [...Array(count)].map((_, i) => ({ x: from + i * step, y }));

export const room = component({
  small,
  medium: { weight: 0, draw: () => crowd({
    zoom: 0.8, wall: 215, couch: 'sectionalCouch', seats: 4, at: { x: 38, y: 270 },
    front: row(5, 94, 65, 387),
    rug: { x: -36, y: -85, scale: 1.5 },
    decor: [['window', 6, 0], ['art', 46, 0], ['shelf', 58, 0]],
    plant: [22, -10], side: [88, -12],
  }) },
  large: { weight: 0, draw: () => crowd({
    zoom: 0.625, wall: 250, couch: 'longCouch', seats: 5, at: { x: 66, y: 342 },
    behind: row(5, 146, 58, 271),
    front: row(5, 84, 86, 498),
    rug: { x: -44, y: -113, scale: 1.9 },
    decor: [['window', 30, 14], ['shelf', -92, 14], ['art', 108, 14], ['shelf2', 114, 14], ['window', 372, 14]],
    plant: [62, 40], side: [196, 38], table: [130, 92],
  }) },
});
