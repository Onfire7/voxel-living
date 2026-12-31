// Package voxelliving finds the safe places in a rendered Voxel Living room and
// puts avatars into them.
package voxelliving

import (
	_ "embed"
	"errors"
	"regexp"
	"sort"
	"strconv"
	"strings"
)

// Definition is the style definition as raw JSON, for dicebear.NewStyle.
//
//go:embed dist/voxel-living.json
var Definition string

// ErrInvalidAvatar is returned when an avatar is not an SVG string.
var ErrInvalidAvatar = errors.New("voxelliving: expected every avatar to be an SVG string")

// SlotKind says whether an avatar sits or stands in a slot.
type SlotKind string

const (
	Seat  SlotKind = "seat"
	Stand SlotKind = "stand"
)

// Slot is the box for an avatar's whole canvas, in the room's 320 x 320 units.
// It may reach past the edge.
type Slot struct {
	Kind                SlotKind
	X, Y, Width, Height float64
}

// Placement is a room with avatars in it.
type Placement struct {
	SVG string
	// Overflow holds the avatars that found no slot.
	Overflow []string
}

const canvas = 128 // Voxel Art's canvas

var (
	groupPattern     = regexp.MustCompile(`<g\s[^>]*/>`)
	classPattern     = regexp.MustCompile(`\sclass="([^"]*)"`)
	transformPattern = regexp.MustCompile(`\stransform="([^"]*)"`)
	matrixPattern    = regexp.MustCompile(`matrix\(([^)]*)\)`)
	translatePattern = regexp.MustCompile(`translate\(([^)]*)\)`)
	scalePattern     = regexp.MustCompile(`scale\(([^)]*)\)`)
	numberPattern    = regexp.MustCompile(`-?(?:\d+\.?\d*|\.\d+)`)
	boxPattern       = regexp.MustCompile(`\s(?:x|y|width|height)="[^"]*"`)
)

type marker struct {
	end  int // right after the tag
	slot Slot
}

// GetSlots returns the free places in a room: seats first, then standing
// places. Each kind goes row by row from the back, and from left to right.
func GetSlots(roomSVG string) []Slot {
	found := markers(roomSVG)
	slots := make([]Slot, len(found))
	for i, m := range found {
		slots[i] = m.slot
	}
	return slots
}

// PlaceAvatars puts avatars into a room. They fill the slots in the order of
// GetSlots; an empty string leaves one empty.
func PlaceAvatars(roomSVG string, avatars []string) (Placement, error) {
	type insert struct {
		end     int
		content string
	}
	found := markers(roomSVG)
	var filled []insert
	var overflow []string
	for i, avatar := range avatars {
		switch {
		case avatar == "":
		case i >= len(found):
			overflow = append(overflow, avatar)
		default:
			content, err := embed(avatar)
			if err != nil {
				return Placement{}, err
			}
			filled = append(filled, insert{found[i].end, content})
		}
	}
	sort.Slice(filled, func(i, j int) bool { return filled[i].end < filled[j].end })

	var svg strings.Builder
	from := 0
	for _, f := range filled {
		svg.WriteString(roomSVG[from:f.end-2] + ">" + f.content + "</g>")
		from = f.end
	}
	svg.WriteString(roomSVG[from:])
	return Placement{SVG: svg.String(), Overflow: overflow}, nil
}

func markers(roomSVG string) []marker {
	var found []marker
	for _, at := range groupPattern.FindAllStringIndex(roomSVG, -1) {
		tag := roomSVG[at[0]:at[1]]
		var kind SlotKind
		switch first(classPattern, tag) {
		case "slot-seat":
			kind = Seat
		case "slot-stand":
			kind = Stand
		default:
			continue
		}
		found = append(found, marker{at[1], newSlot(kind, first(transformPattern, tag))})
	}
	sort.SliceStable(found, func(i, j int) bool {
		a, b := found[i].slot, found[j].slot
		if a.Kind != b.Kind {
			return a.Kind < b.Kind
		}
		if a.Y != b.Y {
			return a.Y < b.Y
		}
		return a.X < b.X
	})
	return found
}

func first(pattern *regexp.Regexp, text string) string {
	if match := pattern.FindStringSubmatch(text); match != nil {
		return match[1]
	}
	return ""
}

func numbers(pattern *regexp.Regexp, transform string) []float64 {
	var list []float64
	for _, text := range numberPattern.FindAllString(first(pattern, transform), -1) {
		if value, err := strconv.ParseFloat(text, 64); err == nil {
			list = append(list, value)
		}
	}
	return list
}

func newSlot(kind SlotKind, transform string) Slot {
	offset, scale := numbers(translatePattern, transform), numbers(scalePattern, transform)
	if matrix := numbers(matrixPattern, transform); len(matrix) == 6 {
		offset, scale = matrix[4:], matrix
	}
	offset, scale = append(offset, 0, 0), append(scale, 1)
	size := canvas * scale[0]
	return Slot{Kind: kind, X: offset[0], Y: offset[1], Width: size, Height: size}
}

func embed(svg string) (string, error) {
	start := strings.Index(svg, "<svg")
	if start < 0 {
		return "", ErrInvalidAvatar
	}
	length := strings.Index(svg[start:], ">")
	if length < 0 {
		return "", ErrInvalidAvatar
	}
	end := start + length
	attributes := boxPattern.ReplaceAllLiteralString(svg[start+4:end], "")
	return `<svg width="128" height="128"` + attributes + svg[end:], nil
}
