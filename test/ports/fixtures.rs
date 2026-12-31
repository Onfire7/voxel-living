use serde_json::Value;
use voxel_living::{get_slots, place_avatars, InvalidAvatar, SlotKind, DEFINITION};

fn fixtures() -> Value {
    serde_json::from_str(include_str!("../fixtures.json")).unwrap()
}

fn strings(value: &Value) -> Vec<Option<&str>> {
    value.as_array().unwrap().iter().map(Value::as_str).collect()
}

#[test]
fn cases() {
    for case in fixtures()["cases"].as_array().unwrap() {
        let name = &case["name"];
        let room = case["room"].as_str().unwrap();
        let slots = get_slots(room);
        let expected = case["slots"].as_array().unwrap();
        assert_eq!(slots.len(), expected.len(), "{name}");
        for (slot, expected) in slots.iter().zip(expected) {
            let kind = if slot.kind == SlotKind::Seat { "seat" } else { "stand" };
            assert_eq!(kind, expected["kind"], "{name}");
            for (key, value) in [("x", slot.x), ("y", slot.y), ("width", slot.width), ("height", slot.height)] {
                assert_eq!(Some(value), expected[key].as_f64(), "{name}: {key}");
            }
        }
        let placement = place_avatars(room, &strings(&case["avatars"])).unwrap();
        assert!(placement.svg == case["svg"].as_str().unwrap(), "{name}: svg");
        let overflow: Vec<_> = placement.overflow.into_iter().map(Some).collect();
        assert_eq!(overflow, strings(&case["overflow"]), "{name}");
    }
}

#[test]
fn invalid_avatars() {
    let fixtures = fixtures();
    let room = fixtures["cases"][0]["room"].as_str().unwrap();
    for avatar in strings(&fixtures["invalid"]) {
        assert_eq!(place_avatars(room, &[avatar]), Err(InvalidAvatar));
    }
}

#[test]
fn definition() {
    let definition: Value = serde_json::from_str(DEFINITION).unwrap();
    assert!(definition["components"]["couch"].is_object());
}
