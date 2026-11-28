"use client";

import { ArrowUp, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useChatControls } from "@/components/chat/chat-provider";
import { cn } from "@/lib/utils";

const CHIPS = ["suggest_1", "suggest_2"] as const;

/**
 * The hero's way into the assistant: one field and two starter questions.
 * Submitting opens the full-screen chat with the question already sent. It
 * replaced the terminal card, which listed jargon a recruiter couldn't parse.
 */
export function HeroAsk() {
  const t = useTranslations("chat");
  const { ask } = useChatControls();
  const [value, setValue] = useState("");

  function submit(text: string) {
    if (!text.trim()) return;
    ask(text);
    setValue("");
  }

  return (
    <div className="max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
        className={cn(
          "flex items-center gap-2 rounded-2xl border border-border bg-card/70 p-1.5 pl-4 backdrop-blur transition-[border-color,box-shadow]",
          "focus-within:border-primary/60 focus-within:shadow-[0_0_0_3px_rgba(0,240,255,0.12)]",
        )}
      >
        <Sparkles className="size-4 shrink-0 text-primary-ink" aria-hidden />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          maxLength={500}
          placeholder={t("hero_placeholder")}
          aria-label={t("hero_label")}
          className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground sm:text-base"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label={t("send")}
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background transition-[opacity,box-shadow] hover:shadow-[0_0_16px_rgba(0,240,255,0.35)] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-30 disabled:hover:shadow-none"
        >
          <ArrowUp className="size-4" />
        </button>
      </form>
      <ul className="mt-3 flex flex-wrap gap-2">
        {CHIPS.map((key) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => submit(t(key))}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {t(key)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
