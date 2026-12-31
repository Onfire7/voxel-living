import json
import unittest
from dataclasses import asdict
from pathlib import Path

import voxel_living

FIXTURES = json.loads(Path(__file__).parent.parent.joinpath("fixtures.json").read_text("utf-8"))


class FixtureTest(unittest.TestCase):
    def test_cases(self):
        for case in FIXTURES["cases"]:
            with self.subTest(case["name"]):
                slots = [asdict(slot) for slot in voxel_living.get_slots(case["room"])]
                self.assertEqual(slots, case["slots"])
                placement = voxel_living.place_avatars(case["room"], case["avatars"])
                self.assertEqual(placement.svg, case["svg"])
                self.assertEqual(placement.overflow, case["overflow"])

    def test_invalid_avatars(self):
        for avatar in FIXTURES["invalid"]:
            with self.subTest(avatar), self.assertRaises(ValueError):
                voxel_living.place_avatars(FIXTURES["cases"][0]["room"], [avatar])

    def test_definition(self):
        self.assertIn("couch", voxel_living.definition()["components"])


if __name__ == "__main__":
    unittest.main()
