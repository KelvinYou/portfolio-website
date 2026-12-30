"use client";

import { useTranslations } from "next-intl";

export function BlogPageHeader() {
  const t = useTranslations("blog");
  return (
    <header className="mb-8">
      <h1 className="font-heading text-4xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-5xl">
        {t("title")}
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
        {t("intro")}
      </p>
    </header>
  );
}
