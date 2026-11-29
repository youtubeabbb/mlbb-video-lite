// Aligns a narration script to Windows-speech-recognizer word timings (from scripts/recognize.ps1).
// Usage: node scripts/align.mjs <script.txt> <out.json> <vo1.tsv>:<firstPara>-<lastPara> [<vo2.tsv>:<a>-<b> ...]
// Paragraphs = blank-line separated blocks of the script (0-based).
// Output: { files: [{ paragraphs:[{index, startWord}], words:[{w, t, d}] }] }  (t = seconds in that VO file)
import fs from "node:fs";

const [, , scriptPath, outPath, ...specs] = process.argv;
const paragraphs = fs
  .readFileSync(scriptPath, "utf8")
  .split(/\r?\n\s*\r?\n/)
  .map((p) => p.trim())
  .filter(Boolean);

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function numWords(n) {
  if (n < 20) return [ONES[n]];
  if (n < 100) return [TENS[Math.floor(n / 10)], ...(n % 10 ? [ONES[n % 10]] : [])];
  if (n < 1000) return [ONES[Math.floor(n / 100)], "hundred", ...(n % 100 ? numWords(n % 100) : [])];
  if (n >= 2000 && n < 2100) return ["twenty", ...numWords(n % 100)]; // years: "twenty twenty-seven"
  if (n < 1000000) return [...numWords(Math.floor(n / 1000)), "thousand", ...(n % 1000 ? numWords(n % 1000) : [])];
  return [String(n)];
}
const norm = (s) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "");

/** Script tokens: display word + the normalized tokens it is spoken as. */
function tokenize(text) {
  const out = [];
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    const m = raw.replace(/,/g, "").match(/^(\d+)(.*)$/);
    let spoken;
    if (m) spoken = [...numWords(parseInt(m[1], 10)), ...m[2].split(/[-–%]/).map(norm).filter(Boolean)];
    else spoken = raw.split(/[-–]/).map(norm).filter(Boolean);
    out.push({ display: raw, spoken: spoken.length ? spoken : [norm(raw) || raw] });
  }
  return out;
}

function sim(a, b) {
  if (a === b) return 3;
  if (a.length >= 3 && b.length >= 3 && (a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)))) return 1;
  return -1;
}

const result = { files: [] };
for (const spec of specs) {
  const [tsv, range] = spec.split(":").length > 2 ? [spec.slice(0, spec.lastIndexOf(":")), spec.slice(spec.lastIndexOf(":") + 1)] : spec.split(":");
  const [pa, pb] = range.split("-").map(Number);
  const rec = fs
    .readFileSync(tsv, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      const [t, d, w] = l.split("\t");
      return { t: +t, d: +d, w: norm(w) };
    })
    .filter((r) => r.w);

  // flatten script → spoken tokens, remembering which display word each belongs to
  const disp = [];
  const toks = [];
  const paraStart = [];
  for (let p = pa; p <= pb; p++) {
    paraStart.push({ index: p, startWord: disp.length });
    for (const tk of tokenize(paragraphs[p])) {
      const di = disp.length;
      disp.push({ w: tk.display, t: NaN, d: 0 });
      for (const s of tk.spoken) toks.push({ s, di });
    }
  }

  // Needleman–Wunsch (score + traceback), gap = -1
  const n = toks.length, m = rec.length, G = -1;
  const W = m + 1;
  const score = new Float32Array((n + 1) * W);
  const back = new Uint8Array((n + 1) * W); // 0 diag, 1 up (skip script tok), 2 left (skip rec)
  for (let i = 1; i <= n; i++) { score[i * W] = i * G; back[i * W] = 1; }
  for (let j = 1; j <= m; j++) { score[j] = j * G; back[j] = 2; }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const d = score[(i - 1) * W + j - 1] + sim(toks[i - 1].s, rec[j - 1].w);
      const u = score[(i - 1) * W + j] + G;
      const l = score[i * W + j - 1] + G;
      let best = d, b = 0;
      if (u > best) { best = u; b = 1; }
      if (l > best) { best = l; b = 2; }
      score[i * W + j] = best; back[i * W + j] = b;
    }
  }
  let i = n, j = m, matched = 0;
  while (i > 0 && j > 0) {
    const b = back[i * W + j];
    if (b === 0) {
      if (sim(toks[i - 1].s, rec[j - 1].w) > 0) {
        const dw = disp[toks[i - 1].di];
        if (Number.isNaN(dw.t) || rec[j - 1].t < dw.t) dw.t = rec[j - 1].t; // earliest token = word start
        dw.d = Math.max(dw.d, rec[j - 1].t + rec[j - 1].d - dw.t);
        matched++;
      }
      i--; j--;
    } else if (b === 1) i--;
    else j--;
  }

  // interpolate unmatched words between anchors (by character count)
  const anchors = disp.map((d, k) => (Number.isNaN(d.t) ? -1 : k)).filter((k) => k >= 0);
  const end = rec.length ? rec[rec.length - 1].t + rec[rec.length - 1].d : 0;
  const fill = (from, to, t0, t1) => {
    const chars = disp.slice(from, to).map((d) => d.w.length + 1);
    const total = chars.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    for (let k = from; k < to; k++) { disp[k].t = t0 + ((t1 - t0) * acc) / total; acc += chars[k - from]; }
  };
  if (anchors.length) {
    fill(0, anchors[0], 0, disp[anchors[0]].t);
    for (let a = 0; a < anchors.length - 1; a++) fill(anchors[a] + 1, anchors[a + 1], disp[anchors[a]].t + disp[anchors[a]].d, disp[anchors[a + 1]].t);
    const last = anchors[anchors.length - 1];
    fill(last + 1, disp.length, disp[last].t + disp[last].d, end);
  }
  // enforce monotonic times
  for (let k = 1; k < disp.length; k++) if (disp[k].t < disp[k - 1].t) disp[k].t = disp[k - 1].t;

  const wordsMatched = disp.filter((_, k) => anchors.includes(k)).length;
  console.error(`${tsv}: paragraphs ${pa}-${pb}, script words ${disp.length}, recognized ${m}, anchored words ${wordsMatched} (${Math.round((100 * wordsMatched) / disp.length)}%)`);
  result.files.push({
    paragraphs: paraStart,
    words: disp.map((d) => ({ w: d.w, t: Math.round(d.t * 1000) / 1000, d: Math.round(d.d * 1000) / 1000 })),
  });
}
fs.writeFileSync(outPath, JSON.stringify(result));
console.error(`wrote ${outPath}`);
