// Drawing primitives. They reproduce the projection and lighting of DiceBear's
// Voxel Art: front faces are flat, depth runs right and up at 0.8, tops get
// white at .38 and right-hand sides get black at .24.
export const SLOPE = 0.8;
export const SIZE = 320;

const n = (v) => String(Math.round(v * 100) / 100);

/** '@name' is a style color, 'k.2' / 'w.2' black / white with opacity, '#hex' or '#hex/.5' literal. */
export function fill(spec) {
  if (spec[0] === '@') {
    const [name, opacity] = spec.slice(1).split('/');
    return { fill: { type: 'color', name }, ...(opacity && { 'fill-opacity': opacity }) };
  }
  if (spec[0] === '#') {
    const [hex, opacity] = spec.split('/');
    return { fill: hex, ...(opacity && { 'fill-opacity': opacity }) };
  }
  return { fill: spec[0] === 'k' ? '#000000' : '#ffffff', 'fill-opacity': spec.slice(1) };
}

export const path = (d, color) => ({ name: 'path', type: 'element', attributes: { d, ...fill(color) } });
export const g = (attributes, ...children) => ({
  name: 'g', type: 'element', attributes, children: children.flat(Infinity),
});
export const at = (x, y, ...children) => g({ transform: `translate(${n(x)} ${n(y)})` }, ...children);
export const use = (name, x = 0, y = 0) => ({
  name, type: 'component', ...((x || y) && { attributes: { transform: `translate(${n(x)} ${n(y)})` } }),
});
export const animate = (name, duration, tracks, ...children) => ({
  name: 'g', type: 'element',
  animations: [{
    name, duration,
    tracks: Object.fromEntries(Object.entries(tracks).map(([track, frames]) => [
      track, { keyframes: frames.map(([time, value]) => ({ at: time, value })) },
    ])),
  }],
  children: children.flat(Infinity),
});
/** Clips its children to a rectangle; they are drawn in its local coordinates. */
export const clip = (x, y, w, h, ox, oy, ...children) => ({
  name: 'svg', type: 'element',
  attributes: { x: n(x), y: n(y), width: n(w), height: n(h), viewBox: `${n(ox)} ${n(oy)} ${n(w)} ${n(h)}` },
  children: children.flat(Infinity),
});

const R = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
/** Flat rectangles [x, y, w, h] in one color, merged into one path. */
export const rects = (color, ...list) => path(list.map((r) => R(...r)).join(''), color);
export const rect = (x, y, w, h, color) => rects(color, [x, y, w, h]);
export const poly = (color, ...points) => path(`M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z`, color);

/** Cuboid. (x, y) is the bottom left corner of the front face on screen. */
export function box(x, y, w, h, d, color, { top = '.38', side = '.24' } = {}) {
  const r = d * SLOPE;
  const t = y - h;
  const topFace = `M${n(x)} ${n(t)}h${n(w)}l${n(d)} ${n(-r)}h${n(-w)}z`;
  const sideFace = `M${n(x + w)} ${n(t)}l${n(d)} ${n(-r)}v${n(h)}l${n(-d)} ${n(r)}z`;
  return [
    path(R(x, t, w, h) + topFace + sideFace, color),
    path(topFace, `w${top}`),
    path(sideFace, `k${side}`),
  ];
}

/**
 * A local 3D frame whose origin sits at (ox, oy) on screen.
 * Calls take X (right), H (up), Z (away from the viewer), then the size.
 */
export function frame(ox, oy) {
  const p = (X, H, Z) => [ox + X + Z, oy - SLOPE * Z - H];
  return {
    p,
    box: (X, H, Z, w, h, d, color, options) => box(...p(X, H, Z), w, h, d, color, options),
    front: (X, H, Z, w, h, color) => { const [x, y] = p(X, H, Z); return rect(x, y - h, w, h, color); },
    side: (X, H, Z, d, h, color) => poly(color, p(X, H, Z), p(X, H, Z + d), p(X, H + h, Z + d), p(X, H + h, Z)),
    top: (X, H, Z, w, d, color) => poly(color, p(X, H, Z), p(X + w, H, Z), p(X + w, H, Z + d), p(X, H, Z + d)),
    shadow: (X, Z, w, d, o = '.12') => poly(`k${o}`, p(X, 0, Z), p(X + w, 0, Z), p(X + w, 0, Z + d), p(X, 0, Z + d)),
  };
}

/** Pixel art: rows of characters, one path per color. Spaces and dots stay empty. */
export function pixels(x, y, unit, rows, colors) {
  return Object.entries(colors).map(([char, color]) => {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== char) continue;
        let end = i;
        while (row[end + 1] === char) end++;
        list.push([x + i * unit, y + j * unit, (end - i + 1) * unit, unit]);
        i = end;
      }
    });
    return list.length ? rects(color, ...list) : [];
  });
}

// ---- Avatar slots ---------------------------------------------------------

/** Voxel Art avatars are 128 units wide and drawn at this scale in the room. */
export const AVATAR_SCALE = 0.8;
/**
 * Marker for a safe place: an empty group, so it draws nothing. Its transform
 * maps a 128 x 128 Voxel Art canvas into the room, so an avatar put inside the
 * group stands in the right place and on the right layer.
 * `cx` is where the body is centered and `feet` the line the shoes touch.
 * Markers must not sit inside a transformed group, because the helpers read only
 * their own transform. Rooms drawn at another `zoom` pass it here instead.
 */
export const slot = (kind, cx, feet, zoom = 1) => {
  const scale = AVATAR_SCALE * zoom;
  return g({
    class: `slot-${kind}`,
    transform: `translate(${n(cx * zoom - 62 * scale)} ${n(feet * zoom - 124.4 * scale)})scale(${n(scale)})`,
  });
};

export const component = (variants, { width = SIZE, height = SIZE, ...rest } = {}) => ({
  width, height, ...rest,
  variants: Object.fromEntries(Object.entries(variants).map(([name, v]) => {
    const { weight, draw } = typeof v === 'object' && v.draw ? v : { draw: v };
    return [name, { elements: [draw()].flat(Infinity), ...(weight !== undefined && { weight }) }];
  })),
});
