"use client";

import { ArrowUp, Square } from "lucide-react";
import { useTranslations } from "next-intl";
import { forwardRef, useLayoutEffect, useRef } from "react";

import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { cn, fieldFocusWithin, fieldInputReset } from "@/lib/utils";

/** The send button's gradient pill, shared with the hero input. */
export const sendButton =
  "flex shrink-0 items-center justify-center bg-gradient-to-br from-[#00e0f0] via-[#2e8bff] to-[#7c5cff] text-white shadow-[0_6px_20px_-6px_rgba(0,240,255,0.8)] transition-[opacity,box-shadow,transform] duration-300 hover:scale-105 hover:shadow-[0_8px_28px_-4px_rgba(0,240,255,0.9)] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:scale-100 disabled:opacity-25 disabled:shadow-none disabled:grayscale";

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
    const formRef = useRef<HTMLFormElement>(null);
    const { contextSafe } = useGSAP({ scope: formRef });

    // Sending: the field dips and a ring of light leaves the button.
    const punch = contextSafe(() => {
      if (!window.matchMedia(MOTION_OK).matches) return;
      gsap.fromTo(
        "[data-field]",
        { scale: 0.985 },
        { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" },
      );
      gsap.fromTo(
        "[data-ring]",
        { scale: 0.6, opacity: 0.9 },
        { scale: 2.4, opacity: 0, duration: 0.7, ease: "expo.out" },
      );
    });

    function send() {
      if (value.trim() && !busy) punch();
      onSubmit();
    }

    useLayoutEffect(() => {
      const el = localRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
    }, [value]);

    return (
      <form
        ref={formRef}
        className="px-3 pt-2 pb-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div
          data-field=""
          data-live={busy}
          className={cn(
            "chat-beam relative flex items-end gap-2 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] p-1.5 pl-4 shadow-[0_20px_50px_-30px_rgba(0,240,255,0.5)] backdrop-blur-xl",
            fieldFocusWithin,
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
                send();
              }
            }}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className={cn(
              "max-h-32 min-h-8 flex-1 resize-none border-0 bg-transparent py-1.5 text-sm shadow-none placeholder:text-muted-foreground",
              fieldInputReset,
            )}
          />
          {busy ? (
            <button
              type="button"
              onClick={onStop}
              aria-label={t("stop")}
              className="chat-beam relative flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--glass)] text-foreground [--beam-opacity:1] [--beam-speed:1.2s] transition-colors hover:text-primary-ink focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <Square className="size-3 fill-current" />
            </button>
          ) : (
            <span className="relative inline-flex">
              <span
                aria-hidden
                data-ring=""
                className="pointer-events-none absolute inset-0 rounded-full border border-[#00f0ff] opacity-0"
              />
              <button
                type="submit"
                disabled={!value.trim()}
                aria-label={t("send")}
                className={cn(sendButton, "size-9 rounded-full")}
              >
                <ArrowUp className="size-4" />
              </button>
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 px-1 font-mono text-[10px] tracking-wide text-subtle">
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
