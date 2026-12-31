<?php

declare(strict_types=1);

namespace VoxelLiving;

/** Finds the safe places in a rendered Voxel Living room and puts avatars into them. */
final class VoxelLiving
{
    private const CANVAS = 128; // Voxel Art's canvas

    /** The style definition, ready for `new \DiceBear\Style()`. */
    public static function definition(): array
    {
        $json = file_get_contents(__DIR__ . '/../../dist/voxel-living.json');

        return json_decode($json, true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * Free places in a room: seats first, then standing places. Each kind goes row by
     * row from the back, and from left to right.
     *
     * @return list<Slot>
     */
    public static function getSlots(string $roomSvg): array
    {
        return array_column(self::markers($roomSvg), 'slot');
    }

    /**
     * Puts avatars into a room. They fill the slots in the order of `getSlots()`;
     * `null` leaves one empty.
     *
     * @param list<string|\Stringable|null> $avatars
     */
    public static function placeAvatars(string $roomSvg, array $avatars): Placement
    {
        $avatars = array_values($avatars);
        $markers = self::markers($roomSvg);
        $filled = [];
        foreach ($markers as $i => $marker) {
            if (isset($avatars[$i])) {
                $filled[$marker['end']] = self::embed((string) $avatars[$i]);
            }
        }
        krsort($filled); // back to front, so positions stay valid
        foreach ($filled as $end => $content) {
            $roomSvg = substr($roomSvg, 0, $end - 2) . '>' . $content . '</g>' . substr($roomSvg, $end);
        }
        $overflow = array_filter(array_slice($avatars, count($markers)), static fn ($avatar) => $avatar !== null);

        return new Placement($roomSvg, array_map(strval(...), array_values($overflow)));
    }

    /** @return list<array{end: int, slot: Slot}> */
    private static function markers(string $roomSvg): array
    {
        preg_match_all('~<g\s[^>]*/>~', $roomSvg, $tags, PREG_OFFSET_CAPTURE);
        $markers = [];
        foreach ($tags[0] as [$tag, $start]) {
            $kind = match (self::attribute($tag, 'class')) {
                'slot-seat' => 'seat',
                'slot-stand' => 'stand',
                default => null,
            };
            if ($kind !== null) {
                $slot = self::slot($kind, self::attribute($tag, 'transform') ?? '');
                $markers[] = ['end' => $start + strlen($tag), 'slot' => $slot];
            }
        }
        usort($markers, static fn ($a, $b) => self::order($a['slot']) <=> self::order($b['slot']));

        return $markers;
    }

    /** @return array{string, float, float} */
    private static function order(Slot $slot): array
    {
        return [$slot->kind, $slot->y, $slot->x];
    }

    private static function attribute(string $tag, string $name): ?string
    {
        return preg_match('~\s' . $name . '="([^"]*)"~', $tag, $match) ? $match[1] : null;
    }

    private static function slot(string $kind, string $transform): Slot
    {
        $args = static function (string $name) use ($transform): ?array {
            if (!preg_match('~' . $name . '\(([^)]*)\)~', $transform, $match)) {
                return null;
            }
            preg_match_all('~-?(?:\d+\.?\d*|\.\d+)~', $match[1], $numbers);

            return array_map(floatval(...), $numbers[0]);
        };
        $matrix = $args('matrix');
        $offset = $matrix !== null ? array_slice($matrix, 4) : ($args('translate') ?? []);
        $size = self::CANVAS * (($matrix ?? $args('scale'))[0] ?? 1.0);

        return new Slot($kind, $offset[0] ?? 0.0, $offset[1] ?? 0.0, $size, $size);
    }

    private static function embed(string $svg): string
    {
        $start = strpos($svg, '<svg');
        $end = $start === false ? false : strpos($svg, '>', $start);
        if ($end === false) {
            throw new \InvalidArgumentException('Expected every avatar to be an SVG string.');
        }
        $attributes = preg_replace('~\s(?:x|y|width|height)="[^"]*"~', '', substr($svg, $start + 4, $end - $start - 4));

        return sprintf('<svg width="%1$d" height="%1$d"', self::CANVAS) . $attributes . substr($svg, $end);
    }
}
