import React from "react";
import { Sequence, useCurrentFrame as useFrame, useVideoConfig } from "remotion";
import {
  Appear,
  Badge,
  BoxVariant,
  CardVideo,
  COLORS,
  Currency,
  DateChip,
  Heading,
  InfoPill,
  NameList,
  PriceCard,
  PriceVariant,
  ScreenshotCard,
  Segment,
  Stamp,
  ThemeName,
  TitleCard,
  bebas,
  poppins,
} from "../../style";

/* ───────────── data types (all times are SECONDS relative to the section start) ───────────── */

export type Item =
  | { k: "title"; at?: number; title: string; kicker?: string; date?: { month: string; day: number | string }; server?: string | false; variant?: BoxVariant }
  | { k: "pill"; at?: number; text: string; variant?: "cream" | "dark" | "accent"; size?: number }
  | {
      k: "price";
      at?: number;
      label: string;
      value: number | string;
      currency?: Currency;
      note?: string;
      changes?: { at: number; value: number | string; note?: string; label?: string }[];
      variant?: PriceVariant;
      size?: number;
      burst?: boolean;
    }
  | { k: "names"; at?: number; items: { hero: string; skin?: string; value?: string; at: number }[]; rowStyle?: "dark" | "accent" | "cream"; compact?: boolean; width?: number }
  | { k: "stamp"; at?: number; text: string; sub?: string }
  | { k: "date"; at?: number; month: string; day: number | string; caption?: string }
  | { k: "image"; at?: number; src: string; caption?: string; width?: number; aspect?: number }
  | { k: "badge"; at?: number; text: string; color?: string; fg?: string }
  | { k: "row"; at?: number; items: Item[] };

export type Shot = { img?: string; video?: CardVideo; caption?: string; at: number; fit?: "cover" | "contain" };
export type Phase = { at: number; items: Item[] };
export type Card = { img?: string; video?: CardVideo; caption: string; at: number; dimAt?: number; badges?: { at: number; text: string; color?: string; fg?: string }[] };

export type Layout =
  | { kind: "event"; shots: Shot[]; phases: Phase[]; shotAspect?: number }
  | { kind: "cards"; heading?: { kicker?: string; title: string; at?: number }; cards: Card[]; cardWidth?: number; aspect?: number; vs?: boolean; footer?: Item[] }
  | TitleLayout
  | OutroLayout;


/* ───────────── items ───────────── */

/** Shift every time inside an item (and its children) by `d` seconds. */
export const shiftItem = (it: Item, d: number): Item => {
  const at = (it.at ?? 0) + d;
  switch (it.k) {
    case "price":
      return { ...it, at, changes: it.changes?.map((c) => ({ ...c, at: c.at + d })) };
    case "names":
      return { ...it, at, items: it.items.map((n) => ({ ...n, at: n.at + d })) };
    case "row":
      return { ...it, at, items: it.items.map((c) => shiftItem({ ...c, at: c.at ?? it.at ?? 0 }, d)) };
    default:
      return { ...it, at };
  }
};

const SFX_NONE = null;

export const ItemView: React.FC<{ item: Item; until?: number }> = ({ item, until }) => {
  const at = item.at ?? 0;
  const from = item.k === "title" ? "right" : item.k === "names" || item.k === "row" ? "fade" : "pop";
  const sfx = item.k === "names" || item.k === "row" ? SFX_NONE : undefined;
  const inner = (() => {
    switch (item.k) {
      case "title":
        return <TitleCard title={item.title} kicker={item.kicker} date={item.date} server={item.server} variant={item.variant} />;
      case "pill":
        return <InfoPill text={item.text} variant={item.variant} size={item.size} />;
      case "price":
        return (
          <PriceCard
            label={item.label}
            value={item.value}
            currency={item.currency}
            note={item.note}
            changes={item.changes?.map((c) => ({ ...c, at: c.at - at }))}
            variant={item.variant}
            size={item.size}
            burst={item.burst}
          />
        );
      case "names":
        return <NameList items={item.items.map((n) => ({ ...n, at: Math.max(0, n.at - at) }))} rowStyle={item.rowStyle} compact={item.compact} width={item.width} />;
      case "stamp":
        return <Stamp text={item.text} sub={item.sub} />;
      case "date":
        return (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <DateChip month={item.month} day={item.day} scale={0.95} />
            {item.caption && <InfoPill text={item.caption} variant="dark" size={20} />}
          </div>
        );
      case "image":
        return <ScreenshotCard src={item.src} caption={item.caption} width={item.width ?? 300} aspect={item.aspect ?? 1} />;
      case "badge":
        return <Badge text={item.text} color={item.color} fg={item.fg} />;
      case "row":
        return (
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            {item.items.map((c, i) => (
              <ItemView key={i} item={{ ...c, at: (c.at ?? at) - at }} until={until === undefined ? undefined : until - at} />
            ))}
          </div>
        );
    }
  })();
  // children of a positioned group are timed relative to it — wrap in a Sequence so their clocks start at `at`
  return (
    <Sequence from={Math.round(at * 60)} layout="none">
      <Appear at={0} until={until === undefined ? undefined : until - at} from={from} sfx={sfx}>
        {inner}
      </Appear>
    </Sequence>
  );
};

/* ───────────── event layout: screenshot left, phased info column right ───────────── */

const SHOT_LEFT = 56;
const SHOT_W = 980;
const COL_LEFT = 1074;
const COL_SCALE = 1.16;

export const EventView: React.FC<{ layout: Extract<Layout, { kind: "event" }>; dur: number }> = ({ layout, dur }) => {
  const { fps } = useVideoConfig();
  const aspect = layout.shotAspect ?? 1.9;
  return (
    <>
      {layout.shots.map((s, i) => {
        const next = layout.shots[i + 1]?.at ?? dur;
        return (
          <Sequence key={i} from={Math.round(s.at * fps)} durationInFrames={Math.max(1, Math.round((next - s.at) * fps) + (layout.shots[i + 1] ? 10 : 0))}>
            <Appear at={0} from={i === 0 ? "left" : "fade"} style={{ position: "absolute", left: SHOT_LEFT, top: 250 }}>
              <ScreenshotCard src={s.img} video={s.video} caption={s.caption} width={SHOT_W} aspect={aspect} fit={s.fit} />
            </Appear>
          </Sequence>
        );
      })}
      {layout.phases.map((p, i) => {
        const next = layout.phases[i + 1]?.at ?? dur;
        const len = next - p.at;
        return (
          <Sequence key={i} from={Math.round(p.at * fps)} durationInFrames={Math.max(1, Math.round(len * fps))}>
            <div
              style={{
                position: "absolute",
                left: COL_LEFT,
                top: 232,
                width: 720,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 20,
                // owner: side boxes looked too small → scale the whole info column up
                transform: `scale(${COL_SCALE})`,
                transformOrigin: "top left",
              }}
            >
              {p.items.map((it, j) => {
                const local = shiftItem({ ...it, at: it.at ?? p.at }, -p.at);
                return <ItemView key={j} item={{ ...local, at: Math.max(0, local.at ?? 0) } as Item} until={layout.phases[i + 1] ? len - 0.15 : undefined} />;
              })}
            </div>
          </Sequence>
        );
      })}
    </>
  );
};

/* ───────────── cards layout: heading + row of image/video cards with badges ───────────── */

const autoCardWidth = (n: number) => (n <= 1 ? 900 : n === 2 ? 620 : n === 3 ? 520 : n === 4 ? 400 : 330);

export const CardsView: React.FC<{ layout: Extract<Layout, { kind: "cards" }>; hasTimeline: boolean }> = ({ layout, hasTimeline }) => {
  const { fps } = useVideoConfig();
  const n = layout.cards.length;
  const cw = layout.cardWidth ?? autoCardWidth(n);
  const aspect = layout.aspect ?? 1.6;
  const top = hasTimeline ? 150 : 90;
  const rowTop = layout.heading ? top + 170 : top + 60;
  return (
    <>
      {layout.heading && (
        <Appear at={layout.heading.at ?? 0} from="up" style={{ position: "absolute", left: 0, width: 1920, top }}>
          <Heading kicker={layout.heading.kicker} title={layout.heading.title} size={100} />
        </Appear>
      )}
      <div style={{ position: "absolute", top: rowTop, width: 1920, display: "flex", justifyContent: "center", gap: 44 }}>
        {layout.cards.map((c, i) => (
          <div key={i} style={{ width: cw + 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, position: "relative" }}>
            <div style={{ width: cw + 8, height: cw / aspect + Math.max(32, 64 * Math.min(1, cw / 900)) + 8, position: "relative" }}>
              {/* never a blank screen: cards that are revealed later show as a faded preview first */}
              {c.at > 0.6 && (
                <Appear at={0.15} until={c.at + 0.1} from="fade" sfx={null} style={{ position: "absolute", left: 0, top: 0, filter: "grayscale(0.7) blur(3px) brightness(0.55)" }}>
                  <ScreenshotCard src={c.img} video={c.video} caption="Coming up…" width={cw} aspect={aspect} />
                </Appear>
              )}
              <Sequence from={Math.round(c.at * fps)} layout="none">
                <Appear at={0} from="pop">
                  <DimWrap dimAt={c.dimAt === undefined ? undefined : c.dimAt - c.at}>
                    <ScreenshotCard src={c.img} video={c.video} caption={c.caption} width={cw} aspect={aspect} />
                  </DimWrap>
                </Appear>
              </Sequence>
            </div>
            {(c.badges ?? []).map((b, j) => (
              <Appear key={j} at={b.at} from="pop">
                <Badge text={b.text} color={b.color} fg={b.fg} size={24} />
              </Appear>
            ))}
            {layout.vs && i === 0 && n === 2 && (
              <Appear at={layout.cards[1].at} from="pop" sfx={null} style={{ position: "absolute", right: -66, top: (cw / aspect) / 2 - 10, zIndex: 3 }}>
                <Badge text="VS" color={COLORS.gold} fg="#111" size={34} />
              </Appear>
            )}
          </div>
        ))}
      </div>
      {layout.footer && (
        <div style={{ position: "absolute", top: 820, width: 1920, display: "flex", justifyContent: "center", gap: 24, alignItems: "center" }}>
          {layout.footer.map((it, i) => (
            <ItemView key={i} item={it} />
          ))}
        </div>
      )}
    </>
  );
};

const DimWrap: React.FC<{ dimAt?: number; children: React.ReactNode }> = ({ dimAt, children }) => {
  const { fps } = useVideoConfig();
  return dimAt === undefined ? (
    <>{children}</>
  ) : (
    <Dimmer startFrame={Math.round(dimAt * fps)}>{children}</Dimmer>
  );
};

const Dimmer: React.FC<{ startFrame: number; children: React.ReactNode }> = ({ startFrame, children }) => {
  const frame = useFrame();
  const k = Math.min(1, Math.max(0, (frame - startFrame) / 15));
  return <div style={{ filter: k ? `grayscale(${k}) brightness(${1 - 0.45 * k})` : undefined, transform: `scale(${1 - 0.05 * k})` }}>{children}</div>;
};


/* ───────────── simple title intro ───────────── */

export type TitleLayout = { kind: "title"; kicker: string; title: string; images: string[] };

export const TitleView: React.FC<{ layout: TitleLayout; theme: ThemeName }> = ({ layout, theme }) => (
  <Segment theme={theme}>
    <div style={{ position: "absolute", top: 160, width: 1920, display: "flex", justifyContent: "center" }}>
      <Heading title={layout.title} kicker={layout.kicker} />
    </div>
    <div style={{ position: "absolute", top: 480, width: 1920, display: "flex", justifyContent: "center", gap: 24 }}>
      {layout.images.slice(0, 4).map((src, i) => (
        <Appear key={i} at={0.3 + i * 0.2} from="up">
          <ScreenshotCard src={src} caption="" width={400} aspect={1.6} />
        </Appear>
      ))}
    </div>
  </Segment>
);

/* ───────────── outro ───────────── */

export type OutroLayout = {
  kind: "outro";
  thumbs: [string, string][];
  first: { at: number; kicker: string; title: string };
  second?: { at: number; kicker: string; title: string };
};

const OutroCard: React.FC<{ kicker: string; title: string }> = ({ kicker, title }) => (
  <div style={{ background: "rgba(14,12,24,0.94)", border: "3px solid rgba(255,255,255,0.25)", borderRadius: 14, padding: "14px 46px", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <span style={{ fontFamily: poppins, fontWeight: 800, fontSize: 24, color: COLORS.gold, textTransform: "uppercase" }}>{kicker}</span>
    <span style={{ fontFamily: bebas, fontSize: 92, color: "#fff", lineHeight: 1, textTransform: "uppercase" }}>{title}</span>
  </div>
);

export const OutroView: React.FC<{ layout: OutroLayout; theme: ThemeName }> = ({ layout, theme }) => (
  <Segment theme={theme}>
    <div style={{ position: "absolute", top: 90, width: 1920, display: "flex", justifyContent: "center", gap: 24 }}>
      {layout.thumbs.slice(0, 5).map(([src, cap], i) => (
        <ScreenshotCard key={i} src={src} caption={cap} width={300} aspect={1.6} />
      ))}
    </div>
    <Appear at={layout.first.at} until={layout.second?.at} from="pop" style={{ position: "absolute", left: 0, width: 1920, top: 480, display: "flex", justifyContent: "center" }}>
      <OutroCard {...layout.first} />
    </Appear>
    {layout.second && (
      <Appear at={layout.second.at} from="pop" style={{ position: "absolute", left: 0, width: 1920, top: 480, display: "flex", justifyContent: "center" }}>
        <OutroCard {...layout.second} />
      </Appear>
    )}
  </Segment>
);

/* ───────────── section definition (shared by every video) ───────────── */

/** Resolves a script phrase (searched from the section start) or a number to seconds relative to the section start. */
export type P = (x: string | number) => number;

export type SectionDef = {
  /** voice-over file 1..n */
  vo: number;
  /** phrase where this section starts ("" = start of the file) */
  start: string;
  theme: ThemeName;
  make: (p: P) => { layout: Layout; timeline?: { active: number; from?: number; moves?: { at: number; to: number }[]; dates?: string[] } };
};
