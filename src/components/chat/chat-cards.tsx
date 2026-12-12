"use client";

import { Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { useCardsEnter } from "@/components/chat/chat-motion";

import {
  ChatLink,
  ProjectCard,
  RoleCard,
  cardShell,
  eyebrow,
} from "@/components/chat/chat-record-cards";
import { MailComposer } from "@/components/base/mail-composer";
import { moveSpotlight } from "@/components/cinematic/atmosphere";
import {
  MAX_CARDS_PER_ANSWER,
  type AnswerData,
  type ContactTopic,
  type PostCardData,
  type SkillsCardData,
} from "@/lib/chat/card-types";
import { cn } from "@/lib/utils";

/**
 * Renders an answer's cards in a fixed priority order — projects, roles,
 * posts, skills — and stops at MAX_CARDS_PER_ANSWER; the model tends to
 * over-show (the eval saw four kinds in one answer). Posts already linked from
 * a project or role card are not listed again.
 *
 * The contact draft is not a card: the model attaches it to answers that
 * merely mention work, so it renders as a one-line action that expands into
 * the composer, and never competes for a card slot.
 */
export function AnswerCards({
  answer,
  animate = false,
}: {
  answer: AnswerData;
  /** Deal the cards in (first arrival only, not on reopen). */
  animate?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  useCardsEnter(root, animate);
  const linked = new Set(
    [...answer.projects, ...answer.roles].flatMap((x) =>
      x.posts.map((p) => p.slug),
    ),
  );
  const posts = answer.posts.filter((p) => !linked.has(p.slug));

  const cards: React.ReactNode[] = [
    ...answer.projects.map((p) => (
      <ProjectCard key={`p-${p.id}`} project={p} />
    )),
    ...answer.roles.map((r) => <RoleCard key={`r-${r.id}`} role={r} />),
    ...(posts.length ? [<PostList key="posts" posts={posts} />] : []),
    ...(answer.skills
      ? [<SkillDepth key="skills" data={answer.skills} />]
      : []),
  ].slice(0, MAX_CARDS_PER_ANSWER);

  if (cards.length === 0 && !answer.contact) return null;
  return (
    <div ref={root} className="space-y-3">
      {cards}
      {answer.contact && <ContactAction topic={answer.contact} />}
    </div>
  );
}

function ContactAction({ topic }: { topic: ContactTopic }) {
  const t = useTranslations("chat");
  const tc = useTranslations("contact");
  const [open, setOpen] = useState(false);

  if (open) return <MailComposer initialTopic={topic} />;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="chat-beam relative group inline-flex items-center gap-2 rounded-full border border-border bg-[var(--glass)] px-4 py-2 text-sm text-foreground backdrop-blur transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Mail
        className="size-4 text-muted-foreground transition-colors group-hover:text-primary-ink"
        aria-hidden
      />
      {t("card_contact", { topic: tc(`topic_${topic}`) })}
    </button>
  );
}

export function CardSkeleton() {
  return (
    <div
      aria-hidden
      data-live="true"
      className={cn(cardShell, "chat-beam relative space-y-3 overflow-hidden")}
    >
      <div className="chat-skel h-3 w-24 rounded-full" />
      <div className="chat-skel h-5 w-2/3 rounded-full" />
      <div className="chat-skel h-3 w-full rounded-full" />
      <div className="chat-skel h-3 w-5/6 rounded-full" />
    </div>
  );
}

function PostList({ posts }: { posts: PostCardData[] }) {
  const t = useTranslations("chat");
  const locale = useLocale();
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });

  return (
    <div className={cardShell} onPointerMove={moveSpotlight}>
      <p className={eyebrow}>{t("card_reading")}</p>
      <ul className="mt-2 divide-y divide-border">
        {posts.map((post) => (
          <li key={post.slug} className="py-3 first:pt-1 last:pb-0">
            <ChatLink href={`/blog/${post.slug}`} className="group block">
              <span className="font-heading text-[15px] leading-snug font-semibold underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-primary-ink">
                {post.title}
              </span>
              <span className="mt-1 block line-clamp-2 text-sm text-muted-foreground">
                {post.description}
              </span>
              <span className="mt-1 block font-mono text-[11px] text-subtle">
                {fmt.format(new Date(post.date))}
              </span>
            </ChatLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Same marks as the Skills section: filled = shipped, ring = built. */
function SkillDepth({ data }: { data: SkillsCardData }) {
  const ts = useTranslations("sections");
  const proven = data.skills.filter(
    (s) => s.depth === "shipped" || s.depth === "built",
  );
  const coursework = data.skills.filter((s) => s.depth === "coursework");
  const gaps = data.skills.filter((s) => s.depth === "gap");

  return (
    <div className={cardShell} onPointerMove={moveSpotlight}>
      <p className={eyebrow}>{ts(`skills_layer_${data.layer}_label`)}</p>
      <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {proven.map(({ name, depth }) => (
          <li key={name} className="flex items-center gap-2.5 text-sm">
            <span
              aria-hidden
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                depth === "shipped"
                  ? "bg-primary"
                  : "ring-1 ring-muted-foreground",
              )}
            />
            {name}
            <span className="sr-only">{` — ${ts(`skills_legend_${depth}`)}`}</span>
          </li>
        ))}
      </ul>
      {(coursework.length > 0 || gaps.length > 0) && (
        <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs">
          {coursework.length > 0 && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-mono uppercase tracking-[0.12em] text-subtle">
                {ts("skills_coursework_label")}
              </dt>
              <dd className="text-muted-foreground">
                {coursework.map((s) => s.name).join(" · ")}
              </dd>
            </div>
          )}
          {gaps.length > 0 && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-mono uppercase tracking-[0.12em] text-subtle">
                {ts("skills_gap_label")}
              </dt>
              <dd className="text-muted-foreground">
                {gaps.map((s) => s.name).join(" · ")}
              </dd>
            </div>
          )}
        </dl>
      )}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          {ts("skills_legend_shipped")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-1.5 rounded-full ring-1 ring-muted-foreground"
          />
          {ts("skills_legend_built")}
        </span>
      </p>
    </div>
  );
}
