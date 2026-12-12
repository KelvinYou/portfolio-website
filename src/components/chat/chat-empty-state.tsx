"use client";

import { ArrowUpRight, BookOpen, Bot, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { ChatCore } from "@/components/chat/chat-core";
import { useEmptyIntro } from "@/components/chat/chat-motion";
import type { ChatCorpus } from "@/components/chat/chat-provider";
import { moveSpotlight } from "@/components/cinematic/atmosphere";

const SUGGESTIONS = [
  { key: "suggest_1", Icon: CreditCard },
  { key: "suggest_2", Icon: Bot },
  { key: "suggest_3", Icon: BookOpen },
] as const;

export interface ChatEmptyStateProps {
  corpus: ChatCorpus;
  onAsk: (text: string) => void;
}

/**
 * Opening screen: the core, a poster-scale greeting that rises a word at a
 * time, what the assistant knows, and three lit starters.
 */
export function ChatEmptyState({ corpus, onAsk }: ChatEmptyStateProps) {
  const t = useTranslations("chat");
  const root = useRef<HTMLDivElement>(null);
  useEmptyIntro(root);
  const words = t("empty_title").split(" ");

  return (
    <div ref={root} className="flex flex-col gap-7 pb-2">
      <div>
        <span data-e="core" className="mb-6 inline-flex">
          <ChatCore size={72} />
        </span>
        <h2 className="font-heading text-3xl leading-[1.05] font-semibold tracking-tight sm:text-4xl">
          {words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="inline-block overflow-hidden pb-[0.08em] align-bottom"
            >
              <span data-e="word" className="cine-title inline-block">
                {word}
                {i < words.length - 1 ? " " : ""}
              </span>
            </span>
          ))}
        </h2>
        <p
          data-e="caption"
          className="mt-3 max-w-md font-mono text-xs leading-relaxed tracking-wide text-muted-foreground"
        >
          {t("empty_caption", corpus)}
        </p>
      </div>
      <ul className="grid gap-2.5">
        {SUGGESTIONS.map(({ key, Icon }, i) => (
          <li key={key} data-e="starter">
            <button
              type="button"
              onClick={() => onAsk(t(key))}
              onPointerMove={moveSpotlight}
              className="cine-glass cine-spotlight group flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left text-sm transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1.5 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span
                aria-hidden
                className="font-mono text-[11px] tracking-[0.2em] text-subtle transition-colors group-hover:text-primary-ink"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                aria-hidden
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] transition-[transform,box-shadow] duration-500 group-hover:rotate-[-8deg] group-hover:shadow-[0_0_20px_-4px_rgba(0,240,255,0.7)]"
              >
                <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-primary-ink" />
              </span>
              <span className="flex-1">{t(key)}</span>
              <ArrowUpRight
                className="size-4 shrink-0 -translate-x-2 text-primary-ink opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
