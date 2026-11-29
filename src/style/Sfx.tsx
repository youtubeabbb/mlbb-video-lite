import React from "react";
import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";

/** Library of picked Botanica sounds (copied to public/sfx-used with clean names). Movement sounds only — no glitch/sparkle/riser. */
export const SFX = {
  whooshShort: { src: "sfx-used/whoosh-short.wav", volume: 0.3, lead: 0 },
  whooshMid: { src: "sfx-used/whoosh-mid.wav", volume: 0.22, lead: 0 },
  whooshLong: { src: "sfx-used/whoosh-long.wav", volume: 0.22, lead: 0 },
  whooshSoft: { src: "sfx-used/whoosh-soft.wav", volume: 0.2, lead: 0 },
  pop1: { src: "sfx-used/pop-1.wav", volume: 0.9, lead: 0.05 },
  pop2: { src: "sfx-used/pop-2.wav", volume: 0.9, lead: 0.05 },
  pop3: { src: "sfx-used/pop-3.wav", volume: 0.3, lead: 0.1 },
  pop4: { src: "sfx-used/pop-4.wav", volume: 0.3, lead: 0.12 },
} as const;

/** Master gain for all SFX (user wants them well under the voice-over). */
export const SFX_GAIN = 0.35;

export type SfxName = keyof typeof SFX;
export type SfxCue = { at: number; sfx: SfxName; volume?: number };

const POPS: SfxName[] = ["pop1", "pop3", "pop2", "pop4"];
/** Deterministic pop variation so repeated pops don't sound identical. */
export const popFor = (seed: number): SfxName => POPS[Math.abs(Math.round(seed * 7.3)) % POPS.length];

/** One sound at LOCAL seconds (relative to the enclosing Sequence). */
export const SfxAt: React.FC<{ at: number; sfx: SfxName; volume?: number }> = ({ at, sfx, volume }) => {
  const { fps } = useVideoConfig();
  const def = SFX[sfx];
  const start = Math.round((at - def.lead) * fps);
  return (
    <Sequence from={start} layout="none">
      <Audio src={staticFile(def.src)} volume={(volume ?? def.volume) * SFX_GAIN} />
    </Sequence>
  );
};

/** Plays sound effects at GLOBAL seconds (top level of the video). */
export const SfxTrack: React.FC<{ cues: SfxCue[] }> = ({ cues }) => (
  <>
    {cues.map((c, i) => (
      <SfxAt key={i} at={c.at} sfx={c.sfx} volume={c.volume} />
    ))}
  </>
);

/**
 * Background music: loops, fades in/out, and ducks to `duckVolume` inside `duck` frame ranges
 * (e.g. while entrance animations play).
 */
export const BedTrack: React.FC<{ src: string; volume?: number; fadeS?: number; duck?: [number, number][]; duckVolume?: number; boost?: [number, number, number][] }> = ({
  src,
  volume = 0.035,
  fadeS = 1,
  duck = [],
  duckVolume = 0.01,
  boost = [],
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const fade = Math.round(fadeS * fps);
  const ramp = Math.round(0.6 * fps);
  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) => {
        let v = interpolate(f, [0, fade, durationInFrames - fade, durationInFrames], [0, volume, volume, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        for (const [a, b] of duck) {
          if (f > a - ramp && f < b + ramp) {
            const k = interpolate(f, [a - ramp, a, b, b + ramp], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            v = Math.min(v, duckVolume + (v - duckVolume) * k);
          }
        }
        for (const [a, b, bv] of boost) {
          const k = interpolate(f, [a - ramp, a, b, b + ramp * 2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          if (k > 0) v = Math.max(v, bv * k * (a < ramp ? interpolate(f, [0, fade], [0, 1], { extrapolateRight: "clamp" }) : 1));
        }
        return v;
      }}
    />
  );
};
