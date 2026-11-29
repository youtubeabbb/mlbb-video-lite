import React from "react";
import { AbsoluteFill } from "remotion";
import { SunburstBg } from "./SunburstBg";
import { TimelineBar } from "./TimelineBar";
import { THEMES, ThemeName, ThemeProvider } from "./theme";

/** One topic block: themed background + optional timeline bar. Put cards inside as children. */
export const Segment: React.FC<{
  theme: ThemeName;
  timeline?: { dates: string[]; active: number; from?: number; moves?: { at: number; to: number }[] };
  children?: React.ReactNode;
}> = ({ theme, timeline, children }) => (
  <ThemeProvider value={THEMES[theme]}>
    <AbsoluteFill>
      <SunburstBg />
      {timeline && <TimelineBar {...timeline} />}
      {children}
    </AbsoluteFill>
  </ThemeProvider>
);
