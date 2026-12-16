package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

func TestInstallation(t *testing.T) {
	root = t.TempDir()
	b, err := os.ReadFile("update.json")
	if err != nil {
		t.Fatal(err)
	}
	var m manifest
	if json.Unmarshal(b, &m) != nil || !valid(m) || digest(payload) != m.Sha256 || m.Version != version {
		t.Fatal("Bad release")
	}
	m.Version = "3.0.0"
	if valid(m) {
		t.Fatal("version not signed")
	}
	if !newer("2.10.1", "2.3.1") || newer("2.3.0", "2.3.0") || newer("2.2.0", "2.3.0") {
		t.Fatal("version ordering")
	}
	if err := extract(payload, filepath.Join(root, "new")); err != nil {
		t.Fatal(err)
	}
	var buf bytes.Buffer
	z := zip.NewWriter(&buf)
	z.Create("LeHari-Chat-Studio/studio.mjs")
	z.Create("LeHari-Chat-Studio/../test")
	z.Close()
	if extract(buf.Bytes(), filepath.Join(root, "bad")) == nil {
		t.Fatal("path traversal")
	}
}
