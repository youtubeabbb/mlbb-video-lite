import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { popFor, SfxAt, SfxName } from "./Sfx";

export type AppearFrom = "pop" | "right" | "left" | "up" | "fade";

const DEFAULT_SFX: Record<AppearFrom, SfxName> = {
  pop: "pop1",
  right: "whooshShort",
  left: "whooshShort",
  up: "whooshSoft",
  fade: "whooshSoft",
};

/**
 * Positions + animates any element. Times are in SECONDS relative to the parent <Sequence>.
 * Every entrance plays a matching movement SFX automatically (pass sfx={null} to silence,
 * or a name to override). Before `at` it renders nothing; after `until` it fades out.
 */
export const Appear: React.FC<{
  at?: number;
  until?: number;
  from?: AppearFrom;
  sfx?: SfxName | null;
  sfxVolume?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at = 0, until, from = "pop", sfx, sfxVolume, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = Math.round(at * fps);
  const OUT = 8;
  const end = until === undefined ? Infinity : Math.round(until * fps);
  const sound = sfx === null ? null : sfx ?? (from === "pop" ? popFor(at) : DEFAULT_SFX[from]);
  const audio = sound ? <SfxAt at={at} sfx={sound} volume={sfxVolume} /> : null;

  if (frame < start || frame >= end + OUT) return audio;

  const p = spring({ frame: frame - start, fps, config: { damping: 13, stiffness: 190, mass: 0.6 } });
  const outP = until === undefined ? 1 : interpolate(frame, [end, end + OUT], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  let transform = "";
  if (from === "pop") transform = `scale(${interpolate(p, [0, 1], [0.55, 1])})`;
  if (from === "right") transform = `translateX(${(1 - p) * 70}px)`;
  if (from === "left") transform = `translateX(${(1 - p) * -70}px)`;
  if (from === "up") transform = `translateY(${(1 - p) * 50}px)`;

  return (
    <>
      {audio}
      <div style={{ ...style, opacity: Math.min(1, p * 1.6) * outP, transform }}>{children}</div>
    </>
  );
};
