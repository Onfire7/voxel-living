# Voxel Living

A [DiceBear](https://www.dicebear.com) style that generates living rooms from a seed. It uses the same projection and shading as DiceBear's Voxel Art, and every room has places where Voxel Art avatars can sit or stand.

![Generated rooms with Voxel Art avatars](dist/preview-avatars.png)

`dist/voxel-living.json` is a normal DiceBear 11 style definition. `dist/demo.html` is a playground that opens without a server.

```js
import { Avatar, Style } from '@dicebear/core';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import livingRoom from './dist/voxel-living.json' with { type: 'json' };
import { getSlots, placeAvatars } from './src/index.mjs';

const room = new Avatar(new Style(livingRoom), { seed: 'Sunday' }).toString();
const people = new Style(voxelArt);
const avatars = ['Felix', 'Aneka'].map((seed) =>
  // An empty backgroundColor makes the avatar transparent.
  new Avatar(people, { seed, backgroundColor: [] }).toString());

const { svg, overflow } = placeAvatars(room, avatars);
```

## Safe places

A room has 2 or 3 seats, depending on the couch, and 1 or 2 standing places. The right standing place is there only when no pet, pouf or other item is on that spot.

- `getSlots(room)` lists them as `{ kind, x, y, width, height }`, seats first, each kind from left to right. The box is for the avatar's whole canvas, in the room's 320 x 320 units. Use it to place avatars in your own layer. A box may reach past the edge of the room.
- `placeAvatars(room, avatars)` puts them into the SVG. `null` leaves a place empty.

In the SVG, a place is an empty group: `<g class="slot-seat" transform="..."/>` or `slot-stand`. The transform maps the avatar's 128 x 128 canvas into the room, so any language can fill the group with an avatar.

`getSlots` assumes the room was made without the `scale`, `flip`, `rotate` or `translate` options. `placeAvatars` works with them, but the avatars are transformed together with the room.

## Options

All of DiceBear's usual options work, for example `couchVariant: 'chesterfield'`, `rugProbability: 0`, `couchColor: ['#4f7f6b']` or `animation: true`. The wall paint is `backgroundColor`.

## Changing the style

The definition is generated. Edit `src/parts/`, then run `npm run build` and `npm test`.

| File | Contents |
| --- | --- |
| `src/voxel.mjs` | Boxes, pixel art and slot markers |
| `src/parts/shell.mjs` | Wallpapers, floors, rugs |
| `src/parts/wall.mjs` | Windows and their views, art, shelves |
| `src/parts/couch.mjs` | Couches, seats, pillows |
| `src/parts/props.mjs` | Plants, side pieces, tables, floor items |
| `src/build.mjs` | Colors, layer order, metadata |

The artwork is released under CC0 1.0, like Voxel Art.
