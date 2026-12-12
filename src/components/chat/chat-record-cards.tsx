"use client";

import { ArrowUpRight, BookOpen } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { useChatControls } from "@/components/chat/chat-provider";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import { ArtifactLink } from "@/components/project-row";
import { Link } from "@/i18n/navigation";
import type {
  PostRef,
  ProjectCardData,
  RoleCardData,
} from "@/lib/chat/card-types";
import { cn } from "@/lib/utils";

/** Lit glass, pointer spotlight; pair with `onPointerMove={moveSpotlight}`. */
export const cardShell =
  "cine-glass cine-spotlight rounded-2xl p-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 sm:p-5";
export const eyebrow =
  "flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground before:size-1 before:rounded-full before:bg-gradient-to-br before:from-[#00f0ff] before:to-[#7c5cff] before:shadow-[0_0_6px_#00f0ff]";

/** An in-site link that also closes the overlay, so the page is visible. */
export function ChatLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { setOpen } = useChatControls();
  return (
    <Link href={href} onClick={() => setOpen(false)} className={className}>
      {children}
    </Link>
  );
}

function RelatedPosts({ posts }: { posts: PostRef[] }) {
  const t = useTranslations("chat");
  if (posts.length === 0) return null;
  return (
    <div className="mt-4 border-t border-border pt-3">
      <p className={eyebrow}>{t("card_wrote_about")}</p>
      <ul className="mt-2 space-y-1.5">
        {posts.map((post) => (
          <li key={post.slug}>
            <ChatLink
              href={`/blog/${post.slug}`}
              className="group inline-flex items-start gap-1.5 text-sm text-foreground"
            >
              <BookOpen
                className="mt-1 size-3 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <span className="underline decoration-border underline-offset-4 transition-colors group-hover:decoration-primary-ink">
                {post.title}
              </span>
            </ChatLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectCard({ project }: { project: ProjectCardData }) {
  const t = useTranslations("chat");
  const ts = useTranslations("sections");
  const { links, access, title } = project;

  return (
    <article className={cardShell} onPointerMove={moveSpotlight}>
      <p className={eyebrow}>
        {ts(`projects_kind_${project.kind}`)} / {project.year}
      </p>
      <h3 className="mt-2 font-heading text-lg leading-snug font-semibold tracking-tight">
        {title}
      </h3>
      <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
        {project.claim}
      </p>

      {project.outcome.length > 0 ? (
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          {project.outcome.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] p-3"
            >
              <dt className="font-mono text-3xl leading-none font-semibold tracking-tight tabular-nums">
                <span data-count="" className="cine-accent-text">
                  {item.value}
                </span>
              </dt>
              <dd className="mt-1.5 text-xs leading-snug text-muted-foreground">
                {item.label}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-4 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">
          {t("card_no_result")}
        </p>
      )}

      {access === "public" && (links.demo || links.repo) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          {links.demo && (
            <ArtifactLink href={links.demo} title={title} kind="demo" />
          )}
          {links.repo && (
            <ArtifactLink href={links.repo} title={title} kind="repo" />
          )}
        </div>
      )}
      <RelatedPosts posts={project.posts} />
    </article>
  );
}

/** "2025-7-7" → "Jul 2025" in the page locale. */
function monthYear(date: string, locale: string): string {
  const [y, m] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
  }).format(new Date(y, (m || 1) - 1, 1));
}

export function RoleCard({ role }: { role: RoleCardData }) {
  const tc = useTranslations("common");
  const locale = useLocale();
  const end = role.endDate ? monthYear(role.endDate, locale) : tc("present");

  return (
    <article className={cardShell} onPointerMove={moveSpotlight}>
      <p className={eyebrow}>
        {role.type} / {monthYear(role.startDate, locale)} – {end}
      </p>
      <h3 className="mt-2 font-heading text-lg leading-snug font-semibold tracking-tight">
        {role.title}
      </h3>
      {role.companyUrl ? (
        <a
          href={role.companyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 inline-flex items-center gap-1 text-sm text-foreground underline decoration-border underline-offset-4 hover:decoration-primary-ink"
        >
          {role.company}
          <ArrowUpRight className="size-3" aria-hidden />
        </a>
      ) : (
        <p className="mt-0.5 text-sm">{role.company}</p>
      )}
      <p className="mt-3 text-sm text-muted-foreground">{role.description}</p>
      <ul className="mt-3 space-y-2">
        {role.highlights.map((item) => (
          <li
            key={item}
            className={cn(
              "relative pl-4 text-sm leading-relaxed text-foreground/90",
              "before:absolute before:top-[0.6em] before:left-0 before:h-px before:w-2 before:bg-muted-foreground",
            )}
          >
            {item}
          </li>
        ))}
      </ul>
      <RelatedPosts posts={role.posts} />
    </article>
  );
}
