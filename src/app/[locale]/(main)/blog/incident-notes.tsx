"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Link } from "@/i18n/navigation";
import { topicOf } from "@/lib/blog-topic";
import { ScrollTrigger } from "@/lib/gsap";
import type { PostIndexEntry } from "@/lib/mdx";
import { formatMonthDay, cn } from "@/lib/utils";

/**
 * The short incident write-ups (`format: note`), collapsed below the essays so
 * fifteen 3-minute notes don't bury the long posts. Open, each note is one
 * line: date, title, topic, minutes. Search and topic results still list
 * notes inline with the essays; this block is only for browsing.
 */
export function IncidentNotes({ notes }: { notes: PostIndexEntry[] }) {
  const t = useTranslations("blog");
  const [open, setOpen] = useState(false);
  const listId = useId();

  if (notes.length === 0) return null;

  return (
    // A `div` with a region role, not a `section`: globals.css pads every bare
    // `section` outside any cascade layer, and utilities can't undo it.
    <div
      role="region"
      aria-labelledby={`${listId}-label`}
      className="mb-16 grid gap-x-12 lg:grid-cols-[12rem_minmax(0,46rem)]"
    >
      <div aria-hidden="true" className="hidden lg:block" />
      <div className="cine-glass !rounded-3xl p-6 sm:p-8">
        <p className="cine-eyebrow">
          <span className="text-primary-ink tabular-nums">
            {String(notes.length).padStart(2, "0")}
          </span>
          <span id={`${listId}-label`}>{t("notes_title")}</span>
        </p>
        <h2 className="mt-4 max-w-[34ch] font-heading text-xl font-semibold leading-snug tracking-[-0.02em] text-foreground sm:text-2xl">
          {t("notes_intro", { count: notes.length })}
        </h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={listId}
          className="mt-6 inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] pl-4 pr-3 text-[13px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? t("notes_hide") : t("notes_show")}
          <Plus
            className={cn(
              "size-3.5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              open && "rotate-[135deg] text-primary-ink",
            )}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              id={listId}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              // Height animates from 0; later trigger positions are stale until it settles.
              onAnimationComplete={() => ScrollTrigger.refresh()}
              className="mt-6 overflow-hidden border-t border-border/60"
            >
              {notes.map((note) => (
                <li
                  key={note.slug}
                  className="border-b border-border/60 last:border-0"
                >
                  <Link
                    href={`/blog/${note.slug}`}
                    className="group grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-4 gap-y-1 py-4 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[3.75rem_minmax(0,1fr)_auto]"
                  >
                    <time
                      dateTime={note.date}
                      className="pt-0.5 font-mono text-xs tabular-nums text-muted-foreground"
                    >
                      {formatMonthDay(note.date)}
                    </time>
                    <span className="text-[15px] font-medium leading-snug text-foreground transition-colors group-hover:text-primary-ink">
                      {note.title}
                    </span>
                    <span className="col-start-2 font-mono text-[11px] text-muted-foreground sm:col-start-3 sm:row-start-1 sm:pt-0.5 sm:text-right">
                      {topicOf(note)} ·{" "}
                      {t("minutes", { count: note.readingMinutes })}
                    </span>
                  </Link>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
