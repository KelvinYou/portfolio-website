"use client";

import { useTranslations } from "next-intl";

/**
 * Up to three takeaways lifted from the post's own closing section. Short by
 * construction (the loader caps the list), so it is shown open rather than
 * behind a disclosure. Posts without `tldr` render nothing.
 */
export function KeyPoints({ items }: { items?: string[] }) {
  const t = useTranslations("blog");
  if (!items?.length) return null;
  // Not <section>: globals.css pads every section 4–5rem for the homepage.
  return (
    <div
      role="region"
      aria-labelledby="key-points-heading"
      className="mt-6 rounded-xl border border-border bg-card p-5"
    >
      <h2
        id="key-points-heading"
        className="font-sans text-sm font-semibold text-foreground"
      >
        {t("key_points")}
      </h2>
      <ul className="mt-2.5 list-outside list-disc space-y-1.5 pl-4 text-base leading-relaxed text-foreground/90 marker:text-subtle">
        {items.map((item) => (
          <li key={item} className="pl-1">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
