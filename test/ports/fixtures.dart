import 'dart:convert';
import 'dart:io';

import 'package:voxel_living/voxel_living.dart';

void check(bool ok, String name) {
  if (ok) return;
  stderr.writeln('FAILED: $name');
  exit(1);
}

void main() {
  final fixtures = jsonDecode(File('test/fixtures.json').readAsStringSync()) as Map<String, dynamic>;
  final cases = (fixtures['cases'] as List).cast<Map<String, dynamic>>();
  for (final c in cases) {
    final {'name': String name, 'room': String room, 'svg': String svg} = c;
    final slots = [
      for (final s in getSlots(room)) [s.kind.name, s.x, s.y, s.width, s.height],
    ];
    final expected = [
      for (final s in c['slots'] as List) [s['kind'], s['x'], s['y'], s['width'], s['height']],
    ];
    check(slots.length == expected.length, '$name (slot count)');
    for (var i = 0; i < slots.length; i++) {
      for (var j = 0; j < 5; j++) {
        check(slots[i][j] == expected[i][j], '$name (slot $i)');
      }
    }
    final placement = placeAvatars(room, (c['avatars'] as List).cast<String?>());
    check(placement.svg == svg, '$name (svg)');
    check(jsonEncode(placement.overflow) == jsonEncode(c['overflow']), '$name (overflow)');
  }
  for (final avatar in (fixtures['invalid'] as List).cast<String>()) {
    var rejected = false;
    try {
      placeAvatars(cases.first['room'] as String, [avatar]);
    } on ArgumentError {
      rejected = true;
    }
    check(rejected, 'invalid avatar: $avatar');
  }
  check((jsonDecode(voxelLiving) as Map)['components'] is Map, 'definition');
  print('dart: ${cases.length} cases passed');
}
