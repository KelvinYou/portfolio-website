import {
  KY_MARK_PATHS,
  KY_MARK_STROKE_WIDTH,
  KY_MARK_VIEWBOX,
} from "@/components/brand/ky-mark";
import { domainPath, personalInfo } from "@/constants";
import type { ReactNode } from "react";

/* Dark cinematic tokens from globals.css (`.dark` + CINEMATIC LAYER). Satori
   cannot read CSS variables, so the values are restated here, once. */
export const INK = "#07070C"; // --background (dark)
const PAPER = "#F2F2F5";
const MUTED = "#A1A1AA"; // --muted-foreground (dark)
const CYAN = "#00F0FF"; // --primary (dark)
const VIOLET = "#A28BFF"; // .dark .cine-accent-text end stop
const ACCENT_TEXT = `linear-gradient(160deg, ${CYAN} 20%, ${VIOLET} 95%)`;
const HOST = domainPath.replace(/^https?:\/\//, "");

export type Assets = { backdrop: string; wave: string; think: string };

function KyMark({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={KY_MARK_VIEWBOX}
      fill="none"
      stroke={color}
      strokeWidth={KY_MARK_STROKE_WIDTH}
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      {KY_MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Gradient text, the card's version of `.cine-accent-text`. */
function Accent({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        backgroundImage: ACCENT_TEXT,
        backgroundClip: "text",
        color: "transparent",
      }}
    >
      {children}
    </span>
  );
}

/** Small caps line with a live dot, the site's chapter eyebrow. */
function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontSize: 18,
        fontWeight: 500,
        letterSpacing: 4,
        textTransform: "uppercase",
        color: CYAN,
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: 10,
          background: CYAN,
          boxShadow: `0 0 16px ${CYAN}`,
        }}
      />
      {children}
    </div>
  );
}

/** A `.cine-glass` chip: translucent panel, hairline border. */
function Chip({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        padding: "8px 16px",
        borderRadius: 999,
        fontSize: 20,
        fontWeight: 500,
        color: PAPER,
        background: "rgba(18, 18, 30, 0.72)",
        border: "1px solid rgba(255, 255, 255, 0.14)",
      }}
    >
      {children}
    </div>
  );
}

/** Mark, wordmark and host along the bottom edge of every card. */
function Signature() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <KyMark size={28} color={PAPER} />
        <span
          style={{
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: PAPER,
          }}
        >
          {personalInfo.name}
        </span>
      </div>
      <span style={{ fontSize: 19, fontWeight: 500, color: MUTED }}>
        {HOST}
      </span>
    </div>
  );
}

/** The mascot standing in a cyan halo at the card's right edge. */
function Mascot({ src, height }: { src: string; height: number }) {
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        bottom: 0,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        width: 420,
        height: 630,
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: 40,
          width: 420,
          height: 420,
          borderRadius: 420,
          background:
            "radial-gradient(circle, rgba(0,240,255,0.30) 0%, rgba(124,92,255,0.14) 45%, transparent 70%)",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- satori renders <img>, not next/image */}
      <img src={src} height={height} alt="" style={{ marginBottom: 0 }} />
    </div>
  );
}

/**
 * Shared backdrop: the hero's own key art, darkened on the left where the copy
 * sits, a cyan→violet rule along the top and the site's grid as texture.
 */
export function Frame({
  assets,
  mascot,
  children,
}: {
  assets: Assets;
  mascot?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        background: INK,
        fontFamily: "Space Grotesk",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- satori renders <img>, not next/image */}
      <img
        src={assets.backdrop}
        width={1200}
        height={630}
        alt=""
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          background:
            "linear-gradient(90deg, rgba(7,7,12,0.97) 0%, rgba(7,7,12,0.88) 48%, rgba(7,7,12,0.35) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          opacity: 0.07,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          display: "flex",
          backgroundImage: `linear-gradient(90deg, ${CYAN}, ${VIOLET})`,
        }}
      />
      {mascot}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "64px 72px 52px",
        }}
      >
        {children}
        <Signature />
      </div>
    </div>
  );
}

/** Home and any page without its own subject. */
export function SiteCard({ assets }: { assets: Assets }) {
  const [first, ...rest] = personalInfo.name.split(" ");
  return (
    <Frame assets={assets} mascot={<Mascot src={assets.wave} height={540} />}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <Eyebrow>AI-native software engineer · Kuala Lumpur</Eyebrow>
        <div
          style={{
            display: "flex",
            gap: 26,
            marginTop: 26,
            fontSize: 124,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.045em",
            color: PAPER,
          }}
        >
          <span>{first}</span>
          <Accent>{rest.join(" ")}</Accent>
        </div>
        <div
          style={{
            marginTop: 24,
            maxWidth: 660,
            fontSize: 27,
            lineHeight: 1.35,
            color: MUTED,
          }}
        >
          {personalInfo.lead}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 30 }}>
          {personalInfo.title.split(" · ").map((part) => (
            <Chip key={part}>{part}</Chip>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/** A blog post: topic, title, date and tags. */
export function PostCard({
  assets,
  title,
  date,
  tags,
  topic,
}: {
  assets: Assets;
  title: string;
  date: string;
  tags: string[];
  topic: string;
}) {
  const size = title.length > 70 ? 50 : title.length > 45 ? 58 : 68;
  return (
    <Frame assets={assets} mascot={<Mascot src={assets.think} height={470} />}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          maxWidth: 800,
        }}
      >
        <Eyebrow>{topic ? `Writing · ${topic}` : "Writing"}</Eyebrow>
        <div
          style={{
            marginTop: 24,
            fontSize: size,
            fontWeight: 700,
            lineHeight: 1.06,
            letterSpacing: "-0.035em",
            color: PAPER,
            textWrap: "balance",
          }}
        >
          {title}
        </div>
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}
        >
          {date ? <Chip>{date}</Chip> : null}
          {tags.slice(0, 3).map((tag) => (
            <Chip key={tag}>
              <span style={{ color: CYAN }}>#</span>
              {tag}
            </Chip>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/** A section index (/blog, /projects): one big word and its one-line purpose. */
export function SectionCard({
  assets,
  title,
  caption,
  kicker,
}: {
  assets: Assets;
  title: string;
  caption: string;
  kicker: string;
}) {
  return (
    <Frame assets={assets} mascot={<Mascot src={assets.wave} height={540} />}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
        }}
      >
        <Eyebrow>{kicker || "Index"}</Eyebrow>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: 150,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            color: PAPER,
          }}
        >
          <Accent>{title.slice(0, 1)}</Accent>
          <span>{title.slice(1)}</span>
        </div>
        {caption ? (
          <div
            style={{
              marginTop: 26,
              maxWidth: 640,
              fontSize: 28,
              lineHeight: 1.35,
              color: MUTED,
            }}
          >
            {caption}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}
