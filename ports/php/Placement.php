<?php

declare(strict_types=1);

namespace VoxelLiving;

final readonly class Placement
{
    /** @param list<string> $overflow Avatars that found no slot. */
    public function __construct(public string $svg, public array $overflow)
    {
    }
}
