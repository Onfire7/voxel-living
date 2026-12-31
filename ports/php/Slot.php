<?php

declare(strict_types=1);

namespace VoxelLiving;

/** The box for an avatar's whole canvas, in the room's 320 x 320 units. It may reach past the edge. */
final readonly class Slot
{
    /** @param 'seat'|'stand' $kind */
    public function __construct(
        public string $kind,
        public float $x,
        public float $y,
        public float $width,
        public float $height,
    ) {
    }
}
