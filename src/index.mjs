// Reads the safe places out of a rendered room and puts avatars into them.
// Works on the plain SVG string, so it needs neither a DOM nor DiceBear itself.

//
// This is the reference for the ports in other languages. When its behavior
// changes, run `npm run fixtures` and update every port until its tests pass.

const CANVAS = 128; // Voxel Art's canvas
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

// The optimizer may write the transform as translate + scale or as a matrix.
function placement(transform = '') {
  const args = (name) => transform.match(new RegExp(`${name}\\(([^)]*)\\)`))?.[1].match(/-?(?:\d+\.?\d*|\.\d+)/g)?.map(Number);
  const matrix = args('matrix');
  const [x = 0, y = 0] = matrix ? matrix.slice(4) : args('translate') ?? [];
  const scale = (matrix ?? args('scale'))?.[0] ?? 1;
  return { x, y, width: CANVAS * scale, height: CANVAS * scale };
}

// A marker is an empty group with the class slot-seat or slot-stand.
const markers = (roomSvg) => [...roomSvg.matchAll(/<g\s[^>]*\/>/g)].flatMap(({ 0: tag, index }) => {
  const kind = { 'slot-seat': 'seat', 'slot-stand': 'stand' }[attribute(tag, 'class')];
  return kind ? [{ start: index, end: index + tag.length, slot: { kind, ...placement(attribute(tag, 'transform')) } }] : [];
}).sort((a, b) => a.slot.kind.localeCompare(b.slot.kind) || a.slot.y - b.slot.y || a.slot.x - b.slot.x);

/**
 * Free places in a rendered room: seats first, then standing places. Each kind
 * goes row by row from the back, and from left to right. `x`, `y`, `width` and `height` are the box for the avatar's
 * whole canvas in the room's 320 x 320 units. It may reach past the edge.
 */
export const getSlots = (roomSvg) => markers(roomSvg).map(({ slot }) => slot);

function embed(svg) {
  const start = svg.indexOf('<svg');
  const end = start < 0 ? 0 : svg.indexOf('>', start) + 1;
  if (!end) throw new TypeError('Expected every avatar to be an SVG string.');
  const tag = svg.slice(start, end).replace(/\s(?:x|y|width|height)="[^"]*"/g, '')
    .replace('<svg', `<svg width="${CANVAS}" height="${CANVAS}"`);
  return tag + svg.slice(end);
}

/**
 * Puts avatars into a room and returns the combined SVG. Avatars fill the slots
 * in the order of `getSlots()`; `null` leaves one empty. Avatars that found no
 * slot come back in `overflow`.
 */
export function placeAvatars(roomSvg, avatars) {
  const free = markers(roomSvg);
  const filled = free
    .flatMap((marker, i) => (avatars[i] == null ? [] : [{ ...marker, content: embed(String(avatars[i])) }]))
    .sort((a, b) => b.start - a.start); // back to front, so positions stay valid
  let svg = roomSvg;
  for (const { end, content } of filled) {
    svg = `${svg.slice(0, end - 2)}>${content}</g>${svg.slice(end)}`;
  }
  return { svg, overflow: avatars.slice(free.length).filter((avatar) => avatar != null) };
}
