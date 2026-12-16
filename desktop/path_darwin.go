package main

import "path/filepath"

func desktopPath(home string) string { return filepath.Join(home, "Desktop") }
