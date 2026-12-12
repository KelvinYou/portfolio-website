import { domainPath, experiences, personalInfo } from "@/constants";
import { defaultLocale, locales } from "@/i18n/routing";

/**
 * Canonical + hreflang and schema.org for every public route, in one place.
 *
 * History: the locale layout set `canonical: domainPath`, and any page that
 * did not override it — every blog post — inherited it,
 * telling crawlers and answer engines each one was a duplicate of the home
 * page. JSON-LD lived in `metadata.other`, which Next renders as a `<meta>`
 * tag that no parser reads.
 */

/** Absolute URL of `path` in `locale` ("as-needed" prefixing: en is bare). */
export function localizedUrl(path: string, locale: string = defaultLocale) {
  const prefix = locale === defaultLocale ? "" : `/${locale}`;
  return `${domainPath}${prefix}${path}`;
}

/** hreflang map for `path`, plus x-default. Shared with the sitemap. */
export function languageAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const locale of locales) languages[locale] = localizedUrl(path, locale);
  languages["x-default"] = localizedUrl(path, defaultLocale);
  return languages;
}

/**
 * `metadata.alternates` for a page: self-referencing canonical in the
 * reader's locale, every language variant, and the RSS feed. Next replaces
 * (does not merge) `alternates` per segment, so the feed is repeated here.
 */
export function alternatesFor(path: string, locale: string = defaultLocale) {
  return {
    canonical: localizedUrl(path, locale),
    languages: languageAlternates(path),
    types: { "application/rss+xml": `${domainPath}/feed.xml` },
  };
}

/**
 * `metadata.alternates` for a page whose main content exists in English only
 * (blog posts). /zh and /ms render the same English article inside translated
 * chrome, so they declare the English URL canonical instead of posing as
 * translations, and hreflang lists English alone.
 */
export function englishOnlyAlternatesFor(path: string) {
  const url = localizedUrl(path, defaultLocale);
  return {
    canonical: url,
    languages: { [defaultLocale]: url, "x-default": url },
    types: { "application/rss+xml": `${domainPath}/feed.xml` },
  };
}

/** Stable node ids, so pages reference one Person instead of restating it. */
export const PERSON_ID = `${domainPath}/#person`;
export const WEBSITE_ID = `${domainPath}/#website`;

export function personJsonLd() {
  const current = experiences[0];
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: personalInfo.name,
    alternateName: personalInfo.fullname,
    url: domainPath,
    image: `${domainPath}${personalInfo.profilePicture}`,
    jobTitle: personalInfo.title,
    description: personalInfo.summary,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kuala Lumpur",
      addressCountry: "MY",
    },
    worksFor: {
      "@type": "Organization",
      name: current.company,
      ...(current.companyUrl && { url: current.companyUrl }),
    },
    sameAs: [personalInfo.contact.linkedin, personalInfo.contact.github],
    knowsAbout: [
      "LLM agents",
      "Model Context Protocol",
      "Claude Agent SDK",
      "Retrieval-augmented generation",
      "LLM evaluation",
      "React",
      "Next.js",
      "TypeScript",
      "Kotlin",
      "Payments systems",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: domainPath,
    name: `${personalInfo.name}'s Portfolio`,
    inLanguage: [...locales],
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}

/** A schema.org graph as a script tag. Server component; no client JS. */
export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  })
    // Content is this repo's own data, but a `</script>` inside a title would
    // still end the tag early.
    .replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
