using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace VoxelLiving;

/// <summary>Whether an avatar sits or stands in a slot.</summary>
public enum SlotKind
{
    /// <summary>A seat on the couch.</summary>
    Seat,
    /// <summary>A place on the floor.</summary>
    Stand,
}

/// <summary>
/// The box for an avatar's whole canvas, in the room's 320 x 320 units. It may reach past the edge.
/// </summary>
public readonly record struct Slot(SlotKind Kind, double X, double Y, double Width, double Height);

/// <summary>A room with avatars in it. <c>Overflow</c> holds the avatars that found no slot.</summary>
public sealed record Placement(string Svg, IReadOnlyList<string> Overflow);

/// <summary>Finds the safe places in a rendered Voxel Living room and puts avatars into them.</summary>
public static class Room
{
    private const int Canvas = 128; // Voxel Art's canvas
    private const RegexOptions Options = RegexOptions.CultureInvariant;

    private static readonly Regex Group = new(@"<g\s[^>]*/>", Options);
    private static readonly Regex Number = new(@"-?(?:[0-9]+\.?[0-9]*|\.[0-9]+)", Options);
    private static readonly Regex Box = new("""\s(?:x|y|width|height)="[^"]*" """.TrimEnd(), Options);
    private static readonly Lazy<string> LazyDefinition = new(ReadDefinition);

    private readonly record struct Marker(int End, Slot Slot);

    /// <summary>The style definition as raw JSON, for <c>DiceBear.Style.Parse</c>.</summary>
    public static string Definition => LazyDefinition.Value;

    /// <summary>
    /// Free places in a room: seats first, then standing places. Each kind goes row by row from the
    /// back, and from left to right.
    /// </summary>
    public static IReadOnlyList<Slot> GetSlots(string roomSvg) => Markers(roomSvg).ConvertAll(marker => marker.Slot);

    /// <summary>
    /// Puts avatars into a room. They fill the slots in the order of <see cref="GetSlots"/>;
    /// <c>null</c> leaves one empty.
    /// </summary>
    /// <exception cref="ArgumentException">An avatar is not an SVG string.</exception>
    public static Placement PlaceAvatars(string roomSvg, IEnumerable<string?> avatars)
    {
        var markers = Markers(roomSvg);
        var list = avatars.ToList();
        var filled = markers.Zip(list)
            .Where(pair => pair.Second is not null)
            .Select(pair => (pair.First.End, Content: Embed(pair.Second!)))
            .OrderBy(item => item.End);

        var svg = new StringBuilder();
        var from = 0;
        foreach (var (end, content) in filled)
        {
            svg.Append(roomSvg, from, end - 2 - from).Append('>').Append(content).Append("</g>");
            from = end;
        }
        svg.Append(roomSvg, from, roomSvg.Length - from);
        return new Placement(svg.ToString(), list.Skip(markers.Count).OfType<string>().ToList());
    }

    private static List<Marker> Markers(string roomSvg)
    {
        var markers = new List<Marker>();
        foreach (Match match in Group.Matches(roomSvg))
        {
            SlotKind? kind = Attribute(match.Value, "class") switch
            {
                "slot-seat" => SlotKind.Seat,
                "slot-stand" => SlotKind.Stand,
                _ => null,
            };
            if (kind is { } known)
            {
                var slot = CreateSlot(known, Attribute(match.Value, "transform") ?? "");
                markers.Add(new Marker(match.Index + match.Length, slot));
            }
        }
        return markers.OrderBy(marker => marker.Slot.Kind).ThenBy(marker => marker.Slot.Y).ThenBy(marker => marker.Slot.X).ToList();
    }

    private static string? Attribute(string tag, string name)
    {
        var match = Regex.Match(tag, $"\\s{name}=\"([^\"]*)\"", Options);
        return match.Success ? match.Groups[1].Value : null;
    }

    private static Slot CreateSlot(SlotKind kind, string transform)
    {
        double[] Args(string name) => Number.Matches(Regex.Match(transform, name + @"\(([^)]*)\)", Options).Groups[1].Value)
            .Select(match => double.Parse(match.Value, CultureInfo.InvariantCulture)).ToArray();

        var matrix = Args("matrix");
        var offset = matrix.Length > 0 ? matrix[4..] : Args("translate");
        var scale = matrix.Length > 0 ? matrix : Args("scale");
        var size = Canvas * (scale.Length > 0 ? scale[0] : 1);
        return new Slot(kind, offset.ElementAtOrDefault(0), offset.ElementAtOrDefault(1), size, size);
    }

    private static string Embed(string svg)
    {
        var start = svg.IndexOf("<svg", StringComparison.Ordinal);
        var end = start < 0 ? -1 : svg.IndexOf('>', start);
        if (end < 0)
        {
            throw new ArgumentException("Expected every avatar to be an SVG string.");
        }
        return $"<svg width=\"{Canvas}\" height=\"{Canvas}\"{Box.Replace(svg[(start + 4)..end], "")}{svg[end..]}";
    }

    private static string ReadDefinition()
    {
        using var stream = typeof(Room).Assembly.GetManifestResourceStream("voxel-living.json")!;
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }
}
