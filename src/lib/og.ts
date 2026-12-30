import { domainPath, personalInfo } from "@/constants";

/**
 * Every social card on the site is drawn by `app/api/og`, which renders the
 * same KY mark the navbar does. Pages point here instead of at a checked-in
 * JPEG so that changing the brand changes every preview at once.
 */

/** The site card: portrait, name, role. Used by any page without its own subject. */
export const siteOgImage = {
  url: `${domainPath}/api/og`,
  width: 1200,
  height: 630,
  alt: `${personalInfo.name}, ${personalInfo.title}`,
} as const;

/** A card whose subject is a specific piece of writing or work. */
export function ogImageFor({
  title,
  date,
  tags,
  topic,
  caption,
  kicker,
}: {
  title: string;
  date?: string;
  tags?: readonly string[];
  /** Post topic, shown in the card's eyebrow. */
  topic?: string;
  /** One line under a section card's title (`/blog`, `/projects`). */
  caption?: string;
  /** A section card's eyebrow, e.g. "34 notes". */
  kicker?: string;
}) {
  const params = new URLSearchParams({ title });
  if (date) params.set("date", date);
  if (tags?.length) params.set("tags", tags.join(","));
  if (topic) params.set("topic", topic);
  if (caption) params.set("caption", caption);
  if (kicker) params.set("kicker", kicker);
  return `${domainPath}/api/og?${params.toString()}`;
}
