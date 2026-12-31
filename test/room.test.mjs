import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Avatar, Style } from '@dicebear/core';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import { getSlots, placeAvatars } from '../src/index.mjs';

const definition = JSON.parse(readFileSync(new URL('../dist/voxel-living.json', import.meta.url)));
const room = new Style(definition); // throws when the definition breaks the schema
const people = new Style(voxelArt);
const render = (options) => new Avatar(room, options).toString();
const person = (seed) => new Avatar(people, { seed, backgroundColor: [] }).toString();

test('the same seed gives the same room, other seeds give others', () => {
  assert.equal(render({ seed: 'a' }), render({ seed: 'a' }));
  const rooms = new Set(Array.from({ length: 200 }, (_, i) => render({ seed: `s${i}` })));
  assert.equal(rooms.size, 200);
});

test('every variant renders', () => {
  for (const [name, { variants = {} }] of Object.entries(definition.components)) {
    for (const variant of Object.keys(variants)) {
      const roomVariant = { sectionalCouch: 'medium', longCouch: 'large', guestSeat1: 'large' }[name] ?? 'small';
      const svg = render({ seed: 'x', roomVariant, couchVariant: 'classic', windowProbability: 100, [`${name}Variant`]: variant, [`${name}Probability`]: 100 });
      assert.match(svg, new RegExp(`id="${name}-${variant}-`), `${name}/${variant}`);
      assert.doesNotMatch(svg, /NaN|undefined/, `${name}/${variant}`);
    }
  }
});

test('every couch has its seats, far enough apart', () => {
  const expected = { loveseat: 2, armchairs: 2 };
  for (const couchVariant of Object.keys(definition.components.couch.variants)) {
    const seats = getSlots(render({ seed: 'x', couchVariant })).filter((s) => s.kind === 'seat');
    assert.equal(seats.length, expected[couchVariant] ?? 3, couchVariant);
    seats.slice(1).forEach((s, i) => assert.ok(s.x - seats[i].x >= 58, couchVariant));
  }
});

test('larger rooms have a fixed number of places and seeds never pick them', () => {
  const count = (roomVariant, seed) => getSlots(render({ seed, ...(roomVariant && { roomVariant }) })).length;
  for (let i = 0; i < 50; i++) {
    assert.equal(count('medium', `s${i}`), 10);
    assert.equal(count('large', `s${i}`), 16);
    assert.ok(count(null, `s${i}`) <= 5);
  }
});

test('the right standing place exists only when nothing is on the floor there', () => {
  const standing = (floorItemVariant) => getSlots(render({ seed: 'x', floorItemVariant })).filter((s) => s.kind === 'stand').length;
  assert.equal(standing('empty'), 2);
  assert.equal(standing('cat'), 1);
});

test('avatars fill slots, null skips one, the rest overflows', () => {
  const svg = render({ seed: 'x', couchVariant: 'classic', floorItemVariant: 'cat' });
  const avatars = ['a', 'b', 'c', 'd', 'e', 'f'].map(person);
  const result = placeAvatars(svg, [avatars[0], null, ...avatars.slice(1)]);
  assert.equal(result.svg.match(/<svg width="128" height="128"/g).length, 3);
  assert.equal(getSlots(result.svg).length, 1);
  assert.deepEqual(result.overflow, avatars.slice(3));
  assert.throws(() => placeAvatars(svg, ['not an svg']), TypeError);
});

const { cases, invalid } = JSON.parse(readFileSync(new URL('./fixtures.json', import.meta.url)));
for (const { name, room: svg, avatars, slots, svg: expected, overflow } of cases) {
  test(`fixture: ${name}`, () => {
    assert.deepEqual(getSlots(svg), slots);
    assert.deepEqual(placeAvatars(svg, avatars), { svg: expected, overflow });
  });
}

test('invalid avatars are rejected', () => {
  for (const avatar of invalid) assert.throws(() => placeAvatars(cases[0].room, [avatar]), TypeError);
});

test('the Dart copy of the definition is current', () => {
  const dart = readFileSync(new URL('../lib/src/definition.dart', import.meta.url), 'utf8');
  assert.deepEqual(JSON.parse(dart.split("r'''")[1].split("'''")[0]), definition);
});
