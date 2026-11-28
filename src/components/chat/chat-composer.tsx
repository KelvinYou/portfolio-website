"use client";

import { ArrowUp, Square } from "lucide-react";
import { useTranslations } from "next-intl";
import { forwardRef, useLayoutEffect, useRef } from "react";

import { cn } from "@/lib/utils";

export const CHAT_MAX_CHARS = 500;
const COUNTER_FROM = 400;

export interface ChatComposerProps {
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
}

/** One rounded field that grows with the question; send turns into stop. */
export const ChatComposer = forwardRef<HTMLTextAreaElement, ChatComposerProps>(
  function ChatComposer({ value, busy, onChange, onSubmit, onStop }, ref) {
    const t = useTranslations("chat");
    const localRef = useRef<HTMLTextAreaElement | null>(null);

    useLayoutEffect(() => {
      const el = localRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
    }, [value]);

    return (
      <form
        className="px-3 pt-2 pb-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div
          className={cn(
            "flex items-end gap-2 rounded-2xl border border-border bg-background/60 p-1.5 pl-3.5 transition-[border-color,box-shadow]",
            "focus-within:border-primary/60 focus-within:shadow-[0_0_0_3px_rgba(0,240,255,0.12)]",
          )}
        >
          <textarea
            ref={(el) => {
              localRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            value={value}
            maxLength={CHAT_MAX_CHARS}
            rows={1}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                onSubmit();
              }
            }}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="max-h-32 min-h-8 flex-1 resize-none border-0 bg-transparent py-1.5 text-sm shadow-none outline-none placeholder:text-muted-foreground focus:outline-none focus-visible:ring-0 focus-visible:outline-none"
          />
          {busy ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={t("stop")}
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Square className="size-3 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!value.trim()}
              aria-label={t("send")}
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-[opacity,box-shadow] hover:shadow-[0_0_16px_rgba(0,240,255,0.35)] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-30 disabled:hover:shadow-none"
            >
              <ArrowUp className="size-4" />
            </button>
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-3 px-1 text-[11px] text-muted-foreground">
          <span>{t("disclaimer")}</span>
          {value.length >= COUNTER_FROM && (
            <span className="shrink-0 tabular-nums">
              {value.length}/{CHAT_MAX_CHARS}
            </span>
          )}
        </div>
      </form>
    );
  },
);
