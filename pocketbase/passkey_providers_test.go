package main

import (
	"encoding/hex"
	"testing"
)

func TestPasskeyProvider(t *testing.T) {
	for _, tc := range []struct{ name, id, want string }{
		{"Bitwarden", "d548826e79b4db40a3d811116f7e8349", "Bitwarden"},
		{"Apple", "fbfc3007154e4ecc8c0b6e020557d7bd", "Apple Passwords"},
		{"1Password", "bada5566a7aa401fbd9645619a55120d", "1Password"},
		{"Google", "ea9b8d664d011d213ce4b6b48cb575d4", "Google Password Manager"},
		{"hidden", "00000000000000000000000000000000", "Unknown provider"},
		{"unrecognized", "11111111111111111111111111111111", "Unknown provider"},
		{"missing", "", "Unknown provider"},
		{"invalid length", "01", "Unknown provider"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			id, err := hex.DecodeString(tc.id)
			if err != nil {
				t.Fatal(err)
			}
			if got := passkeyProvider(id); got != tc.want {
				t.Fatalf("got %q, want %q", got, tc.want)
			}
		})
	}
}
