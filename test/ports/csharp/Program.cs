using System.Text.Json;
using VoxelLiving;

// Run from the repository root.
using var fixtures = JsonDocument.Parse(File.ReadAllText("test/fixtures.json"));
var cases = fixtures.RootElement.GetProperty("cases").EnumerateArray().ToList();
static List<string?> Strings(JsonElement list) => list.EnumerateArray().Select(item => item.GetString()).ToList();
static void Check(bool ok, string name)
{
    if (ok) return;
    Console.Error.WriteLine($"FAILED: {name}");
    Environment.Exit(1);
}

foreach (var c in cases)
{
    var name = c.GetProperty("name").GetString()!;
    var room = c.GetProperty("room").GetString()!;
    var expected = c.GetProperty("slots").EnumerateArray().Select(slot => new Slot(
        Enum.Parse<SlotKind>(slot.GetProperty("kind").GetString()!, ignoreCase: true),
        slot.GetProperty("x").GetDouble(), slot.GetProperty("y").GetDouble(),
        slot.GetProperty("width").GetDouble(), slot.GetProperty("height").GetDouble()));
    Check(Room.GetSlots(room).SequenceEqual(expected), $"{name} (slots)");
    var placement = Room.PlaceAvatars(room, Strings(c.GetProperty("avatars")));
    Check(placement.Svg == c.GetProperty("svg").GetString(), $"{name} (svg)");
    Check(placement.Overflow.SequenceEqual(Strings(c.GetProperty("overflow"))), $"{name} (overflow)");
}
foreach (var avatar in Strings(fixtures.RootElement.GetProperty("invalid")))
{
    var rejected = false;
    try { Room.PlaceAvatars(cases[0].GetProperty("room").GetString()!, [avatar]); }
    catch (ArgumentException) { rejected = true; }
    Check(rejected, $"invalid avatar: {avatar}");
}
using var definition = JsonDocument.Parse(Room.Definition);
Check(definition.RootElement.TryGetProperty("components", out _), "definition");
Console.WriteLine($"csharp: {cases.Count} cases passed");
