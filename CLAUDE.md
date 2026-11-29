# MLBB Video — Lite edition (Remotion)

Basic Mobile Legends news videos with Remotion 4 + React + TypeScript (1920×1080, 60 fps).
Step-by-step guide: [docs/GUIDE.md](docs/GUIDE.md).

- Windows + PowerShell: use `npm.cmd` / `npx.cmd`.
- Entry: `src/index.ts` → `src/Root.tsx` (register each video there). Engine: `src/videos/engine/`.
- Layouts (`src/videos/full/layouts.tsx`): `title`, `event`, `cards`, `outro`.
- Inputs live in `public/` (git-ignored): `Assets/`, `Script/`, `Voiceover/`, `Bg Music/`, `sfx-used/`.
- Check with `npm.cmd run typecheck` and `node scripts/stills.mjs <Composition> out/stills 0.4 <sec…>`.
- Render with `npx.cmd remotion render src/index.ts <Composition> out/<name>.mp4`.
- Keep music and SFX quieter than the voice-over.
