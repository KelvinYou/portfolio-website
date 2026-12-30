import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { architectureDesigns, homeNotes } from "@/constants";
import { Paths } from "@/enums";
import { Link } from "@/i18n/navigation";
import type { PostIndexEntry } from "@/lib/mdx";
import { Block } from "./block";

/** One entry of each kind: a reference design, an incident, a build note. */
export function HomeNotes({ posts }: { posts: PostIndexEntry[] }) {
  const t = useTranslations("home");
  const ta = useTranslations("architecture");

  const rows = [
    ...architectureDesigns.slice(0, 1).map((design) => ({
      kind: t("kind_design"),
      href: `${Paths.Architecture}/${design.slug}`,
      title: ta(`designs.${design.slug}.title`),
      meta: ta("reference"),
    })),
    // A renamed or removed post drops its row instead of linking nowhere.
    ...homeNotes.flatMap(({ kind, slug }) => {
      const post = posts.find((p) => p.slug === slug);
      if (!post) return [];
      return {
        kind: t(`kind_${kind}`),
        href: `${Paths.Blog}/${slug}`,
        title: post.title,
        meta: post.date.slice(0, 7),
      };
    }),
  ];

  return (
    <Block id="notes" title={t("notes_title")}>
      <ul className="divide-y divide-border border-y border-border">
        {rows.map((row) => (
          <li key={row.href}>
            <Link
              href={row.href}
              className="group grid gap-x-4 gap-y-1 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[7rem_minmax(0,1fr)]"
            >
              <span className="text-sm text-muted-foreground">{row.kind}</span>
              <span>
                <span className="font-semibold text-foreground group-hover:text-primary-ink">
                  {row.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {row.meta}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={Paths.Blog}
        className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary-ink"
      >
        {t("all_notes", { count: posts.length })}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </Block>
  );
}
