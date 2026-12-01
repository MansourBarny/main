---
name: machine-constraints
description: "User's Windows laptop is weak (i5-8250U, 8 GB RAM, no GPU, C: nearly full) — affects video rendering/transcription choices"
metadata:
  node_type: memory
  type: project
  originSessionId: ec5e4c2a-9970-4e67-805e-73bd290bf57c
  modified: 2026-12-01T21:10:07.920Z
---

Laptop: i5-8250U (4c/8t), 8 GB RAM, Intel UHD 620, single C: drive that is nearly full (~1-3 GB free on 2026-12-01). faster-whisper large-v3-turbo failed to load (mkl_malloc) because commit memory is tight; whisper.cpp (ggml large-v3-turbo q5_0) works. Use system Chrome via Playwright channel="chrome" instead of downloading browsers.

**Why:** discovered while building the reels pipeline ([[islamic-reels-style]]).
**How to apply:** prefer low-RAM tools, avoid big downloads, check free disk before heavy work.
