<?php

declare(strict_types=1);

use VoxelLiving\VoxelLiving;

foreach (['Slot', 'Placement', 'VoxelLiving'] as $class) {
    require __DIR__ . "/../../ports/php/$class.php";
}

function check(bool $ok, string $name): void
{
    if (!$ok) {
        fwrite(STDERR, "FAILED: $name\n");
        exit(1);
    }
}

$fixtures = json_decode(file_get_contents(__DIR__ . '/../fixtures.json'), true, flags: JSON_THROW_ON_ERROR);
foreach ($fixtures['cases'] as $case) {
    $slots = array_map(static fn ($slot) => (array) $slot, VoxelLiving::getSlots($case['room']));
    check($slots == $case['slots'], $case['name'] . ' (slots)');
    $placement = VoxelLiving::placeAvatars($case['room'], $case['avatars']);
    check($placement->svg === $case['svg'], $case['name'] . ' (svg)');
    check($placement->overflow === $case['overflow'], $case['name'] . ' (overflow)');
}
foreach ($fixtures['invalid'] as $avatar) {
    try {
        VoxelLiving::placeAvatars($fixtures['cases'][0]['room'], [$avatar]);
        check(false, "invalid avatar: $avatar");
    } catch (InvalidArgumentException) {
    }
}
check(isset(VoxelLiving::definition()['components']['couch']), 'definition');
echo 'php: ' . count($fixtures['cases']) . " cases passed\n";
