---
title: "timers"
summary: "zero-drift cli timer in go with an auto-spawning unix socket daemon, cgo-free sqlite history, and native desktop alerts."
year: 2026
order: 2
stack:
  - go
  - sqlite
  - unix sockets
  - pipewire
repoUrl: "https://github.com/tgr-wjya/timers"
metrics:
  - label: "clock model"
    value: "wall-clock TargetEnd (suspend-safe)"
  - label: "ipc transport"
    value: "unix domain sockets / named pipes"
  - label: "persistence"
    value: "modernc.org/sqlite (wal, zero cgo)"
  - label: "audio fallback"
    value: "pipewire -> pulse -> alsa -> embedded wav"
---

## why it exists

most desktop timers are either electron apps eating hundreds of megabytes of ram or quick scripts that drift the moment your laptop suspends or hits heavy cpu load. i wanted a single binary that stays out of the way, survives sleep cleanly, and integrates properly with linux desktop tooling.

## how it works

running any command like `timer 25m` pings a local unix domain socket (or named pipe on windows). if the daemon is missing or the socket is stale, the client automatically spawns a detached background process, waits for readiness, and sends the request.

instead of incrementing ticks on `time.Sleep`, every timer stores an absolute wall-clock target (`TargetEnd = StartedAt + Duration`). pausing captures elapsed duration and shifts `TargetEnd` on resume, so system suspend never causes drift. session history and daily completion stats go into pure-go sqlite (`modernc.org/sqlite`) with wal mode enabled, so there is no cgo toolchain required to cross-compile.

output is tty-aware: interactive terminals get unicode clock glyphs, filament gauges, and osc 2 tab title updates, while piped stdout strips ansi codes cleanly.

## tradeoffs

platform process detachment lives in separate `proc_unix.go` (`Setsid: true`) and `proc_windows.go` files rather than wrapping everything in a premature abstraction layer. desktop notifications invoke native tools (`notify-send`, `osascript`, windows toast), and audio cascades from pipewire (`pw-play`) down to pulseaudio, alsa, an embedded 44.1 khz wav chime via `//go:embed`, and finally the terminal bell. it favors predictable zero-dependency builds over custom gui polish.
