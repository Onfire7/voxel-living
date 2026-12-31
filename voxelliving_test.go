package voxelliving

import (
	"encoding/json"
	"errors"
	"os"
	"slices"
	"testing"
)

type fixtures struct {
	Cases []struct {
		Name     string
		Room     string
		Avatars  []string // null decodes to an empty string, which skips a slot
		Slots    []Slot
		SVG      string
		Overflow []string
	}
	Invalid []string
}

func load(t *testing.T) (f fixtures) {
	t.Helper()
	data, err := os.ReadFile("test/fixtures.json")
	if err != nil {
		t.Fatal(err)
	}
	if err := json.Unmarshal(data, &f); err != nil {
		t.Fatal(err)
	}
	return f
}

func TestCases(t *testing.T) {
	for _, c := range load(t).Cases {
		t.Run(c.Name, func(t *testing.T) {
			if got := GetSlots(c.Room); !slices.Equal(got, c.Slots) {
				t.Errorf("slots: got %v, want %v", got, c.Slots)
			}
			got, err := PlaceAvatars(c.Room, c.Avatars)
			if err != nil {
				t.Fatal(err)
			}
			if got.SVG != c.SVG {
				t.Error("svg differs")
			}
			if !slices.Equal(got.Overflow, c.Overflow) {
				t.Errorf("overflow: got %v, want %v", got.Overflow, c.Overflow)
			}
		})
	}
}

func TestInvalidAvatars(t *testing.T) {
	f := load(t)
	for _, avatar := range f.Invalid {
		if avatar == "" {
			continue // skips a slot in Go
		}
		if _, err := PlaceAvatars(f.Cases[0].Room, []string{avatar}); !errors.Is(err, ErrInvalidAvatar) {
			t.Errorf("%q: got %v", avatar, err)
		}
	}
}

func TestDefinition(t *testing.T) {
	if !json.Valid([]byte(Definition)) {
		t.Error("the definition is no valid JSON")
	}
}
