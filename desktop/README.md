# LeHari Chat launcher 2.3

Copy ../downloads/LeHari-Chat-Studio.zip to payload.zip and ../downloads/update.json to update.json in an isolated copy of this directory. Run `go test .` and `go build -trimpath .` on macOS or Windows. For Windows builds add `-ldflags="-H windowsgui"`. The Mac app bundles both architectures and a local ad hoc signature.

On each server start, check the GitHub manifest. Verify Ed25519 on the UTF-8 version, newline and lowercase SHA-256, then check the downloaded ZIP. Install the verified newer Studio on next server start. The binary and runtime are separate from this update channel. Keep signing keys out of the repository. Replace desktop launchers manually for new runtime pins. The embedded payload works offline with a compatible Node 24. The launcher never downloads an executable runtime without matching its pinned SHA-256.

Studio uses ~/.lehari-chat by default. Point data-path.txt in the LeHari Chat user configuration directory to an existing absolute data directory for an earlier local installation. Close Studio before moving a database.
