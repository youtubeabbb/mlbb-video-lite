/**
 * Voice-over word timings (from scripts/recognize.ps1 + scripts/align.mjs) and helpers to
 * look up script phrases → seconds, and to build subtitle cues.
 */
export type Word = { w: string; t: number; d: number };
export type VoCue = { text: string; start: number; end: number };

export type VoApi = {
  files: string[];
  dur: number[];
  words: Word[][];
  findPhrase: (file: number, phrase: string, fromIdx?: number) => number;
  buildCues: (file: number) => VoCue[];
};

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "");

export function createVo(data: unknown, files: string[], dur: number[]): VoApi {
  const words: Word[][] = (data as { files: { words: Word[] }[] }).files.map((f) => f.words);
  const normWords = words.map((ws) => ws.map((w) => norm(w.w)));

  /** Index of the first word of `phrase` in VO `file` (0-based), searching from word `fromIdx`. Throws if missing. */
  const findPhrase = (file: number, phrase: string, fromIdx = 0): number => {
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    const nw = normWords[file];
    for (let i = Math.max(0, fromIdx); i <= nw.length - toks.length; i++) {
      let ok = true;
      for (let k = 0; k < toks.length; k++) {
        if (nw[i + k] !== toks[k]) {
          ok = false;
          break;
        }
      }
      if (ok) return i;
    }
    throw new Error(`Phrase not found in VO${file + 1} after word ${fromIdx}: "${phrase}"`);
  };

  /** Subtitle phrases for one VO file, in that file's seconds. Breaks at punctuation, ≤7 words / ~40 chars. */
  const buildCues = (file: number): VoCue[] => {
    const ws = words[file];
    const groups: number[][] = [];
    let cur: number[] = [];
    ws.forEach((w, i) => {
      cur.push(i);
      const text = cur.map((k) => ws[k].w).join(" ");
      const punct = /[.,!?;:]$/.test(w.w);
      if ((punct && cur.length >= 2) || cur.length >= 7 || text.length > 40) {
        groups.push(cur);
        cur = [];
      }
    });
    if (cur.length) groups.push(cur);

    const cues = groups.map((g) => {
      const last = ws[g[g.length - 1]];
      return { text: g.map((k) => ws[k].w).join(" "), start: ws[g[0]].t, end: last.t + Math.max(last.d, 0.25) };
    });
    for (let i = 0; i < cues.length - 1; i++) {
      const gap = cues[i + 1].start - cues[i].end;
      cues[i].end = gap < 0.8 ? cues[i + 1].start : cues[i].end + 0.3;
    }
    return cues;
  };

  return { files, dur, words, findPhrase, buildCues };
}
