import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SfxAt } from "./Sfx";
import { bebas, COLORS, poppins, useTheme } from "./theme";

/** Blue MLBB-style diamond gem. */
export const Diamond: React.FC<{ size?: number }> = ({ size = 100 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 4px 8px rgba(0,60,180,0.5))" }}>
    <polygon points="18,32 50,6 82,32 50,96" fill="#2a7af0" />
    <polygon points="18,32 34,32 50,96" fill="#1b5fd6" />
    <polygon points="66,32 82,32 50,96" fill="#3d8dff" />
    <polygon points="34,32 66,32 50,96" fill="#2f86ff" />
    <polygon points="18,32 50,6 34,32" fill="#8cc8ff" />
    <polygon points="50,6 66,32 34,32" fill="#b9e0ff" />
    <polygon points="50,6 82,32 66,32" fill="#5aa8ff" />
  </svg>
);

export type Currency = "diamond" | "crests" | "coa" | "none";

type PriceState = { value: number | string; note?: string; label?: string };

const fmt = (v: number | string) => (typeof v === "number" ? v.toLocaleString("en-US") : v);

/**
 * Big themed price box. `changes` swap the value at given SECONDS with a punch
 * (e.g. 100 → 50 with note "-50% DAILY"). Pair with <DiamondBurst at={same time}>.
 */
export type PriceVariant = "solid" | "outline" | "ticket" | "glass";

export const PriceCard: React.FC<{
  label: string;
  value: number | string;
  note?: string;
  currency?: Currency;
  changes?: (PriceState & { at: number })[];
  width?: number;
  /** overall size multiplier (0.6 for side-by-side boxes) */
  size?: number;
  variant?: PriceVariant;
  /** diamonds burst out of the card on each change (for discounts) */
  burst?: boolean;
}> = ({ label, value, note, currency = "diamond", changes = [], width = 594, size = 1, variant = "solid", burst = false }) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const active = [...changes].filter((c) => c.at <= t).sort((a, b) => a.at - b.at).pop();
  const state: PriceState = active ? { label: active.label ?? label, value: active.value, note: active.note } : { label, value, note };
  const punch = active ? 1 + 0.2 * (1 - spring({ frame: frame - Math.round(active.at * fps), fps, config: { damping: 10, stiffness: 220 } })) : 1;

  const ticket = variant === "ticket";
  const box: React.CSSProperties =
    variant === "outline"
      ? { background: "rgba(8,8,12,0.8)", border: `5px solid ${theme.accent}`, borderRadius: 8 }
      : variant === "glass"
        ? { background: "linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))", border: "2px solid rgba(255,255,255,0.4)", borderRadius: 26, backdropFilter: "blur(12px)" }
        : ticket
          ? { background: COLORS.cream, border: "none", borderRadius: 14 }
          : { background: `linear-gradient(180deg, ${theme.cardFill}, ${theme.cardFill}dd)`, border: `4px solid ${theme.cardBorder}`, borderRadius: 20 };
  const labelColor = ticket ? COLORS.stampRed : variant === "outline" ? theme.accent : "rgba(255,235,225,0.85)";
  const valueColor = ticket ? "#111" : "#fff";

  return (
    <div
      style={{
        position: "relative",
        // grow with long numbers (e.g. 75,000 / 42,500) instead of overflowing the box
        minWidth: width * size,
        width: "fit-content",
        boxSizing: "border-box",
        ...box,
        padding: `${22 * size}px ${28 * size}px ${26 * size}px`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
      }}
    >
      {changes.map((c, i) => (
        <SfxAt key={i} at={c.at} sfx="pop4" />
      ))}
      {ticket && (
        <>
          <div style={{ position: "absolute", left: -16 * size, top: "50%", width: 32 * size, height: 32 * size, borderRadius: "50%", background: theme.dark, transform: "translateY(-50%)" }} />
          <div style={{ position: "absolute", right: -16 * size, top: "50%", width: 32 * size, height: 32 * size, borderRadius: "50%", background: theme.dark, transform: "translateY(-50%)" }} />
        </>
      )}
      <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: 44 * size, color: labelColor, textTransform: "uppercase", whiteSpace: "nowrap" }}>{state.label}</div>
      {ticket && <div style={{ width: "86%", borderTop: "3px dashed rgba(0,0,0,0.25)", margin: `${4 * size}px 0` }} />}
      <div style={{ display: "flex", alignItems: "center", gap: 18 * size, transform: `scale(${punch})` }}>
        <span style={{ fontFamily: poppins, fontWeight: 900, fontSize: 168 * size, lineHeight: 1.05, color: valueColor, letterSpacing: -4 * size }}>{fmt(state.value)}</span>
        {currency === "diamond" && <Diamond size={108 * size} />}
        {(currency === "crests" || currency === "coa") && (
          <span style={{ fontFamily: bebas, fontSize: 70 * size, color: ticket ? COLORS.stampRed : theme.accent, alignSelf: "flex-end", marginBottom: 22 * size }}>
            {currency === "crests" ? "CRESTS" : "COA"}
          </span>
        )}
      </div>
      {state.note && <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: 32 * size, color: ticket ? "#333" : theme.cardBorder, marginTop: -6 * size }}>{state.note}</div>}
      {burst &&
        changes.map((c, i) => <DiamondBurst key={`b${i}`} at={c.at} x={(width * size) / 2} y={90 * size} count={18} seed={`pc${i}${c.at}`} local />)}
    </div>
  );
};

/** Diamonds exploding outward with gravity. x/y in px of the whole frame, `at` in seconds. */
export const DiamondBurst: React.FC<{ at: number; x: number; y: number; count?: number; seed?: string; local?: boolean }> = ({ at, x, y, count = 26, seed = "burst", local = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = frame - Math.round(at * fps);
  const DUR = 75;
  if (rel < 0 || rel > DUR) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "visible", ...(local ? { zIndex: 5 } : {}) }}>
      {Array.from({ length: count }, (_, i) => {
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const speed = 9 + random(`${seed}s${i}`) * 20;
        const size = 26 + random(`${seed}z${i}`) * 34;
        const spin = (random(`${seed}r${i}`) - 0.5) * 16;
        const px = x + Math.cos(ang) * speed * rel;
        const py = y + Math.sin(ang) * speed * rel + 0.32 * rel * rel;
        const op = interpolate(rel, [DUR - 22, DUR], [1, 0], { extrapolateLeft: "clamp" });
        const sc = interpolate(rel, [0, 6], [0.2, 1], { extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ position: "absolute", left: px - size / 2, top: py - size / 2, opacity: op, transform: `scale(${sc}) rotate(${spin * rel}deg)` }}>
            <Diamond size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
