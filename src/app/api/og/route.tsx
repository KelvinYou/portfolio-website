import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { PostCard, SectionCard, SiteCard, type Assets } from "./cards";

export const runtime = "nodejs";

/* Fonts and art are read once per server instance, not per request. The
   display face is the site's Space Grotesk as static TTFs: satori ignores
   weights it has no file for, so without them every card rendered in one thin
   fallback weight. The art is the hero backdrop and the mascot, pre-sized to
   the card (see assets/README.md). */
const dir = join(process.cwd(), "src/app/api/og/assets");
const load = (file: string) => readFile(join(dir, file));
const dataUri = async (file: string, type: string) =>
  `data:${type};base64,${(await load(file)).toString("base64")}`;

const ready = Promise.all([
  load("space-grotesk-500.ttf"),
  load("space-grotesk-700.ttf"),
  dataUri("backdrop.jpg", "image/jpeg"),
  dataUri("mascot-wave.png", "image/png"),
  dataUri("mascot-think.png", "image/png"),
]);

/**
 * Social cards. `?title=` with `date` or `tags` draws a post card; `title`
 * alone (plus `caption`) a section card; no title the site card.
 */
export async function GET(request: Request) {
  const [medium, bold, backdrop, wave, think] = await ready;
  const assets: Assets = { backdrop, wave, think };

  const params = new URL(request.url).searchParams;
  const title = params.get("title");
  const date = params.get("date") ?? "";
  const tags = (params.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const card = !title ? (
    <SiteCard assets={assets} />
  ) : date || tags.length ? (
    <PostCard
      assets={assets}
      title={title}
      topic={params.get("topic") ?? ""}
      tags={tags}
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
      assets={assets}
      title={title}
      caption={params.get("caption") ?? ""}
      kicker={params.get("kicker") ?? ""}
    />
  );

  return new ImageResponse(card, {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Space Grotesk", data: medium, weight: 500, style: "normal" },
      { name: "Space Grotesk", data: bold, weight: 700, style: "normal" },
    ],
  });
}
