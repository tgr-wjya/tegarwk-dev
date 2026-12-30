---
title: "timers"
summary: "zero-drift cross-platform cli timer in go with an auto-spawning daemon, windows named pipes + unix sockets, cgo-free sqlite history, and native desktop alerts."
year: 2026
order: 2
stack:
  - go
  - sqlite
  - named pipes
  - unix sockets
repoUrl: "https://github.com/tgr-wjya/timers"
metrics:
  - label: "platforms"
    value: "linux, macos, windows (amd64 & arm64)"
  - label: "ipc transport"
    value: "unix domain sockets / windows named pipes"
  - label: "persistence"
    value: "modernc.org/sqlite (wal, zero cgo)"
  - label: "install"
    value: "go install github.com/tgr-wjya/timers/cmd/timer@latest"
---

## why it exists

most desktop timers are either electron apps eating hundreds of megabytes of ram or quick scripts that drift the moment your laptop suspends or hits heavy cpu load. i wanted a single binary that stays out of the way, survives sleep cleanly, and runs natively across linux, macos, and windows.

## how it works

running any command like `timer 25m` pings a local unix domain socket on linux/macos or a windows named pipe (`\\.\pipe\timers-<user>` via `go-winio`). if the daemon is missing, the client spawns a detached background process (`Setsid` on unix, `HideWindow` + `CREATE_NO_WINDOW` on windows), waits for readiness, and sends the request.

instead of incrementing ticks on `time.Sleep`, every timer stores an absolute wall-clock target (`TargetEnd = StartedAt + Duration`). pausing captures elapsed duration and shifts `TargetEnd` on resume, so system suspend never causes drift. session history and daily completion stats go into pure-go sqlite (`modernc.org/sqlite`) with wal mode enabled and os-idiomatic paths (`XDG` on linux, `Application Support` on macos, `%AppData%` on windows).

output is tty-aware and enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` on windows consoles: interactive terminals get unicode clock glyphs, filament gauges, and osc 2 tab title updates, while piped stdout strips ansi codes cleanly.

## tradeoffs

notifications and audio avoid shell interpolation and console flashes by passing strings through `argv` (`osascript`) or XML-escaped environment variables (hidden powershell toast with PowerShell's registered AUMID). audio cascades from platform defaults to an atomically cached embedded 44.1 kHz wav chime via `//go:embed`. github actions tests across linux, macos, and windows and cross-compiles all six `CGO_ENABLED=0` targets, with goreleaser publishing archives on version tags.
