"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { ReadingBand } from "@/components/layout/reading-grid";
import { Link } from "@/i18n/navigation";
import { topicOf } from "@/lib/blog-topic";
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
    <div role="region" aria-labelledby={`${listId}-label`}>
      <ReadingBand
        label={
          <h2
            id={`${listId}-label`}
            className="font-heading text-2xl font-semibold tracking-tight"
          >
            {t("notes_title")}
          </h2>
        }
      >
        <p className="max-w-[44rem] text-base leading-relaxed text-muted-foreground">
          {t("notes_intro", { count: notes.length })}
        </p>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={listId}
          className="mt-4 inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-border bg-card pl-4 pr-3 text-sm text-foreground hover:border-primary-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? t("notes_hide") : t("notes_show")}
          <Plus
            className={cn(
              "size-3.5",
              open && "rotate-[135deg] text-primary-ink",
            )}
            aria-hidden="true"
          />
        </button>

        {open && (
          <ul id={listId} className="mt-6 border-t border-border">
            {notes.map((note) => (
              <li
                key={note.slug}
                className="border-b border-border last:border-0"
              >
                <Link
                  href={`/blog/${note.slug}`}
                  className="group grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-4 gap-y-1 py-4 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[3.75rem_minmax(0,1fr)_auto]"
                >
                  <time
                    dateTime={note.date}
                    className="pt-0.5 text-sm tabular-nums text-muted-foreground"
                  >
                    {formatMonthDay(note.date)}
                  </time>
                  <span className="text-base font-medium leading-snug text-foreground group-hover:text-primary-ink">
                    {note.title}
                  </span>
                  <span className="col-start-2 text-sm text-muted-foreground sm:col-start-3 sm:row-start-1 sm:pt-0.5 sm:text-right">
                    {topicOf(note)} ·{" "}
                    {t("minutes", { count: note.readingMinutes })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </ReadingBand>
    </div>
  );
}
