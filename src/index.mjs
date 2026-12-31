// Reads the safe places out of a rendered room and puts avatars into them.
// Works on the plain SVG string, so it needs neither a DOM nor DiceBear itself.

const CANVAS = 128; // Voxel Art's canvas
const MARKER = /<g\b(?=[^>]*\bclass="slot-(seat|stand)")[^>]*\btransform="([^"]+)"[^>]*\/>/g;

// The optimizer may write the transform as translate + scale or as a matrix.
function placement(transform) {
  const args = (name) => transform.match(new RegExp(`${name}\\(([^)]*)\\)`))?.[1].match(/-?(?:\d+\.?\d*|\.\d+)/g)?.map(Number);
  const matrix = args('matrix');
  const [x, y = 0] = matrix ? matrix.slice(4) : args('translate') ?? [0, 0];
  const scale = matrix ? matrix[0] : args('scale')?.[0] ?? 1;
  return { x, y, width: CANVAS * scale, height: CANVAS * scale };
}

const markers = (roomSvg) => [...roomSvg.matchAll(MARKER)]
  .map(([tag, kind, transform]) => ({ tag, slot: { kind, ...placement(transform) } }))
  .sort((a, b) => a.slot.kind.localeCompare(b.slot.kind) || a.slot.x - b.slot.x);

/**
 * Free places in a rendered room: seats first, then standing places, each from
 * left to right. `x`, `y`, `width` and `height` are the box for the avatar's
 * whole canvas in the room's 320 x 320 units. It may reach past the edge.
 */
export const getSlots = (roomSvg) => markers(roomSvg).map(({ slot }) => slot);

function embed(svg) {
  const start = svg.indexOf('<svg');
  if (start < 0) throw new TypeError('Expected every avatar to be an SVG string.');
  const end = svg.indexOf('>', start) + 1;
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
  let svg = roomSvg;
  free.forEach(({ tag }, i) => {
    if (avatars[i] == null) return;
    const content = embed(String(avatars[i]));
    svg = svg.replace(tag, () => `${tag.slice(0, -2)}>${content}</g>`);
  });
  return { svg, overflow: avatars.slice(free.length) };
}
