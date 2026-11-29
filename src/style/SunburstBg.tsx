import React, { createContext, useContext } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { useTheme } from "./theme";

/**
 * Background styles. Both are STATIC on purpose: constant full-screen motion (rotating rays) and noise
 * grain were what YouTube compression turned into blocks ("pixelated background" complaint).
 *  - "sunburst": radial gradient + soft rays + vignette (original style)
 *  - "aurora": two soft colour glows + a fine perspective grid (fresher look)
 */
export type BgStyle = "sunburst" | "aurora" | "slate";
const BgCtx = createContext<BgStyle>("sunburst");
export const BgStyleProvider = BgCtx.Provider;

export const SunburstBg: React.FC<{ cx?: number; cy?: number; rays?: number }> = ({ cx = 0.5, cy = 0.45, rays = 18 }) => {
  const style = useContext(BgCtx);
  const theme = useTheme();
  const { width, height } = useVideoConfig();

  if (style === "slate") {
    // "news desk" look for videos Claude researched itself: graphite, fine diagonal lines, accent glow on top
    return (
      <AbsoluteFill style={{ background: "linear-gradient(160deg, #1b1d26 0%, #0d0e14 60%, #07080c 100%)" }}>
        <svg width={width} height={height} style={{ position: "absolute", opacity: 0.07 }}>
          <defs>
            <pattern id="diag" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <line x1="0" y1="0" x2="0" y2="28" stroke="#ffffff" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width={width} height={height} fill="url(#diag)" />
        </svg>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 38% at 50% 0%, ${theme.accent}40 0%, transparent 75%)` }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 40% at 100% 100%, ${theme.bg}aa 0%, transparent 75%)` }} />
        <div style={{ position: "absolute", left: 0, top: 0, width, height: 6, background: theme.accent, opacity: 0.85 }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.5) 100%)" }} />
      </AbsoluteFill>
    );
  }

  if (style === "aurora") {
    return (
      <AbsoluteFill style={{ background: theme.dark }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 60% at 18% 22%, ${theme.bg} 0%, transparent 70%)` }} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 50% 55% at 85% 80%, ${theme.accent}33 0%, transparent 70%)` }} />
        <svg width={width} height={height} style={{ position: "absolute", opacity: 0.16 }}>
          <defs>
            <linearGradient id="gridfade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity="0" />
              <stop offset="100%" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id="gridmask">
              <rect width={width} height={height} fill="url(#gridfade)" />
            </mask>
          </defs>
          <g mask="url(#gridmask)" stroke={theme.accent} strokeWidth={1.5}>
            {Array.from({ length: 25 }, (_, i) => (
              <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={height} />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 80} x2={width} y2={i * 80} />
            ))}
          </g>
        </svg>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.55) 100%)" }} />
      </AbsoluteFill>
    );
  }

  const R = Math.hypot(width, height);
  const paths = Array.from({ length: rays }, (_, i) => {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = a0 + Math.PI / rays;
    return `M0 0 L${R * Math.cos(a0)} ${R * Math.sin(a0)} L${R * Math.cos(a1)} ${R * Math.sin(a1)} Z`;
  });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${cx * 100}% ${cy * 100}%, ${theme.bg} 0%, ${theme.dark} 78%)` }}>
      <svg width={width} height={height} style={{ position: "absolute", filter: "blur(22px)" }}>
        <g transform={`translate(${cx * width} ${cy * height}) rotate(8)`}>
          {paths.map((d, i) => (
            <path key={i} d={d} fill={theme.ray} />
          ))}
        </g>
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(0,0,0,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};
