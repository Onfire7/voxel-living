import { Avatar, Style } from '@dicebear/core/lite';
import voxelArt from '@dicebear/styles/voxel-art.json';
import definition from '../dist/voxel-living.json';
import { getSlots, placeAvatars } from './index.mjs';

const room = new Style(definition);
const people = new Style(voxelArt);
const $ = (id) => document.getElementById(id);
const picks = {};

for (const [name, { variants }] of Object.entries(definition.components)) {
  if (!variants || name.startsWith('pillow')) continue;
  const label = document.createElement('label');
  const select = document.createElement('select');
  select.append(new Option(name === 'room' ? 'fits everyone' : 'from seed', ''), ...Object.keys(variants).map((v) => new Option(v.replace(/([A-Z])/g, ' $1').toLowerCase(), v)));
  select.onchange = () => { picks[name] = select.value; draw(); };
  label.append(name.replace(/([A-Z])/g, ' $1').toLowerCase(), select);
  $('variants').append(label);
}

const seeds = () => $('people').value.split('\n').map((s) => s.trim()).filter(Boolean);
function render(seed, options = {}) {
  const animation = $('animation').checked;
  const avatars = seeds().map((s) => new Avatar(people, { seed: s, backgroundColor: [], animation }).toString());
  let result;
  for (const roomVariant of options.roomVariant ? [options.roomVariant] : ['small', 'medium', 'large']) {
    const empty = new Avatar(room, { seed, animation, ...options, roomVariant }).toString();
    result = { ...placeAvatars(empty, avatars), slots: getSlots(empty) };
    if (!result.overflow.length) break;
  }
  return result;
}

function draw() {
  const options = {};
  for (const [name, variant] of Object.entries(picks)) {
    if (variant) Object.assign(options, { [`${name}Variant`]: variant, [`${name}Probability`]: 100 });
  }
  const { svg, slots, overflow } = render($('seed').value, options);
  $('room').innerHTML = svg;
  $('count').textContent = `${slots.length} safe places here` + (overflow.length ? `, ${overflow.length} left out` : '');
  if ($('outline').checked) {
    $('room').firstElementChild.insertAdjacentHTML('beforeend', slots.map((s) =>
      `<rect x="${s.x + s.width * 0.14}" y="${s.y + s.height * 0.06}" width="${s.width * 0.76}" height="${s.height * 0.92}" fill="none" stroke="${s.kind === 'seat' ? '#e6217a' : '#1667d9'}" stroke-width="1.5" stroke-dasharray="4 3"/>`).join(''));
  }
}

function drawMore() {
  $('more').replaceChildren(...Array.from({ length: 16 }, () => {
    const seed = Math.random().toString(36).slice(2, 9);
    const button = document.createElement('button');
    button.type = 'button';
    button.ariaLabel = `Use room ${seed}`;
    button.innerHTML = render(seed).svg;
    button.onclick = () => { $('seed').value = seed; draw(); scrollTo({ top: 0, behavior: 'smooth' }); };
    return button;
  }));
}

$('seed').oninput = $('outline').onchange = draw;
$('people').oninput = draw;
$('animation').onchange = draw;
$('shuffle').onclick = () => { $('seed').value = Math.random().toString(36).slice(2, 9); draw(); drawMore(); };
$('save').onclick = () => {
  const url = URL.createObjectURL(new Blob([$('room').innerHTML], { type: 'image/svg+xml' }));
  Object.assign(document.createElement('a'), { href: url, download: 'voxel-living.svg' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
draw();
drawMore();
