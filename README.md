# Voxel Living

A [DiceBear](https://www.dicebear.com) style that generates living rooms from a seed. It uses the same projection and shading as DiceBear's Voxel Art, and every room has places where Voxel Art avatars can sit or stand.

![Generated rooms with Voxel Art avatars](dist/preview-avatars.png)

`dist/voxel-living.json` is a normal DiceBear 11 style definition. `dist/demo.html` is a playground that opens without a server.

## Usage

DiceBear renders the room and the avatars. A small helper then puts the avatars into the room. It is available for every language DiceBear supports, and each package includes the style definition.

```bash
npm install github:Onfire7/voxel-living @dicebear/core @dicebear/styles
```

```js
import { Avatar, Style } from '@dicebear/core';
import voxelArt from '@dicebear/styles/voxel-art.json' with { type: 'json' };
import voxelLiving from 'voxel-living/definition.json' with { type: 'json' };
import { placeAvatars } from 'voxel-living';

const people = new Style(voxelArt);
const room = new Avatar(new Style(voxelLiving), { seed: 'Sunday' }).toString();
const avatars = ['Felix', 'Aneka'].map((seed) =>
  // An empty backgroundColor makes the avatar transparent.
  new Avatar(people, { seed, backgroundColor: [] }).toString());

const { svg } = placeAvatars(room, avatars);
```

<details>
<summary>PHP</summary>

Composer needs to know the repository first:

```bash
composer config repositories.voxel-living vcs https://github.com/Onfire7/voxel-living
composer require onfire7/voxel-living:dev-main dicebear/core dicebear/styles
```

```php
use Composer\InstalledVersions;
use DiceBear\Avatar;
use DiceBear\Style;
use VoxelLiving\VoxelLiving;

$voxelArt = InstalledVersions::getInstallPath('dicebear/styles') . '/src/voxel-art.json';
$people = new Style(json_decode(file_get_contents($voxelArt), true));
$room = new Avatar(new Style(VoxelLiving::definition()), ['seed' => 'Sunday']);
$avatars = array_map(
    fn ($seed) => new Avatar($people, ['seed' => $seed, 'backgroundColor' => []]),
    ['Felix', 'Aneka'],
);

echo VoxelLiving::placeAvatars((string) $room, $avatars)->svg;
```

</details>

<details>
<summary>Python</summary>

```bash
pip install git+https://github.com/Onfire7/voxel-living dicebear-core dicebear-styles
```

```python
import json
from importlib.resources import files

import voxel_living
from dicebear import Avatar, Style

voxel_art = json.loads(files("dicebear_styles").joinpath("voxel-art.json").read_text("utf-8"))
people = Style(voxel_art)
room = Avatar(Style(voxel_living.definition()), {"seed": "Sunday"}).to_string()
avatars = [Avatar(people, {"seed": seed, "backgroundColor": []}).to_string() for seed in ["Felix", "Aneka"]]

svg = voxel_living.place_avatars(room, avatars).svg
```

</details>

<details>
<summary>Rust</summary>

```bash
cargo add --git https://github.com/Onfire7/voxel-living voxel-living
cargo add dicebear-core serde_json
cargo add dicebear-styles --features voxel-art
```

```rust
use dicebear_core::{Avatar, Style};
use serde_json::json;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let people = Style::from_str(dicebear_styles::VOXEL_ART)?;
    let room = Avatar::new(&Style::from_str(voxel_living::DEFINITION)?, json!({ "seed": "Sunday" }))?;
    let felix = Avatar::new(&people, json!({ "seed": "Felix", "backgroundColor": [] }))?;
    let aneka = Avatar::new(&people, json!({ "seed": "Aneka", "backgroundColor": [] }))?;

    let placement = voxel_living::place_avatars(&room.to_svg(), &[Some(&felix.to_svg()), Some(&aneka.to_svg())])?;
    print!("{}", placement.svg);
    Ok(())
}
```

</details>

<details>
<summary>Go</summary>

```bash
go get github.com/Onfire7/voxel-living@main github.com/dicebear/dicebear-go/v11 github.com/dicebear/styles/v11
```

An empty string leaves a place empty.

```go
package main

import (
	"fmt"

	voxelliving "github.com/Onfire7/voxel-living"
	dicebear "github.com/dicebear/dicebear-go/v11"
	"github.com/dicebear/styles/v11"
)

func render(definition string, options map[string]any) string {
	style, err := dicebear.NewStyle([]byte(definition))
	if err != nil {
		panic(err)
	}
	avatar, err := dicebear.NewAvatar(style, options)
	if err != nil {
		panic(err)
	}
	return avatar.SVG()
}

func main() {
	room := render(voxelliving.Definition, map[string]any{"seed": "Sunday"})
	felix := render(styles.VoxelArt, map[string]any{"seed": "Felix", "backgroundColor": []string{}})
	aneka := render(styles.VoxelArt, map[string]any{"seed": "Aneka", "backgroundColor": []string{}})

	placement, err := voxelliving.PlaceAvatars(room, []string{felix, aneka})
	if err != nil {
		panic(err)
	}
	fmt.Print(placement.SVG)
}
```

</details>

<details>
<summary>Dart</summary>

```bash
dart pub add 'voxel_living:{"git":"https://github.com/Onfire7/voxel-living"}' dicebear_core dicebear_styles
```

```dart
import 'package:dicebear_core/dicebear_core.dart';
import 'package:dicebear_styles/voxel_art.dart';
import 'package:voxel_living/voxel_living.dart';

void main() {
  final people = Style.parse(voxelArt);
  final room = Avatar(Style.parse(voxelLiving), {'seed': 'Sunday'}).svg;
  final avatars = [
    for (final seed in ['Felix', 'Aneka']) Avatar(people, {'seed': seed, 'backgroundColor': <String>[]}).svg,
  ];

  print(placeAvatars(room, avatars).svg);
}
```

</details>

<details>
<summary>C#</summary>

NuGet cannot install from GitHub, so clone the repository and reference the project:

```bash
git clone https://github.com/Onfire7/voxel-living
dotnet add reference voxel-living/ports/csharp/VoxelLiving.csproj
dotnet add package DiceBear.Core
dotnet add package DiceBear.Styles
```

```csharp
using System.Text.Json.Nodes;
using DiceBear;
using VoxelLiving;

var people = Style.Parse(Styles.VoxelArt);
var room = new Avatar(Style.Parse(Room.Definition), new JsonObject { ["seed"] = "Sunday" });
var avatars = new[] { "Felix", "Aneka" }.Select(seed =>
    new Avatar(people, new JsonObject { ["seed"] = seed, ["backgroundColor"] = new JsonArray() }).ToSvg());

Console.Write(Room.PlaceAvatars(room.ToSvg(), avatars).Svg);
```

</details>

## Safe places

| `roomVariant` | Places | |
| --- | --- | --- |
| `small` (default) | 3 to 5 | 2 or 3 seats, depending on the couch, and 1 or 2 standing places. The right one is there only when no pet, pouf or other item is on that spot. |
| `medium` | 10 | 5 on an L-shaped couch, 5 in front of it |
| `large` | 16 | 6 on a long L-shaped couch, 5 in front of it, 5 standing behind it |

A seed never picks a larger room by itself. To get the smallest room that fits everyone, try the sizes until `overflow` is empty:

```js
const style = new Style(voxelLiving);

function gather(seed, avatars) {
  let result;
  for (const roomVariant of ['small', 'medium', 'large']) {
    const room = new Avatar(style, { seed, roomVariant }).toString();
    result = placeAvatars(room, avatars);
    if (!result.overflow.length) break;
  }
  return result.svg;
}
```

![A large room with 16 avatars](dist/preview-large.png)

- `getSlots(room)` lists them as `{ kind, x, y, width, height }`, seats first. Each kind goes row by row from the back, and from left to right. The box is for the avatar's whole canvas, in the room's 320 x 320 units. Use it to place avatars in your own layer. In a `large` room, prefer `placeAvatars`, because some avatars stand behind the couch. A box may reach past the edge of the room.
- `placeAvatars(room, avatars)` puts avatars into the SVG, in the same order. `null` leaves a place empty. Avatars that found no place come back in `overflow`.

The other languages have the same two functions, named the way each language does it (`get_slots`, `GetSlots`).

In the SVG, a place is an empty group: `<g class="slot-seat" transform="..."/>` or `slot-stand`. The transform maps the avatar's 128 x 128 canvas into the room, so you can also fill the group yourself.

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
| `src/parts/lounge.mjs` | L-shaped couches and front row seats of the larger rooms |
| `src/rooms.mjs` | Room sizes, layer order, positions |
| `src/parts/props.mjs` | Plants, side pieces, tables, floor items |
| `src/build.mjs` | Colors and metadata |
| `src/index.mjs` | The JavaScript helper, which the ports follow |
| `ports/`, `lib/`, `voxelliving.go` | The helper in the other languages |

Every port has to reproduce `test/fixtures.json` byte for byte. After a change to the style or the JavaScript helper, run `npm run fixtures`. The commands for each language are in `.github/workflows/test.yml`.

The artwork is released under CC0 1.0, like Voxel Art.
