"use client";

import { BookOpen, Github, Linkedin, Link2, Mail } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const LINK = /\[([^\]]+)\]\(((?:https?:|mailto:)[^)\s]+)\)/g;
const MAX_SOURCES = 4;

export interface ChatSource {
  label: string;
  href: string;
}

/** Markdown links in an answer, de-duplicated, in order of first citation. */
export function extractSources(text: string): ChatSource[] {
  const seen = new Map<string, ChatSource>();
  for (const [, label, href] of text.matchAll(LINK)) {
    if (!seen.has(href)) seen.set(href, { label, href });
  }
  return [...seen.values()].slice(0, MAX_SOURCES);
}

function iconFor(href: string) {
  if (href.startsWith("mailto:")) return Mail;
  if (href.includes("/blog/")) return BookOpen;
  if (href.includes("github.com")) return Github;
  if (href.includes("linkedin.com")) return Linkedin;
  return Link2;
}

export interface ChatSourcesProps {
  sources: ChatSource[];
}

/** The evidence trail under an answer: every page the answer leaned on. */
export function ChatSources({ sources }: ChatSourcesProps) {
  const t = useTranslations("chat");
  if (sources.length === 0) return null;

  return (
    <div className="mt-3">
      <p className="mb-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {t("sources")}
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {sources.map(({ label, href }) => {
          const Icon = iconFor(href);
          return (
            <li key={href}>
              <a
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                title={label}
                className={cn(
                  "inline-flex max-w-[16rem] items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs",
                  "text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                  "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                )}
              >
                <Icon className="size-3 shrink-0" aria-hidden />
                <span className="truncate">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
