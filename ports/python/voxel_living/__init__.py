"""Finds the safe places in a rendered Voxel Living room and puts avatars into them."""

from __future__ import annotations

import json
import re
from collections.abc import Sequence
from dataclasses import dataclass
from importlib.resources import files
from typing import Any, Literal

__all__ = ["Placement", "Slot", "definition", "get_slots", "place_avatars"]

_CANVAS = 128  # Voxel Art's canvas
_GROUP = re.compile(r"<g\s[^>]*/>", re.ASCII)
_NUMBER = re.compile(r"-?(?:\d+\.?\d*|\.\d+)", re.ASCII)
_BOX = re.compile(r'\s(?:x|y|width|height)="[^"]*"', re.ASCII)
_KINDS: dict[str | None, Literal["seat", "stand"]] = {"slot-seat": "seat", "slot-stand": "stand"}


@dataclass(frozen=True)
class Slot:
    """The box for an avatar's whole canvas, in the room's 320 x 320 units. It may reach past the edge."""

    kind: Literal["seat", "stand"]
    x: float
    y: float
    width: float
    height: float


@dataclass(frozen=True)
class Placement:
    svg: str
    overflow: list[str]
    """Avatars that found no slot."""


def definition() -> dict[str, Any]:
    """The style definition, ready for ``dicebear.Style``."""
    return json.loads(files(__name__).joinpath("definition.json").read_text("utf-8"))


def get_slots(room_svg: str) -> list[Slot]:
    """Free places in a room: seats first, then standing places.

    Each kind goes row by row from the back, and from left to right.
    """
    return [slot for _, slot in _markers(room_svg)]


def place_avatars(room_svg: str, avatars: Sequence[str | None]) -> Placement:
    """Put avatars into a room.

    They fill the slots in the order of :func:`get_slots`; ``None`` leaves one empty.
    """
    markers = _markers(room_svg)
    filled = [(end, _embed(avatar)) for (end, _), avatar in zip(markers, avatars) if avatar is not None]
    for end, content in sorted(filled, reverse=True):  # back to front, so positions stay valid
        room_svg = f"{room_svg[: end - 2]}>{content}</g>{room_svg[end:]}"
    return Placement(room_svg, [avatar for avatar in avatars[len(markers) :] if avatar is not None])


def _markers(room_svg: str) -> list[tuple[int, Slot]]:
    markers = []
    for match in _GROUP.finditer(room_svg):
        kind = _KINDS.get(_attribute(match[0], "class"))
        if kind:
            markers.append((match.end(), _slot(kind, _attribute(match[0], "transform") or "")))
    return sorted(markers, key=lambda marker: (marker[1].kind, marker[1].y, marker[1].x))


def _attribute(tag: str, name: str) -> str | None:
    match = re.search(rf'\s{name}="([^"]*)"', tag, re.ASCII)
    return match[1] if match else None


def _slot(kind: Literal["seat", "stand"], transform: str) -> Slot:
    def args(name: str) -> list[float]:
        match = re.search(rf"{name}\(([^)]*)\)", transform)
        return [float(number) for number in _NUMBER.findall(match[1])] if match else []

    matrix = args("matrix")
    x, y = [*(matrix[4:] if matrix else args("translate")), 0.0, 0.0][:2]
    size = _CANVAS * [*(matrix or args("scale")), 1.0][0]
    return Slot(kind, x, y, size, size)


def _embed(svg: str) -> str:
    start = svg.find("<svg")
    end = svg.find(">", start) if start >= 0 else -1
    if end < 0:
        raise ValueError("Expected every avatar to be an SVG string.")
    return f'<svg width="{_CANVAS}" height="{_CANVAS}"{_BOX.sub("", svg[start + 4 : end])}{svg[end:]}'
