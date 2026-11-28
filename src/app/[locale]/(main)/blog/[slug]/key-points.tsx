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
      className="mt-6 border-l-2 border-border pl-4 sm:pl-5"
    >
      <h2
        id="key-points-heading"
        className="text-xs font-medium text-muted-foreground sm:text-sm"
      >
        {t("key_points")}
      </h2>
      <ul className="mt-2.5 list-outside list-disc space-y-1.5 pl-4 text-[15px] leading-[1.65] text-foreground/90 marker:text-subtle sm:text-base">
        {items.map((item) => (
          <li key={item} className="pl-1">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
