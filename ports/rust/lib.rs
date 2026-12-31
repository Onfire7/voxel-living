//! Finds the safe places in a rendered Voxel Living room and puts avatars into them.

use std::fmt;

/// The style definition as raw JSON, for `dicebear_core::Style::from_str`.
pub const DEFINITION: &str = include_str!("../../dist/voxel-living.json");

const CANVAS: f64 = 128.0; // Voxel Art's canvas

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum SlotKind {
    Seat,
    Stand,
}

/// The box for an avatar's whole canvas, in the room's 320 x 320 units. It may
/// reach past the edge.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Slot {
    pub kind: SlotKind,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Placement<'a> {
    pub svg: String,
    /// Avatars that found no slot.
    pub overflow: Vec<&'a str>,
}

/// An avatar was not an SVG string.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct InvalidAvatar;

impl fmt::Display for InvalidAvatar {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("expected every avatar to be an SVG string")
    }
}

impl std::error::Error for InvalidAvatar {}

/// Free places in a room: seats first, then standing places. Each kind goes
/// row by row from the back, and from left to right.
pub fn get_slots(room_svg: &str) -> Vec<Slot> {
    markers(room_svg).into_iter().map(|(_, slot)| slot).collect()
}

/// Puts avatars into a room. They fill the slots in the order of [`get_slots`];
/// `None` leaves one empty.
pub fn place_avatars<'a>(
    room_svg: &str,
    avatars: &[Option<&'a str>],
) -> Result<Placement<'a>, InvalidAvatar> {
    let markers = markers(room_svg);
    let mut filled = Vec::new();
    for ((end, _), avatar) in markers.iter().zip(avatars) {
        if let Some(avatar) = avatar {
            filled.push((*end, embed(avatar)?));
        }
    }
    filled.sort_by_key(|(end, _)| *end);

    let mut svg = String::with_capacity(room_svg.len());
    let mut from = 0;
    for (end, content) in filled {
        svg.push_str(&room_svg[from..end - 2]);
        svg.push('>');
        svg.push_str(&content);
        svg.push_str("</g>");
        from = end;
    }
    svg.push_str(&room_svg[from..]);
    let overflow = avatars.iter().skip(markers.len()).flatten().copied().collect();
    Ok(Placement { svg, overflow })
}

/// Every marker with the position right after its tag.
fn markers(room_svg: &str) -> Vec<(usize, Slot)> {
    let mut markers = Vec::new();
    for (start, _) in room_svg.match_indices("<g") {
        let Some(length) = room_svg[start..].find('>') else { break };
        let tag = &room_svg[start..=start + length];
        if !tag[2..].starts_with(|c: char| c.is_ascii_whitespace()) || !tag.ends_with("/>") {
            continue;
        }
        let kind = match attribute(tag, "class") {
            Some("slot-seat") => SlotKind::Seat,
            Some("slot-stand") => SlotKind::Stand,
            _ => continue,
        };
        let slot = slot(kind, attribute(tag, "transform").unwrap_or(""));
        markers.push((start + tag.len(), slot));
    }
    markers.sort_by(|(_, a), (_, b)| a.kind.cmp(&b.kind).then(a.y.total_cmp(&b.y)).then(a.x.total_cmp(&b.x)));
    markers
}

/// Finds ` name="value"` and returns the range of the whole match and the value.
fn find_attribute<'a>(tag: &'a str, name: &str) -> Option<(usize, usize, &'a str)> {
    let needle = format!("{name}=\"");
    tag.match_indices(&needle).find_map(|(at, _)| {
        if at == 0 || !tag.as_bytes()[at - 1].is_ascii_whitespace() {
            return None;
        }
        let from = at + needle.len();
        let to = from + tag[from..].find('"')?;
        Some((at - 1, to + 1, &tag[from..to]))
    })
}

fn attribute<'a>(tag: &'a str, name: &str) -> Option<&'a str> {
    find_attribute(tag, name).map(|(_, _, value)| value)
}

fn slot(kind: SlotKind, transform: &str) -> Slot {
    let args = |name: &str| {
        let from = transform.find(&format!("{name}("))? + name.len() + 1;
        let to = from + transform[from..].find(')')?;
        Some(numbers(&transform[from..to]))
    };
    let matrix = args("matrix");
    let offset = match &matrix {
        Some(matrix) => matrix.get(4..).unwrap_or(&[]).to_vec(),
        None => args("translate").unwrap_or_default(),
    };
    let scale = matrix.or_else(|| args("scale")).and_then(|v| v.first().copied()).unwrap_or(1.0);
    Slot {
        kind,
        x: offset.first().copied().unwrap_or(0.0),
        y: offset.get(1).copied().unwrap_or(0.0),
        width: CANVAS * scale,
        height: CANVAS * scale,
    }
}

/// Numbers in a transform. A minus or a second dot starts a new one, as in `4-6`.
fn numbers(list: &str) -> Vec<f64> {
    let mut numbers = Vec::new();
    let mut current = String::new();
    let mut flush = |current: &mut String| {
        numbers.extend(current.parse::<f64>().ok());
        current.clear();
    };
    for c in list.chars() {
        if c == '-' || (c == '.' && current.contains('.')) || !(c == '.' || c.is_ascii_digit()) {
            flush(&mut current);
        }
        if c == '-' || c == '.' || c.is_ascii_digit() {
            current.push(c);
        }
    }
    flush(&mut current);
    numbers
}

fn embed(svg: &str) -> Result<String, InvalidAvatar> {
    let start = svg.find("<svg").ok_or(InvalidAvatar)?;
    let end = start + svg[start..].find('>').ok_or(InvalidAvatar)?;
    let mut attributes = svg[start + 4..end].to_string();
    for name in ["x", "y", "width", "height"] {
        while let Some((from, to, _)) = find_attribute(&attributes, name) {
            attributes.replace_range(from..to, "");
        }
    }
    Ok(format!("<svg width=\"{CANVAS}\" height=\"{CANVAS}\"{attributes}{}", &svg[end..]))
}
