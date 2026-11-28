"use client";

import { useChat } from "@ai-sdk/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatEmptyState } from "@/components/chat/chat-empty-state";
import { ChatMessage, messageText } from "@/components/chat/chat-message";
import { personalInfo } from "@/constants/data";
import { cn } from "@/lib/utils";

// wa.me wants the number as digits only, country code first.
const WHATSAPP_URL = `https://wa.me/${personalInfo.contact.phone.replace(/\D/g, "")}`;

/** Dispatch on `window` to open the assistant from anywhere (e.g. the hero). */
export const OPEN_CHAT_EVENT = "ask-kelvin:open";

/** What the assistant is grounded in — shown so visitors know its scope. */
// A type alias, not an interface: next-intl's `t(key, values)` needs the
// implicit index signature only aliases get.
export type ChatCorpus = {
  roles: number;
  projects: number;
  posts: number;
};

export interface AskKelvinProps {
  corpus: ChatCorpus;
}

const iconButton =
  "flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * "Ask about Kelvin" — a floating assistant grounded in the site's own data.
 * Server side lives in `src/app/api/chat/route.ts`; see docs/ai-chat.md.
 */
export function AskKelvin({ corpus }: AskKelvinProps) {
  const t = useTranslations("chat");
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    clearError,
    setMessages,
  } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const busy = status === "submitted" || status === "streaming";
  const lastQuestion = messages.findLast((m) => m.role === "user");
  const whatsappHref = lastQuestion
    ? `${WHATSAPP_URL}?text=${encodeURIComponent(
        `${t("whatsapp_greeting")}\n\n${messageText(lastQuestion)}`,
      )}`
    : WHATSAPP_URL;

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, status, reduceMotion]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // ⌘K / Ctrl+K toggles the assistant from anywhere on the page.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    function onOpen() {
      setOpen(true);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
    };
  }, []);

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (error) clearError();
    sendMessage({ text: trimmed });
    setInput("");
  }

  function reset() {
    stop();
    clearError();
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t("title")}
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden border border-border bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur-2xl",
              "inset-x-0 bottom-0 h-[85dvh] rounded-t-3xl",
              "sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px] sm:origin-bottom-right sm:rounded-3xl",
            )}
          >
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <span
                aria-hidden
                className={cn(
                  "flex size-8 items-center justify-center rounded-full border border-border",
                  busy && "energetic-pulse border-primary/60 text-primary",
                )}
              >
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm leading-tight font-semibold">
                  {t("title")}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {t("subtitle")}
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  aria-label={t("new_chat")}
                  title={t("new_chat")}
                  className={iconButton}
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("close")}
                className={iconButton}
              >
                <X className="size-4" />
              </button>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4"
              aria-live="polite"
            >
              {messages.length === 0 ? (
                <ChatEmptyState corpus={corpus} onAsk={ask} />
              ) : (
                messages.map((message, i) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    streaming={
                      status === "streaming" && i === messages.length - 1
                    }
                  />
                ))
              )}
              {status === "submitted" && (
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex size-6 items-center justify-center rounded-full border border-primary/60 text-primary"
                  >
                    <Sparkles className="size-3" />
                  </span>
                  <p className="text-shimmer text-sm">{t("reading", corpus)}</p>
                </div>
              )}
              {error && (
                <div className="rounded-2xl border border-border p-3 text-sm">
                  <p className="text-muted-foreground">{t("unavailable")}</p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-shadow hover:shadow-[0_0_16px_rgba(0,240,255,0.35)]"
                  >
                    <MessageCircle className="size-3.5" />
                    {t("whatsapp_cta")}
                  </a>
                </div>
              )}
            </div>

            <ChatComposer
              ref={inputRef}
              value={input}
              busy={busy}
              onChange={setInput}
              onSubmit={() => ask(input)}
              onStop={stop}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? t("close") : t("open")}
        className={cn(
          // Solid inverse pill: glass on a void-black page disappeared.
          "btn-bold-hover fixed right-4 bottom-4 z-50 h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-medium text-background shadow-lg ring-1 ring-foreground/10 sm:right-6 sm:bottom-6",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          open ? "hidden sm:flex" : "flex sm:pr-2 sm:pl-4",
        )}
      >
        {open ? <X className="size-4" /> : <Sparkles className="size-4" />}
        {!open && <span className="hidden sm:inline">{t("launcher")}</span>}
        {!open && (
          <kbd className="hidden rounded-full border border-background/25 px-2 py-0.5 font-mono text-[10px] text-background/70 sm:inline">
            ⌘K
          </kbd>
        )}
      </button>
    </>
  );
}
