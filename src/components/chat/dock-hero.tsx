"use client";

import { ArrowUp, History } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

import { sendButton } from "@/components/chat/chat-composer";
import { ChatCore, type CoreState } from "@/components/chat/chat-core";
import { MOTION_OK, gsap, useGSAP } from "@/lib/gsap";
import { cn, fieldFocusWithin, fieldInputReset } from "@/lib/utils";

const STARTERS = ["suggest_1", "suggest_2"] as const;
const TYPED = ["suggest_1", "suggest_2", "suggest_3"] as const;

const chip =
  "chat-beam relative rounded-full border border-border bg-[var(--glass)] px-3.5 py-1.5 text-left text-xs text-muted-foreground backdrop-blur transition-[color,transform] duration-300 [--beam-opacity:0.2] hover:-translate-y-0.5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

export interface DockHeroProps {
  value: string;
  onChange: (value: string) => void;
  onAsk: (text: string) => void;
  onResume: () => void;
  core: CoreState;
  /** Answers given so far in this tab's conversation. */
  replies: number;
  lastQuestion: string;
  /** The latest answer's suggested next questions. */
  followUps: string[];
}

/**
 * The dock's hero form: a full field. A fresh visitor gets two starters and a
 * placeholder that types example questions; once a conversation exists, the
 * row under the field resumes it and offers its follow-ups instead, so the
 * hero is a way back into the chat, not only a way in.
 */
export function DockHero({
  value,
  onChange,
  onAsk,
  onResume,
  core,
  replies,
  lastQuestion,
  followUps,
}: DockHeroProps) {
  const t = useTranslations("chat");
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typer = useRef<gsap.core.Timeline | null>(null);
  const fresh = replies === 0;
  const placeholder = fresh ? t("hero_placeholder") : t("hero_followup");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-chip]", {
          y: 14,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: "back.out(1.7)",
          delay: 0.2,
        });
        const input = inputRef.current;
        if (!fresh || !input) return;
        const tl = gsap.timeline({ repeat: -1, delay: 2 });
        for (const key of TYPED) {
          const phrase = t(key);
          const p = { n: 0 };
          const draw = () => {
            input.placeholder = `${phrase.slice(0, Math.round(p.n))}▍`;
          };
          tl.to(p, {
            n: phrase.length,
            duration: phrase.length * 0.045,
            ease: "none",
            onUpdate: draw,
          })
            .to({}, { duration: 1.8 })
            .to(p, {
              n: 0,
              duration: phrase.length * 0.015,
              ease: "power1.in",
              onUpdate: draw,
            })
            .to({}, { duration: 0.3 });
        }
        if (document.activeElement === input || input.value) tl.pause();
        typer.current = tl;
        return () => {
          typer.current = null;
          // The attribute holds the committed value; the closure may be stale.
          input.placeholder = input.dataset.placeholder ?? "";
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [fresh], revertOnUpdate: true },
  );

  function hold() {
    typer.current?.pause();
    if (inputRef.current) inputRef.current.placeholder = placeholder;
  }

  function release() {
    if (!inputRef.current?.value) typer.current?.resume();
  }

  return (
    <div ref={root} data-dock-shell="" className="max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onAsk(value);
        }}
        className={cn(
          "chat-beam relative flex items-center gap-3 rounded-2xl border border-border bg-card/70 p-1.5 pl-2.5 shadow-[0_24px_60px_-30px_rgba(0,240,255,0.55)] backdrop-blur",
          fieldFocusWithin,
        )}
        data-live={core !== "idle"}
      >
        <span data-dock-core="" className="inline-flex">
          <ChatCore state={core} size={30} />
        </span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={hold}
          onBlur={release}
          maxLength={500}
          placeholder={placeholder}
          data-placeholder={placeholder}
          aria-label={t("hero_label")}
          className={cn(
            "min-w-0 flex-1 border-0 bg-transparent py-2 text-sm placeholder:text-muted-foreground sm:text-base",
            fieldInputReset,
          )}
        />
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label={t("send")}
          className={cn(sendButton, "size-10 rounded-xl")}
        >
          <ArrowUp className="size-4" />
        </button>
      </form>

      <ul className="mt-3 flex flex-wrap gap-2">
        {fresh ? (
          STARTERS.map((key) => (
            <li key={key} data-chip="">
              <button
                type="button"
                onClick={() => onAsk(t(key))}
                className={chip}
              >
                {t(key)}
              </button>
            </li>
          ))
        ) : (
          <>
            <li data-chip="" className="max-w-full">
              <button
                type="button"
                onClick={onResume}
                aria-haspopup="dialog"
                className={cn(
                  chip,
                  "flex max-w-full items-center gap-2 text-foreground [--beam-opacity:0.6]",
                )}
              >
                <History
                  className="size-3.5 shrink-0 text-primary-ink"
                  aria-hidden
                />
                <span className="font-medium">{t("hero_resume")}</span>
                <span className="min-w-0 truncate text-muted-foreground">
                  {lastQuestion}
                </span>
                <span className="shrink-0 rounded-full bg-gradient-to-r from-[#00c8dc] to-[#7c5cff] px-1.5 py-px font-mono text-[10px] text-white">
                  {t("hero_replies", { count: replies })}
                </span>
              </button>
            </li>
            {followUps.slice(0, 2).map((q) => (
              <li key={q} data-chip="">
                <button type="button" onClick={() => onAsk(q)} className={chip}>
                  {q}
                </button>
              </li>
            ))}
          </>
        )}
      </ul>
    </div>
  );
}
