package main

import (
	"path/filepath"
	"syscall"
	"unsafe"
)

func desktopPath(home string) string {
	var path [260]uint16
	f := syscall.NewLazyDLL("shell32.dll").NewProc("SHGetFolderPathW")
	if ok, _, _ := f.Call(0, 16, 0, 0, uintptr(unsafe.Pointer(&path[0]))); ok == 0 {
		return syscall.UTF16ToString(path[:])
	}
	return filepath.Join(home, "Desktop")
}
