import {
  KY_MARK_PATHS,
  KY_MARK_STROKE_WIDTH,
  KY_MARK_VIEWBOX,
} from "@/components/brand/ky-mark";
import { domainPath, personalInfo } from "@/constants";
import type { ReactNode } from "react";

/* The light tokens from globals.css `:root`. Satori cannot read CSS variables,
   so the values are restated here, once. */
const PAPER = "#F8F8FC"; // --background
const INK = "#0C0C14"; // --foreground
const MUTED = "#4A4A5E"; // --muted-foreground
const ACCENT = "#056775"; // --primary-ink
const RULE = "rgba(0, 0, 0, 0.12)"; // --border
const HOST = domainPath.replace(/^https?:\/\//, "");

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

/** The homepage portrait: round, with the same hairline border. */
function Portrait({ src, size }: { src: string; size: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- satori renders <img>, not next/image
    <img
      src={src}
      width={size}
      height={size}
      alt=""
      style={{ borderRadius: size, border: `2px solid ${RULE}` }}
    />
  );
}

/** Paper ground, content, then one ruled line with the byline and host. */
function Frame({
  byline,
  children,
}: {
  byline: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "64px 72px 44px",
        background: PAPER,
        color: INK,
        fontFamily: "Schibsted Grotesk",
      }}
    >
      <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
        {children}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 28,
          borderTop: `2px solid ${RULE}`,
          fontSize: 24,
          fontWeight: 500,
          color: MUTED,
        }}
      >
        {byline}
        <span>{HOST}</span>
      </div>
    </div>
  );
}

/** Portrait and name, for cards whose subject is not the owner. */
function Byline({ headshot }: { headshot: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Portrait src={headshot} size={52} />
      <span style={{ color: INK }}>{personalInfo.name}</span>
    </div>
  );
}

/** Home and any page without its own subject. */
export function SiteCard({ headshot }: { headshot: string }) {
  return (
    <Frame byline={<KyMark size={34} color={INK} />}>
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div
            style={{
              fontSize: 104,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            {personalInfo.name}
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 32,
              fontWeight: 500,
              color: ACCENT,
            }}
          >
            {personalInfo.title}
          </div>
          <div
            style={{
              marginTop: 26,
              fontSize: 28,
              fontWeight: 500,
              lineHeight: 1.4,
              color: MUTED,
            }}
          >
            {personalInfo.lead}
          </div>
        </div>
        <Portrait src={headshot} size={280} />
      </div>
    </Frame>
  );
}

/** A blog post: topic, title and date. */
export function PostCard({
  headshot,
  title,
  date,
  topic,
}: {
  headshot: string;
  title: string;
  date: string;
  topic: string;
}) {
  const size = title.length > 70 ? 60 : title.length > 45 ? 68 : 80;
  const meta = [topic || "Notes", date].filter(Boolean).join(" · ");
  return (
    <Frame byline={<Byline headshot={headshot} />}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 28, fontWeight: 500, color: ACCENT }}>
          {meta}
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: size,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            textWrap: "balance",
          }}
        >
          {title}
        </div>
      </div>
    </Frame>
  );
}

/** A section index or reference design: title and its one-line purpose. */
export function SectionCard({
  headshot,
  title,
  caption,
  kicker,
}: {
  headshot: string;
  title: string;
  caption: string;
  kicker: string;
}) {
  return (
    <Frame byline={<Byline headshot={headshot} />}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {kicker ? (
          <div style={{ fontSize: 28, fontWeight: 500, color: ACCENT }}>
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            marginTop: 20,
            fontSize: title.length > 20 ? 84 : 124,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.04em",
          }}
        >
          {title}
        </div>
        {caption ? (
          <div
            style={{
              marginTop: 26,
              maxWidth: 860,
              fontSize: 32,
              fontWeight: 500,
              lineHeight: 1.4,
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
