import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { BedTrack, Cue, Segment, Subtitles } from "../../style";
import { CardsView, EventView, Layout, OutroView, SectionDef, TitleView } from "../full/layouts";
import { VoApi } from "./vo";

/** Builds a video from sections + voice-over word timings (lite edition: VO plays straight through). */
export const FPS = 60;
const LEAD = 0.12;
const FILE_GAP = 0.3;
const TAIL = 1.2;

export type VideoConfig = { sections: SectionDef[]; vo: VoApi; dates: string[]; music: string; musicVolume?: number };
type Built = { def: SectionDef; g: number; layout: Layout; timeline?: { active: number; from?: number; dates?: string[] } };

export function buildTimeline(cfg: VideoConfig) {
  const { vo } = cfg;
  const sections: Built[] = [];
  const fileStart: number[] = [];
  let g = 0;
  for (let file = 0; file < vo.files.length; file++) {
    fileStart.push(g);
    const defs = cfg.sections.filter((s) => s.vo === file + 1);
    let prev = 0;
    defs.forEach((d) => {
      const idx = d.start ? vo.findPhrase(file, d.start, prev) : 0;
      prev = idx;
      const startT = d.start ? Math.max(0, vo.words[file][idx].t - LEAD) : 0;
      const p = (x: string | number) => (typeof x === "number" ? x : vo.words[file][vo.findPhrase(file, x, idx)].t - startT);
      const made = d.make(p);
      sections.push({ def: d, g: g + startT, layout: made.layout, timeline: made.timeline });
    });
    g += vo.dur[file] + (file < vo.files.length - 1 ? FILE_GAP : 0);
  }
  const cues: Cue[] = [];
  for (let file = 0; file < vo.files.length; file++) for (const c of vo.buildCues(file)) cues.push({ text: c.text, start: fileStart[file] + c.start, end: fileStart[file] + c.end });
  return { sections, fileStart, cues, total: g + TAIL };
}

const f = (s: number) => Math.round(s * FPS);

export function makeVideo(cfg: VideoConfig) {
  const B = buildTimeline(cfg);
  const Component: React.FC = () => (
    <AbsoluteFill style={{ background: "#000" }}>
      {B.sections.map((s, i) => {
        const end = B.sections[i + 1]?.g ?? B.total;
        const L = s.layout;
        const timeline = s.timeline ? { ...s.timeline, dates: s.timeline.dates ?? cfg.dates } : undefined;
        return (
          <Sequence key={i} from={f(s.g)} durationInFrames={Math.max(1, f(end) - f(s.g))}>
            {L.kind === "title" && <TitleView layout={L} theme={s.def.theme} />}
            {L.kind === "outro" && <OutroView layout={L} theme={s.def.theme} />}
            {(L.kind === "event" || L.kind === "cards") && (
              <Segment theme={s.def.theme} timeline={timeline}>
                {L.kind === "event" && <EventView layout={L} dur={end - s.g} />}
                {L.kind === "cards" && <CardsView layout={L} hasTimeline={!!timeline} />}
              </Segment>
            )}
          </Sequence>
        );
      })}
      {cfg.vo.files.map((src, i) => (
        <Sequence key={src} from={f(B.fileStart[i])} layout="none">
          <Audio src={staticFile(src)} />
        </Sequence>
      ))}
      <BedTrack src={cfg.music} volume={cfg.musicVolume ?? 0.05} />
      <Subtitles cues={B.cues} />
    </AbsoluteFill>
  );
  return { Component, durationInFrames: Math.ceil(B.total * FPS) };
}
