import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PostCard, SectionCard, SiteCard } from "./cards";

export const runtime = "nodejs";

/* Fonts and art are read once per server instance, not per request. The
   display face is the site's Schibsted Grotesk as static TTFs: satori ignores
   weights it has no file for, so without them every card rendered in one thin
   fallback weight. The photo is the homepage portrait (see assets/README.md). */
const dir = join(process.cwd(), "src/app/api/og/assets");
const load = (file: string) => readFile(join(dir, file));
const dataUri = async (file: string, type: string) =>
  `data:${type};base64,${(await load(file)).toString("base64")}`;

const ready = Promise.all([
  load("schibsted-grotesk-500.ttf"),
  load("schibsted-grotesk-700.ttf"),
  dataUri("headshot.jpg", "image/jpeg"),
]);

/**
 * Social cards. `?title=` with `date` or `tags` draws a post card; `title`
 * alone (plus `caption`) a section card; no title the site card.
 */
export async function GET(request: Request) {
  const [medium, bold, headshot] = await ready;

  const params = new URL(request.url).searchParams;
  const title = params.get("title");
  const date = params.get("date") ?? "";
  const tags = (params.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const card = !title ? (
    <SiteCard headshot={headshot} />
  ) : date || tags.length ? (
    <PostCard
      headshot={headshot}
      title={title}
      topic={params.get("topic") ?? ""}
      date={
        date
          ? new Date(date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })
          : ""
      }
    />
  ) : (
    <SectionCard
      headshot={headshot}
      title={title}
      caption={params.get("caption") ?? ""}
      kicker={params.get("kicker") ?? ""}
    />
  );

  return new ImageResponse(card, {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Schibsted Grotesk", data: medium, weight: 500, style: "normal" },
      { name: "Schibsted Grotesk", data: bold, weight: 700, style: "normal" },
    ],
  });
}
