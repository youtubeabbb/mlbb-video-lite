# Guide (lite edition)

## 1. Research

Search the web for upcoming MLBB events, skins, heroes and tournaments (official MLBB channels and
esports/news sites). Note where each fact came from and whether it is official or a leak.

## 2. Script

Plain text, one paragraph per topic. Start with "In this video, we will talk about …", start each
paragraph with a short transition ("Next, let's talk about …"), and end with "That's all for today.
See you in the next video." Each paragraph becomes one section of the video.

## 3. Materials

Put images in `public/Assets/`, the script in `public/Script/`, the voice-over in `public/Voiceover/`,
a music track in `public/Bg Music/`. Use clear file names.

## 4. Word timings

```powershell
ffmpeg -i "public/Voiceover/vo.mp3" -ac 1 -ar 16000 vo.wav
powershell -File scripts/recognize.ps1 -Wav vo.wav -Out vo.tsv
node scripts/align.mjs "public/Script/script.txt" src/videos/my/vo-words.json vo.tsv:0-9
```

(`0-9` = the paragraph numbers spoken in that file.)

## 5. Build the video

Create `src/videos/my/`:

- `vo.ts` — `export const VO = createVo(data, ["Voiceover/vo.mp3"], [<duration in seconds>]);`
- `sections.tsx` — an array of `SectionDef`: `{ vo: 1, start: "<first words of the paragraph>", theme: "purple", make: (p) => ({ layout: … }) }`.
  Inside `make`, `p("phrase")` gives the time of a phrase in seconds from the section start.
- `MyVideo.tsx` — `const v = makeVideo({ sections: SECTIONS, vo: VO, dates: [...chapter names], music: "Bg Music/music.mp3" });`
  export `v.Component` and `v.durationInFrames`, then register it in `src/Root.tsx`.

Layouts: `title` (heading + up to 4 images), `event` (screenshots on the left, title/price/list boxes
on the right), `cards` (a row of images), `outro` (thumbnails + closing card).

## 6. Check and render

```powershell
npm.cmd run typecheck
node scripts/stills.mjs MyVideo out/stills 0.4 5 30 60 90
npx.cmd remotion render src/index.ts MyVideo out/my-video.mp4
```
