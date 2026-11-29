import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, poppins } from "./theme";

/** One subtitle cue. start/end in SECONDS of the whole video. */
export type Cue = { text: string; start: number; end: number };

/** Bottom-centered phrase on a black box, hard cut between phrases. Place it last (on top). */
export const Subtitles: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 42, pointerEvents: "none" }}>
      <div
        style={{
          background: COLORS.subtitleBox,
          color: "#fff",
          fontFamily: poppins,
          fontWeight: 800,
          fontSize: 60,
          lineHeight: 1.18,
          padding: "12px 28px",
          maxWidth: 1720,
          textAlign: "center",
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};
