import fs from "fs";
import path from "path";

/** Languages a design is written in. Malay readers get the English text. */
export type DesignLang = "en" | "zh";

export const designLang = (locale: string): DesignLang =>
  locale === "zh" ? "zh" : "en";

/** The MDX body: `src/content/architecture/<slug>/<lang>.mdx`. */
export function getDesignBody(slug: string, lang: DesignLang): string {
  return fs.readFileSync(
    path.join(process.cwd(), "src/content/architecture", slug, `${lang}.mdx`),
    "utf8",
  );
}
