import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SfxAt } from "./Sfx";
import { poppins, useTheme } from "./theme";

export type TimelineMove = { at: number; to: number };

/**
 * Date timeline across the top. `from` = previous active index → slides to `active` at the start.
 * `moves` slide the active dot to another index at given SECONDS (each slide plays a soft whoosh).
 */
export const TimelineBar: React.FC<{ dates: string[]; active: number; from?: number; moves?: TimelineMove[] }> = ({ dates, active, from, moves = [] }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const steps = [{ at: 0, from: from ?? active, to: active }, ...moves.map((m, i) => ({ at: m.at, from: i === 0 ? active : moves[i - 1].to, to: m.to }))];
  const cur = [...steps].filter((s) => frame >= Math.round(s.at * fps)).pop() ?? steps[0];
  const p = cur.from === cur.to ? 1 : spring({ frame: frame - Math.round(cur.at * fps), fps, config: { damping: 200 }, durationInFrames: 30 });
  const pos = interpolate(p, [0, 1], [cur.from, cur.to]);

  const x0 = width * 0.07;
  const x1 = width * 0.93;
  const y = 63;
  const n = dates.length;
  const xi = (i: number) => x0 + ((x1 - x0) * i) / Math.max(1, n - 1);
  const xPos = x0 + ((x1 - x0) * pos) / Math.max(1, n - 1);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width, height: 140 }}>
      {steps
        .filter((s) => s.from !== s.to)
        .map((s, i) => (
          <SfxAt key={i} at={s.at} sfx="whooshSoft" volume={0.15} />
        ))}
      <svg width={width} height={140} style={{ position: "absolute" }}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="rgba(255,255,255,0.16)" strokeWidth={3} />
        <line x1={x0} y1={y} x2={xPos} y2={y} stroke={theme.accent} strokeWidth={3} opacity={0.75} />
        {dates.map((_, i) => (
          <circle key={i} cx={xi(i)} cy={y} r={7} fill={i <= pos + 0.001 ? theme.accent : "rgba(255,255,255,0.35)"} />
        ))}
        <circle cx={xPos} cy={y} r={14} fill={theme.accent} style={{ filter: `drop-shadow(0 0 10px ${theme.accent})` }} />
      </svg>
      {dates.map((d, i) => {
        const isActive = Math.abs(pos - i) < 0.5;
        return (
          <div
            key={d + i}
            style={{
              position: "absolute",
              left: xi(i),
              top: 84,
              transform: "translateX(-50%)",
              fontFamily: poppins,
              fontWeight: isActive ? 800 : 700,
              fontSize: isActive ? 29 : 22,
              color: isActive ? "#fff" : "rgba(200,200,210,0.55)",
              whiteSpace: "nowrap",
            }}
          >
            {d}
          </div>
        );
      })}
    </div>
  );
};
