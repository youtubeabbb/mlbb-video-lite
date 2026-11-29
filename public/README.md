# public/ — media inputs (NOT in git)

Everything here is the owner's media or licensed content, so it is git-ignored. Recreate it like this:

| Folder | Contents | Notes |
|---|---|---|
| `Assets/` | Screenshots (.jpg/.png), skin entrance videos, phone screen recordings (.mp4) | Changes every video. Sometimes also holds the narration text. |
| `Script/` | `in this video,.txt` — narration **or** an editing brief | Check which one it is. |
| `Voiceover/` | Narration audio, 2–3 parts (`1.mp3`, `2.mp3` …) | |
| `Bg Music/` | `BACKGROUND MUSIC.mp3` (one track, looped) | |
| `Reference/` | The original style-reference video | Analysed into STYLE_GUIDE.md. |
| `SFX/` | Botanica v4 + v5 SFX packs (licensed to the owner) | Never commit or share. |
| `sfx-used/` | The picked sounds with clean names (copied from `SFX/`) | See table below. |

## sfx-used/ → source file in the Botanica packs

| File | Source |
|---|---|
| `whoosh-short.wav` | Botanica v4 › Transition › Whoosh › `Deep, Mini, Whoosh (13).wav` |
| `whoosh-mid.wav` | Botanica v4 › Transition › Whoosh › `Deep, Mini, Whoosh (14).wav` |
| `whoosh-long.wav` | Botanica v4 › Transition › Whoosh › `Deep, Mini, Whoosh (15).wav` |
| `whoosh-soft.wav` | Botanica v4 › Transition › Whoosh › `Deep, Mini, Whoosh (1).wav` |
| `pop-1.wav` | Botanica v5 › UI Kit › Pop › `Pop, Button, Scale, Transform, Ui_4.wav` |
| `pop-2.wav` | Botanica v5 › UI Kit › Pop › `Pop, Button, Scale, Transform, Ui_5.wav` |
| `pop-3.wav` | Botanica v5 › UI Kit › Pop › `Pop, Button, Scale, Transform, Ui_20.wav` |
| `pop-4.wav` | Botanica v5 › UI Kit › Pop › `Pop, Button, Scale, Transform, Ui_16.wav` |
