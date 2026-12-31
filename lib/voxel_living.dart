/// Finds the safe places in a rendered Voxel Living room and puts avatars into them.
library;

export 'src/definition.dart';

const _canvas = 128; // Voxel Art's canvas
final _group = RegExp(r'<g\s[^>]*/>');
final _number = RegExp(r'-?(?:\d+\.?\d*|\.\d+)');
final _box = RegExp(r'\s(?:x|y|width|height)="[^"]*"');

enum SlotKind { seat, stand }

/// The box for an avatar's whole canvas, in the room's 320 x 320 units. It may
/// reach past the edge.
typedef Slot = ({SlotKind kind, double x, double y, double width, double height});

/// A room with avatars in it. `overflow` holds the avatars that found no slot.
typedef Placement = ({String svg, List<String> overflow});

typedef _Marker = ({int end, Slot slot});

/// Free places in a room: seats first, then standing places. Each kind goes row by
/// row from the back, and from left to right.
List<Slot> getSlots(String roomSvg) => [for (final marker in _markers(roomSvg)) marker.slot];

/// Puts avatars into a room. They fill the slots in the order of [getSlots];
/// `null` leaves one empty. Throws an [ArgumentError] when an avatar is no SVG.
Placement placeAvatars(String roomSvg, List<String?> avatars) {
  final markers = _markers(roomSvg);
  final filled = [
    for (var i = 0; i < markers.length && i < avatars.length; i++)
      if (avatars[i] case final avatar?) (end: markers[i].end, content: _embed(avatar)),
  ]..sort((a, b) => a.end.compareTo(b.end));

  final svg = StringBuffer();
  var from = 0;
  for (final (:end, :content) in filled) {
    svg.write('${roomSvg.substring(from, end - 2)}>$content</g>');
    from = end;
  }
  svg.write(roomSvg.substring(from));
  return (svg: svg.toString(), overflow: avatars.skip(markers.length).nonNulls.toList());
}

List<_Marker> _markers(String roomSvg) {
  final markers = <_Marker>[];
  for (final match in _group.allMatches(roomSvg)) {
    final tag = match[0]!;
    final kind = switch (_attribute(tag, 'class')) {
      'slot-seat' => SlotKind.seat,
      'slot-stand' => SlotKind.stand,
      _ => null,
    };
    if (kind == null) continue;
    markers.add((end: match.end, slot: _slot(kind, _attribute(tag, 'transform') ?? '')));
  }
  return markers
    ..sort((a, b) {
      final byKind = a.slot.kind.index.compareTo(b.slot.kind.index);
      if (byKind != 0) return byKind;
      final byY = a.slot.y.compareTo(b.slot.y);
      if (byY != 0) return byY;
      final byX = a.slot.x.compareTo(b.slot.x);
      return byX != 0 ? byX : a.end.compareTo(b.end);
    });
}

String? _attribute(String tag, String name) => RegExp('\\s$name="([^"]*)"').firstMatch(tag)?[1];

Slot _slot(SlotKind kind, String transform) {
  List<double> args(String name) {
    final list = RegExp('$name\\(([^)]*)\\)').firstMatch(transform)?[1] ?? '';
    return [for (final match in _number.allMatches(list)) double.parse(match[0]!)];
  }

  final matrix = args('matrix');
  final offset = [...matrix.isEmpty ? args('translate') : matrix.skip(4), 0.0, 0.0];
  final size = _canvas * [...matrix.isEmpty ? args('scale') : matrix, 1.0].first;
  return (kind: kind, x: offset[0], y: offset[1], width: size, height: size);
}

String _embed(String svg) {
  final start = svg.indexOf('<svg');
  final end = start < 0 ? -1 : svg.indexOf('>', start);
  if (end < 0) throw ArgumentError('Expected every avatar to be an SVG string.');
  final attributes = svg.substring(start + 4, end).replaceAll(_box, '');
  return '<svg width="$_canvas" height="$_canvas"$attributes${svg.substring(end)}';
}
