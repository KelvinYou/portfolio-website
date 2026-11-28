"use client";

import { ArrowUpRight, BookOpen, Bot, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";

import type { ChatCorpus } from "@/components/chat/ask-kelvin";

const SUGGESTIONS = [
  { key: "suggest_1", Icon: CreditCard },
  { key: "suggest_2", Icon: Bot },
  { key: "suggest_3", Icon: BookOpen },
] as const;

export interface ChatEmptyStateProps {
  corpus: ChatCorpus;
  onAsk: (text: string) => void;
}

/** Opening screen: what the assistant knows, and three ways to start. */
export function ChatEmptyState({ corpus, onAsk }: ChatEmptyStateProps) {
  const t = useTranslations("chat");

  return (
    <div className="flex h-full flex-col justify-end gap-5 pb-1">
      <div>
        <h2 className="font-heading text-xl leading-tight font-semibold tracking-tight">
          {t("empty_title")}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("empty_caption", corpus)}
        </p>
      </div>
      <ul className="space-y-1.5">
        {SUGGESTIONS.map(({ key, Icon }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => onAsk(t(key))}
              className="group flex w-full items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Icon
                className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                aria-hidden
              />
              <span className="flex-1">{t(key)}</span>
              <ArrowUpRight
                className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
