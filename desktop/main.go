// LeHari Chat Studio desktop launcher. Pure Go, no administrator rights.
package main

import (
	"archive/tar"
	"archive/zip"
	"bytes"
	"compress/gzip"
	"crypto/ed25519"
	"crypto/sha256"
	_ "embed"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	p "path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync/atomic"
	"time"
)

//go:embed payload.zip
var payload []byte

//go:embed pubkey
var public string

const version = "2.3.0"
const homeURL = "http://127.0.0.1:48372"
const base = "https://raw.githubusercontent.com/lehari1992/lehari-chat/main/downloads/"
const product = "LeHari Chat"

type manifest struct {
	Version   string
	Sha256    string
	Signature string
}

var hashes = map[string]string{
	"darwin-arm64": "a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14",
	"darwin-x64":   "584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272",
	"win-arm64":    "e182bd1026a6811c5ef22d8380dcc0bbb78006f752ee911f830f9b418e0da22f",
	"win-x64":      "97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc"}
var desktop, root string

func must(err error) {
	if err != nil {
		panic(err)
	}
}
func digest(b []byte) string { return fmt.Sprintf("%x", sha256.Sum256(b)) }
func valid(m manifest) bool {
	key, _ := base64.StdEncoding.DecodeString(strings.TrimSpace(public))
	sig, _ := base64.StdEncoding.DecodeString(m.Signature)
	return len(key) == 32 && regexp.MustCompile("^[0-9]{1,5}[.][0-9]{1,5}[.][0-9]{1,5}$").MatchString(m.Version) && ed25519.Verify(key, []byte(m.Version+"\n"+m.Sha256), sig)
}
func newer(a, b string) bool {
	for i, part := range strings.Split(a, ".") {
		x, _ := strconv.Atoi(part)
		y, _ := strconv.Atoi(strings.Split(b, ".")[i])
		if x != y {
			return x > y
		}
	}
	return false
}
func get(url string, limit int64, timeout time.Duration) ([]byte, error) {
	client := http.Client{Timeout: timeout, CheckRedirect: func(req *http.Request, via []*http.Request) error {
		if len(via) > 3 || req.URL.Scheme != "https" || req.URL.Host != via[0].URL.Host {
			return errors.New("Unexpected download host")
		}
		return nil
	}}
	r, e := client.Get(url)
	if e != nil {
		return nil, e
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, fmt.Errorf("Download returned %d", r.StatusCode)
	}
	b, e := io.ReadAll(io.LimitReader(r.Body, limit+1))
	if int64(len(b)) > limit {
		return nil, errors.New("Unexpected download size")
	}
	return b, e
}
func write(path string, data []byte, mode os.FileMode) error {
	if e := os.MkdirAll(p.Dir(path), 0700); e != nil {
		return e
	}
	f, e := os.CreateTemp(p.Dir(path), ".lh-")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	_, e = f.Write(data)
	ce := f.Close()
	if e != nil {
		return e
	}
	if ce != nil {
		return ce
	}
	if e = os.Chmod(f.Name(), mode); e != nil {
		return e
	}
	return os.Rename(f.Name(), path)
}
func extract(b []byte, dir string) error {
	z, e := zip.NewReader(bytes.NewReader(b), int64(len(b)))
	if e != nil {
		return e
	}
	tmp, e := os.MkdirTemp(root, "unpack-")
	if e != nil {
		return e
	}
	defer os.RemoveAll(tmp)
	var total uint64
	for _, f := range z.File {
		if !strings.HasPrefix(f.Name, "LeHari-Chat-Studio/") {
			return errors.New("Invalid archive")
		}
		name := strings.TrimPrefix(f.Name, "LeHari-Chat-Studio/")
		if f.FileInfo().IsDir() {
			continue
		}
		total += f.UncompressedSize64
		if !p.IsLocal(name) || !f.Mode().IsRegular() || total > 64<<20 {
			return errors.New("Invalid entry")
		}
		src, e := f.Open()
		if e != nil {
			return e
		}
		data, e := io.ReadAll(src)
		src.Close()
		if e != nil {
			return e
		}
		if e = write(p.Join(tmp, name), data, 0600); e != nil {
			return e
		}
	}
	if _, e = os.Stat(p.Join(tmp, "studio.mjs")); e != nil {
		return e
	}
	return os.Rename(tmp, dir)
}
func staged() (string, []byte) {
	m := manifest{}
	meta, _ := os.ReadFile(p.Join(root, "verified.json"))
	if json.Unmarshal(meta, &m) == nil && valid(m) && newer(m.Version, version) {
		b, e := os.ReadFile(p.Join(root, m.Sha256+".zip"))
		if e == nil && digest(b) == m.Sha256 {
			return m.Version, b
		}
	}
	return version, payload
}
func update(active string) {
	result := "offline"
	defer func() { _ = write(p.Join(root, "update-status.txt"), []byte(result), 0600) }()
	data, e := get(base+"update.json", 4096, time.Second*15)
	if e != nil {
		return
	}
	var m manifest
	if json.Unmarshal(data, &m) != nil || !valid(m) {
		result = "invalid"
		return
	}
	if !newer(m.Version, active) {
		result = "current"
		return
	}
	b, e := get(base+"LeHari-Chat-Studio.zip", 16<<20, time.Second*90)
	if e != nil {
		return
	}
	if digest(b) != m.Sha256 {
		result = "invalid"
		return
	}
	if write(p.Join(root, m.Sha256+".zip"), b, 0600) == nil && write(p.Join(root, "verified.json"), data, 0600) == nil {
		result = "ready " + m.Version
	}
}
func nodeBin() string {
	candidates := []string{p.Join(root, "runtime", "node"+suffix()), "/usr/local/bin/node", "/opt/homebrew/bin/node"}
	if path, e := exec.LookPath("node"); e == nil {
		candidates = append(candidates, path)
	}
	for _, candidate := range candidates {
		if p.IsAbs(candidate) {
			if out, e := exec.Command(candidate, "-v").Output(); e == nil && strings.HasPrefix(string(out), "v24.") {
				return candidate
			}
		}
	}
	status.Store("Preparing Node.js 24 · Pripremam Node.js 24")
	target := strings.Replace(runtime.GOOS, "windows", "win", 1) + "-" + strings.Replace(runtime.GOARCH, "amd64", "x64", 1)
	name := "node-v24.24.0-" + target
	ext := ".tar.gz"
	if runtime.GOOS == "windows" {
		ext = ".zip"
	}
	data, e := get("https://nodejs.org/dist/v24.24.0/"+name+ext, 160<<20, 5*time.Minute)
	must(e)
	if digest(data) != hashes[target] {
		panic("Runtime hash mismatch")
	}
	dest := candidates[0]
	save := func(r io.Reader) string {
		buf, e := io.ReadAll(io.LimitReader(r, 350<<20))
		must(e)
		must(write(dest, buf, 0700))
		return dest
	}
	if ext == ".zip" {
		z, e := zip.NewReader(bytes.NewReader(data), int64(len(data)))
		must(e)
		for _, f := range z.File {
			if f.Name == name+"/node.exe" {
				s, e := f.Open()
				must(e)
				defer s.Close()
				return save(s)
			}
		}
	} else {
		g, e := gzip.NewReader(bytes.NewReader(data))
		must(e)
		defer g.Close()
		t := tar.NewReader(g)
		for {
			f, e := t.Next()
			must(e)
			if f.Name == name+"/bin/node" || f.Name == "./"+name+"/bin/node" {
				return save(t)
			}
		}
	}
	panic("Missing runtime")
}
func suffix() string {
	if runtime.GOOS == "windows" {
		return ".exe"
	}
	return ""
}
func icon() {
	// Install once. Never replace an unrelated file with the same name.
	current, e := os.Executable()
	must(e)
	if runtime.GOOS == "windows" {
		dest := p.Join(desktop, product+".exe")
		if _, e := os.Lstat(dest); os.IsNotExist(e) {
			b, e := os.ReadFile(current)
			must(e)
			must(write(dest, b, 0700))
		}
	} else {
		source := p.Dir(p.Dir(p.Dir(current)))
		dest := p.Join(desktop, product+".app")
		if p.Ext(source) == ".app" {
			if _, e := os.Lstat(dest); os.IsNotExist(e) {
				must(exec.Command("/usr/bin/ditto", source, dest).Run())
			}
		}
	}
}
func live() bool {
	c := http.Client{Timeout: time.Millisecond * 400}
	r, e := c.Get(homeURL + "/health")
	if e != nil {
		return false
	}
	defer r.Body.Close()
	var h struct{ Service string }
	return json.NewDecoder(r.Body).Decode(&h) == nil && h.Service == "LeHari-Chat-Studio"
}
func open(url string) {
	if runtime.GOOS == "windows" {
		must(exec.Command("rundll32.exe", "url.dll,FileProtocolHandler", url).Start())
	} else {
		must(exec.Command("/usr/bin/open", url).Start())
	}
}

var status atomic.Value

func splash() *http.Server {
	ln, e := net.Listen("tcp4", "127.0.0.1:0")
	must(e)
	srv := &http.Server{ReadHeaderTimeout: time.Second * 5, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != ln.Addr().String() {
			http.Error(w, "Local only", 403)
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		if r.URL.Path == "/status" {
			fmt.Fprint(w, status.Load())
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		fmt.Fprint(w, progressHTML)
	})}
	go srv.Serve(ln)
	open("http://" + ln.Addr().String())
	return srv
}

//go:embed progress.html
var progressHTML string

func main() {
	home, e := os.UserHomeDir()
	must(e)
	desktop = desktopPath(home)
	app, e := os.UserConfigDir()
	must(e)
	root = p.Join(app, product)
	must(os.MkdirAll(root, 0700))
	fresh := false
	if _, e := os.Stat(p.Join(root, "installed")); os.IsNotExist(e) {
		fresh = true
	}
	if live() && !fresh {
		open(homeURL)
		return
	}
	status.Store("Starting Studio · Pokrećem Studio")
	server := splash()
	defer server.Close()
	defer func() {
		if r := recover(); r != nil {
			fmt.Fprintln(os.Stderr, r)
			write(p.Join(root, "startup.log"), []byte(fmt.Sprint(r)), 0600)
			status.Store("Setup paused. Check your internet connection and Node.js 24, then reopen LeHari Chat. · Provjeri vezu i Node.js 24 pa pokreni ponovo.")
			time.Sleep(time.Minute)
		}
	}()
	func() { defer func() { recover() }(); icon() }()
	active, b := staged()
	dir := p.Join(root, "studio-"+active+"-"+digest(b)[:10])
	if _, e := os.Stat(p.Join(dir, "studio.mjs")); os.IsNotExist(e) {
		must(extract(b, dir))
	}
	runtimePath := nodeBin()
	status.Store("Opening your workspace · Otvaram tvoj prostor")
	finished := make(chan struct{})
	go func() { update(active); close(finished) }()
	var cmd *exec.Cmd
	if !live() {
		cmd = exec.Command(runtimePath, "studio.mjs")
		cmd.Dir = dir
		cmd.Env = append(os.Environ(), "LEHARI_LAUNCHER="+root)
		if _, e := os.Stat(p.Join(root, "data-path.txt")); e == nil {
			if data, e := os.ReadFile(p.Join(root, "data-path.txt")); e == nil && p.IsAbs(strings.TrimSpace(string(data))) {
				cmd.Env = append(cmd.Env, "LEHARI_DATA="+strings.TrimSpace(string(data)))
			}
		}
		must(cmd.Start())
		for i := 0; i < 80 && !live(); i++ {
			time.Sleep(time.Millisecond * 125)
		}
		if !live() {
			cmd.Process.Kill()
			panic("Studio failed to start on 127.0.0.1:48372")
		}
	}
	must(write(p.Join(root, "installed"), []byte(active), 0600))
	status.Store("ready")
	time.Sleep(2500 * time.Millisecond)
	server.Close()
	<-finished
	if cmd != nil {
		cmd.Process.Release()
	}
}
