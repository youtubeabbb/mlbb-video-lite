import React from "react";
import { Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SfxAt } from "./Sfx";
import { hqSrc } from "./hq";
import { bebas, COLORS, poppins, useTheme } from "./theme";

const resolveSrc = (src: string) => (/^(https?:|data:)/.test(src) ? src : staticFile(src));

/** Muted screen-recording clip shown inside a card. Times in seconds of the source file. */
export type CardVideo = { src: string; startFrom?: number };

/**
 * In-game screenshot card with themed border, optional caption strip. `src` is relative to public/.
 * Pass `video` instead of `src` to show a muted screen recording.
 * `unit` renders the whole card `unit`× larger (border, radius, caption) — used to lay a card out BIG and
 * shrink it with a transform (never enlarge a small raster: that is what made the old intros blurry).
 * No continuous push-in: re-sampling the image every frame made screenshots soft and shimmery.
 */
export const ScreenshotCard: React.FC<{ src?: string; video?: CardVideo; caption?: string; width?: number; aspect?: number; fit?: "cover" | "contain"; unit?: number }> = ({
  src,
  video,
  caption,
  width = 985,
  aspect = 2.1,
  fit = "cover",
  unit = 1,
}) => {
  const theme = useTheme();
  const { fps } = useVideoConfig();
  const cs = Math.min(1, Math.max(0.5, width / unit / 900)) * unit;
  return (
    <div
      style={{
        width,
        borderRadius: 18 * unit,
        overflow: "hidden",
        border: `${4 * unit}px solid ${theme.cardBorder}`,
        boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
        background: "#000",
      }}
    >
      <div style={{ width: "100%", height: width / aspect, overflow: "hidden" }}>
        {video ? (
          <OffthreadVideo
            src={resolveSrc(video.src)}
            muted
            startFrom={Math.round((video.startFrom ?? 0) * fps)}
            style={{ width: "100%", height: "100%", objectFit: fit }}
          />
        ) : src ? (
          <Img src={resolveSrc(hqSrc(src, width, width / aspect, fit))} style={{ width: "100%", height: "100%", objectFit: fit }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              background: `linear-gradient(135deg, ${theme.cardFill}, #111)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "rgba(255,255,255,0.25)",
              fontFamily: bebas,
              fontSize: 90,
            }}
          >
            SCREENSHOT
          </div>
        )}
      </div>
      {caption && (
        <div
          style={{
            height: 64 * cs,
            background: theme.cardFill,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontFamily: poppins,
            fontWeight: 800,
            fontSize: 34 * cs,
            textTransform: "uppercase",
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};

/** Mini calendar tile: red strip with month, white body with day number, optional caption under the day. */
export const DateChip: React.FC<{ month: string; day: number | string; caption?: string; scale?: number }> = ({
  month,
  day,
  caption,
  scale = 1,
}) => (
  <div
    style={{
      width: 118 * scale,
      borderRadius: 12 * scale,
      overflow: "hidden",
      boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
      flexShrink: 0,
    }}
  >
    <div
      style={{
        height: 44 * scale,
        background: COLORS.calendarRed,
        color: "#fff",
        fontFamily: poppins,
        fontWeight: 800,
        fontSize: 28 * scale,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textTransform: "uppercase",
      }}
    >
      {month}
    </div>
    <div
      style={{
        background: "#fff",
        color: "#111",
        fontFamily: poppins,
        fontWeight: 800,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `${6 * scale}px 0 ${caption ? 8 * scale : 6 * scale}px`,
      }}
    >
      <div style={{ fontSize: 64 * scale, lineHeight: 1.1 }}>{day}</div>
      {caption && <div style={{ fontSize: 14 * scale, fontWeight: 800, textTransform: "uppercase" }}>{caption}</div>}
    </div>
  </div>
);

/**
 * Box design variants (user wants the right-side box style to change between sections):
 * panel = dark solid · ribbon = accent header bar · glass = frosted translucent · outline = thick accent border + corner brackets ·
 * split = accent side stripe with gradient.
 */
export type BoxVariant = "panel" | "ribbon" | "glass" | "outline" | "split";

export const boxStyle = (variant: BoxVariant, theme: { accent: string; cardBorder: string; cardFill: string; dark: string }): React.CSSProperties => {
  const base: React.CSSProperties = { boxSizing: "border-box", borderRadius: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.5)", position: "relative" };
  switch (variant) {
    case "ribbon":
      return { ...base, background: COLORS.panel, border: `2px solid ${theme.cardBorder}55`, overflow: "hidden" };
    case "glass":
      return { ...base, background: "linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))", border: "2px solid rgba(255,255,255,0.35)", backdropFilter: "blur(14px)", borderRadius: 22 };
    case "outline":
      return { ...base, background: "rgba(8,8,12,0.78)", border: `4px solid ${theme.accent}`, borderRadius: 6 };
    case "split":
      return { ...base, background: `linear-gradient(90deg, ${theme.cardFill}ee, rgba(10,10,14,0.94) 55%)`, borderLeft: `14px solid ${theme.accent}`, borderRadius: 8 };
    default:
      return { ...base, background: COLORS.panel, border: `2px solid ${theme.cardBorder}40` };
  }
};

/** Small L-shaped corner brackets used by the "outline" variant. */
export const CornerBrackets: React.FC<{ color: string; size?: number; inset?: number }> = ({ color, size = 26, inset = -12 }) => {
  const s: React.CSSProperties = { position: "absolute", width: size, height: size, borderColor: color, borderStyle: "solid", borderWidth: 0 };
  return (
    <>
      <div style={{ ...s, left: inset, top: inset, borderLeftWidth: 5, borderTopWidth: 5 }} />
      <div style={{ ...s, right: inset, top: inset, borderRightWidth: 5, borderTopWidth: 5 }} />
      <div style={{ ...s, left: inset, bottom: inset, borderLeftWidth: 5, borderBottomWidth: 5 }} />
      <div style={{ ...s, right: inset, bottom: inset, borderRightWidth: 5, borderBottomWidth: 5 }} />
    </>
  );
};

/** Title card: optional date chip, kicker, condensed headline (use \n for line breaks), server pill. `variant` changes the box design. */
export const TitleCard: React.FC<{
  title: string;
  kicker?: string;
  date?: { month: string; day: number | string };
  server?: string | false;
  width?: number;
  variant?: BoxVariant;
}> = ({ title, kicker, date, server = "ORIGINAL SERVER", width = 660, variant = "panel" }) => {
  const theme = useTheme();
  const ribbon = variant === "ribbon";
  return (
    <div style={{ minWidth: width, display: "inline-flex", flexDirection: "column", ...boxStyle(variant, theme) }}>
      {variant === "outline" && <CornerBrackets color={COLORS.cream} />}
      {ribbon && kicker && (
        <div style={{ background: theme.accent, color: "#111", fontFamily: poppins, fontWeight: 900, fontSize: 24, padding: "8px 28px", textTransform: "uppercase", letterSpacing: 1 }}>
          {kicker}
        </div>
      )}
      <div style={{ display: "flex", gap: 24, alignItems: "center", padding: "24px 32px 26px 28px" }}>
      {date && <DateChip month={date.month} day={date.day} />}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        {kicker && !ribbon && (
          <div style={{ color: variant === "glass" ? COLORS.cream : theme.accent, fontFamily: poppins, fontWeight: 800, fontSize: 26, textTransform: "uppercase", letterSpacing: 0.5 }}>
            {kicker}
          </div>
        )}
        <div style={{ color: "#fff", fontFamily: bebas, fontSize: 82, lineHeight: 0.95, whiteSpace: "pre", textTransform: "uppercase" }}>
          {title}
        </div>
        {server && (
          <div
            style={{
              marginTop: 12,
              background: COLORS.serverGreen,
              color: "#fff",
              borderRadius: 999,
              padding: "4px 20px",
              fontFamily: poppins,
              fontWeight: 700,
              fontSize: 23,
              textTransform: "uppercase",
            }}
          >
            • {server}
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

/** Section heading: small accent kicker over a big condensed title. */
export const Heading: React.FC<{ title: string; kicker?: string; size?: number; align?: "left" | "center" }> = ({
  title,
  kicker,
  size = 110,
  align = "center",
}) => {
  const theme = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
      {kicker && (
        <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: size * 0.26, color: theme.accent, textTransform: "uppercase", letterSpacing: 1 }}>{kicker}</div>
      )}
      <div style={{ fontFamily: bebas, fontSize: size, lineHeight: 0.95, color: "#fff", textTransform: "uppercase", textShadow: "0 6px 24px rgba(0,0,0,0.5)" }}>
        {title}
      </div>
    </div>
  );
};

/** Small rounded pill. cream = "EVENT LASTS 31 DAYS", dark = secondary info, accent = themed. */
export const InfoPill: React.FC<{ text: string; variant?: "cream" | "dark" | "accent"; size?: number }> = ({
  text,
  variant = "cream",
  size = 30,
}) => {
  const theme = useTheme();
  const bg = variant === "cream" ? COLORS.cream : variant === "dark" ? COLORS.panel : theme.cardFill;
  const color = variant === "cream" ? "#111" : "#fff";
  return (
    <div
      style={{
        display: "inline-block",
        background: bg,
        color,
        fontFamily: poppins,
        fontWeight: 800,
        fontSize: size,
        padding: "8px 24px",
        borderRadius: 10,
        textTransform: "uppercase",
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
        border: variant === "dark" ? `2px solid ${theme.cardBorder}55` : undefined,
      }}
    >
      {text}
    </div>
  );
};

/** Corner tag on a screenshot: small red kicker + condensed label on cream. */
export const CornerTag: React.FC<{ label: string; kicker?: string }> = ({ label, kicker }) => (
  <div
    style={{
      display: "inline-flex",
      flexDirection: "column",
      background: COLORS.cream,
      borderRadius: 6,
      padding: "4px 16px 2px",
      borderLeft: `8px solid ${COLORS.stampRed}`,
      boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
    }}
  >
    {kicker && <div style={{ fontFamily: poppins, fontWeight: 800, fontSize: 14, color: COLORS.stampRed, textTransform: "uppercase" }}>{kicker}</div>}
    <div style={{ fontFamily: bebas, fontSize: 46, lineHeight: 1, color: "#111", textTransform: "uppercase" }}>{label}</div>
  </div>
);

/** Slanted red banner ("GIFT X2", "SEPARATE EVENT") with optional white sub strip. */
export const Stamp: React.FC<{ text: string; sub?: string; color?: string; rotate?: number }> = ({
  text,
  sub,
  color = COLORS.stampRed,
  rotate = -3,
}) => (
  <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", transform: `rotate(${rotate}deg)` }}>
    <div
      style={{
        background: color,
        transform: "skewX(-10deg)",
        padding: "2px 34px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ transform: "skewX(10deg)", fontFamily: bebas, fontSize: 100, lineHeight: 1, color: "#fff", textTransform: "uppercase" }}>{text}</div>
    </div>
    {sub && (
      <div style={{ background: "#fff", color: "#111", fontFamily: poppins, fontWeight: 800, fontSize: 21, padding: "2px 14px", textTransform: "uppercase" }}>
        {sub}
      </div>
    )}
  </div>
);

export type NameItem = { hero: string; skin?: string; value?: string; at: number };

/**
 * Stacked rows that slide in one by one (each with a quiet pop). `at` in seconds.
 * `value` shows a right-aligned highlight (e.g. "+20"). `style` changes the row design.
 */
export const NameList: React.FC<{ items: NameItem[]; width?: number; rowStyle?: "dark" | "accent" | "cream"; compact?: boolean }> = ({
  items,
  width = 470,
  rowStyle = "dark",
  compact = false,
}) => {
  const theme = useTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = compact ? 46 : 56;
  const bg = rowStyle === "accent" ? `linear-gradient(90deg, ${theme.cardFill}, rgba(14,14,18,0.92))` : rowStyle === "cream" ? COLORS.cream : COLORS.panel;
  const fg = rowStyle === "cream" ? "#111" : "#fff";
  const sub = rowStyle === "cream" ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.65)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 10 : 14 }}>
      {items.map((it, i) => {
        const rel = frame - it.at * fps;
        const sound = <SfxAt key={`s${i}`} at={it.at} sfx={i % 2 ? "pop2" : "pop1"} volume={0.6} />;
        if (rel < 0) return sound;
        const p = interpolate(rel, [0, 10], [0, 1], { extrapolateRight: "clamp" });
        return (
          <React.Fragment key={it.hero + (it.skin ?? "") + i}>
            {sound}
            <div
              style={{
                width,
                height: h,
                boxSizing: "border-box",
                background: bg,
                border: rowStyle === "cream" ? "none" : `2px solid ${theme.cardBorder}66`,
                borderLeft: rowStyle === "accent" ? `8px solid ${theme.accent}` : undefined,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                padding: "0 20px",
                opacity: p,
                transform: `translateX(${(1 - p) * 60}px)`,
                boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
              }}
            >
              <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: compact ? 21 : 24, color: fg, textTransform: "uppercase", whiteSpace: "nowrap" }}>{it.hero}</span>
              {it.skin && <span style={{ fontFamily: poppins, fontWeight: 600, fontSize: compact ? 18 : 20, color: sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.skin}</span>}
              {it.value && <span style={{ fontFamily: bebas, fontSize: compact ? 38 : 44, color: rowStyle === "cream" ? COLORS.stampRed : theme.accent, marginLeft: "auto" }}>{it.value}</span>}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Red X drawn over an area ("NOT IN THIS EVENT"). `at` in seconds. */
export const CrossOut: React.FC<{ at?: number; width: number; height: number }> = ({ at = 0, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = frame - at * fps;
  const sound = <SfxAt at={at} sfx="whooshShort" />;
  if (rel < 0) return sound;
  const len = Math.hypot(width, height);
  const l1 = interpolate(rel, [0, 8], [len, 0], { extrapolateRight: "clamp" });
  const l2 = interpolate(rel, [6, 14], [len, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      {sound}
      <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <line x1={0} y1={0} x2={width} y2={height} stroke={COLORS.stampRed} strokeWidth={12} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={l1} />
        <line x1={width} y1={0} x2={0} y2={height} stroke={COLORS.stampRed} strokeWidth={12} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={l2} />
      </svg>
    </>
  );
};

/**
 * Skin-survey design card. Use ONE `look` for every design in the same survey group (user rule):
 * polaroid = white photo frame with handwritten-style label · frame = dark card with gold double border and top ribbon.
 * `selectAt` highlights it (scale + glow + SELECTED badge); `dimAt` fades it back.
 */
export const SurveyCard: React.FC<{
  src: string;
  label: string;
  look: "polaroid" | "frame";
  width?: number;
  aspect?: number;
  tilt?: number;
  selectAt?: number;
  dimAt?: number;
  badge?: string;
}> = ({ src, label, look, width = 320, aspect = 1, tilt = 0, selectAt, dimAt, badge = "SELECTED" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sel = selectAt !== undefined && t >= selectAt ? Math.min(1, (t - selectAt) * 5) : 0;
  const dim = dimAt !== undefined && t >= dimAt ? Math.min(1, (t - dimAt) * 4) : 0;
  const imgH = width / aspect;
  const scale = 1 + 0.1 * sel;
  const filter = dim ? `grayscale(${dim}) brightness(${1 - 0.5 * dim})` : undefined;
  const audio = selectAt !== undefined ? <SfxAt at={selectAt} sfx="pop4" /> : null;

  const badgeEl =
    sel > 0 ? (
      <div
        style={{
          position: "absolute",
          top: -22,
          left: "50%",
          transform: `translateX(-50%) scale(${0.6 + 0.4 * sel})`,
          background: COLORS.serverGreen,
          color: "#fff",
          fontFamily: poppins,
          fontWeight: 900,
          fontSize: 22,
          padding: "6px 18px",
          borderRadius: 999,
          whiteSpace: "nowrap",
          boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
        }}
      >
        ✓ {badge}
      </div>
    ) : null;

  if (look === "polaroid") {
    return (
      <>
        {audio}
        <div
          style={{
            position: "relative",
            width,
            background: "#f7f4ee",
            padding: 12,
            paddingBottom: 0,
            boxShadow: sel ? `0 0 0 6px ${COLORS.serverGreen}, 0 24px 50px rgba(0,0,0,0.6)` : "0 18px 40px rgba(0,0,0,0.55)",
            transform: `rotate(${tilt * (1 - sel)}deg) scale(${scale})`,
            filter,
          }}
        >
          <div style={{ width: width - 24, height: imgH, overflow: "hidden", background: "#a7a7a7" }}>
            {/* contain: survey designs must be shown whole and clearly (owner request) */}
            <Img src={resolveSrc(hqSrc(src, width - 24, imgH, "contain"))} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          </div>
          <div style={{ height: 56, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: bebas, fontSize: 38, color: "#222" }}>{label}</div>
          {badgeEl}
        </div>
      </>
    );
  }
  return (
    <>
      {audio}
      <div
        style={{
          position: "relative",
          width,
          background: "#120d06",
          border: `3px solid ${COLORS.gold}`,
          outline: `2px solid ${COLORS.gold}66`,
          outlineOffset: 5,
          borderRadius: 10,
          overflow: "visible",
          boxShadow: sel ? `0 0 40px ${COLORS.gold}aa` : "0 18px 40px rgba(0,0,0,0.55)",
          transform: `scale(${scale})`,
          filter,
        }}
      >
        <div style={{ background: COLORS.gold, color: "#111", fontFamily: bebas, fontSize: 36, textAlign: "center", padding: "2px 0", borderRadius: "6px 6px 0 0" }}>{label}</div>
        <div style={{ width: "100%", height: imgH, overflow: "hidden", borderRadius: "0 0 7px 7px", background: "#a7a7a7" }}>
          <Img src={resolveSrc(hqSrc(src, width, imgH, "contain"))} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        </div>
        {badgeEl}
      </div>
    </>
  );
};

/** Pops a small badge (pill-like) — convenience for "VS", "MORE LIKELY" etc. */
export const Badge: React.FC<{ text: string; color?: string; fg?: string; size?: number }> = ({ text, color = COLORS.stampRed, fg = "#fff", size = 30 }) => (
  <div
    style={{
      display: "inline-block",
      background: color,
      color: fg,
      fontFamily: bebas,
      fontSize: size * 1.5,
      lineHeight: 1,
      padding: `${size * 0.25}px ${size * 0.7}px`,
      borderRadius: 8,
      boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);
