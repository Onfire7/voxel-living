// Writes the cases every port has to reproduce byte for byte.
import { readFileSync, writeFileSync } from 'node:fs';
import { Avatar, Style } from '@dicebear/core';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import { getSlots, placeAvatars } from '../src/index.mjs';

const room = new Style(JSON.parse(readFileSync(new URL('../dist/voxel-living.json', import.meta.url))));
const people = new Style(voxelArt);
const render = (seed, options) => new Avatar(room, { seed, ...options }).toString();
const person = (seed) => new Avatar(people, { seed, backgroundColor: [] }).toString();

const seat = (x, y = 5) => `<g class="slot-seat" transform="matrix(.8 0 0 .8 ${x} ${y})"/>`;
const stand = (x) => `<g class="slot-stand" transform="translate(${x} 9)scale(.5)"/>`;
const avatar = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><text>${id}</text></svg>`;
const wrap = (content) => `<svg viewBox="0 0 320 320">${content}</svg>`;

const inputs = {
  'real room': [render('Sunday'), ['Felix', 'Aneka', 'Zoe'].map(person)],
  'large room, partly filled': [render('Sunday', { roomVariant: 'large' }), ['a', 'b', null, 'c', 'd', 'e', 'f', 'g'].map((id) => id && avatar(id))],
  'rows go from back to front': [wrap(seat(5, 90) + seat(200, 10) + seat(100, 10) + seat(1, 40)), ['a', 'b', 'c', 'd'].map(avatar)],
  'no slots': [wrap('<g/><g class="x"/>'), [avatar('a'), null]],
  'seats come first, then left to right': [wrap(stand(200) + seat(90) + stand(-7.6) + seat(39.4)), ['a', 'b', 'c', 'd'].map(avatar)],
  'null leaves a slot empty': [wrap(seat(1) + seat(2) + seat(3)), [null, avatar('b')]],
  'overflow drops null': [wrap(seat(1)), [avatar('a'), avatar('b'), null, avatar('c')]],
  'no avatars': [wrap(seat(1)), []],
  'root size is replaced, everything else stays': [wrap(seat(1)), ['<?xml version="1.0"?>\n<svg width="64" height="64" x="1" y="2" stroke-width="3" viewBox="0 0 128 128"><rect width="5" height="6"/></svg>']],
  'transform forms': [wrap([
    '<g transform="translate(1,-2) scale(.25)" class="slot-seat"/>', '<g class="slot-seat" transform="translate(2)"/>',
    '<g class="slot-seat" transform="matrix(0.5,0,0,0.5,3.25,-4)"/>', '<g class="slot-seat" transform="matrix(.5 0 0 .5 4-6)"/>', '<g class="slot-stand"/>',
  ].join('')), []],
  'only empty groups with the exact class count': [wrap('<g class="slot-seat" transform="translate(1 1)"><path/></g><g class="slot-seats" transform="translate(2 2)"/><g data-class="slot-seat"/><gx class="slot-seat"/>'), [avatar('a')]],
  'text outside ASCII': [wrap(`<title>Wohnzimmer für Zoë 🛋️ 居間</title>${seat(1)}<text>é🐈</text>${stand(2)}`), [avatar('Jürgen 🐶'), avatar('李')]],
  'replacement syntax is plain text': [wrap(seat(1) + seat(2)), [avatar('$1 $& $0 ${0} \\1 \\0 {0} %s'), avatar('$$')]],
};
const cases = Object.entries(inputs).map(([name, [roomSvg, avatars]]) => ({
  name, room: roomSvg, avatars, slots: getSlots(roomSvg), ...placeAvatars(roomSvg, avatars),
}));
const invalid = ['not an svg', '<svg width="1"', ''];
writeFileSync(new URL('./fixtures.json', import.meta.url), JSON.stringify({ cases, invalid }, null, 1) + '\n');
