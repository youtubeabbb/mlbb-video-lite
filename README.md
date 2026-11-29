# MLBB Video — Lite edition

A basic, code-driven way to make Mobile Legends: Bang Bang news videos (1920×1080, 60 fps) with
[Remotion](https://www.remotion.dev/) 4 + React + TypeScript. This is the **lite edition**: a simple
engine and a few layouts.

**AI agents: read [CLAUDE.md](CLAUDE.md) and [docs/GUIDE.md](docs/GUIDE.md).**

## Setup (Windows)

```powershell
git clone https://github.com/youtubeabbb/mlbb-video-lite.git
cd mlbb-video-lite
powershell -ExecutionPolicy Bypass -File scripts/setup.ps1
npm.cmd run render:demo
```

## What's included

| Path | What |
|---|---|
| `src/style/` | Cards, title boxes, price cards, name lists, subtitles, timeline bar, background, movement SFX |
| `src/videos/engine/` | `createVo` (word timings → phrase lookup + subtitles) and `makeVideo` (sections on one timeline) |
| `src/videos/full/layouts.tsx` | Layouts: `title`, `event` (screenshots + side boxes), `cards`, `outro` |
| `scripts/` | Offline speech recognizer, script alignment, multi-still renderer, setup |

Media (`public/`) is never committed — add your own voice-over, images and music.
