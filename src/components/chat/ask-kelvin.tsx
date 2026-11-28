"use client";

import { useChat } from "@ai-sdk/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Loader2, MessageCircle, Send, Square, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { ChatMessage } from "@/components/chat/chat-message";
import { Button } from "@/components/ui/button";
import { personalInfo } from "@/constants/data";

const MAX_CHARS = 500;
// wa.me wants the number as digits only, country code first.
const WHATSAPP_URL = `https://wa.me/${personalInfo.contact.phone.replace(/\D/g, "")}`;
const SUGGESTION_KEYS = ["suggest_1", "suggest_2", "suggest_3"] as const;

/**
 * "Ask about Kelvin" — a floating assistant grounded in the site's own data.
 * Server side lives in `src/app/api/chat/route.ts`; see docs/ai-chat.md.
 */
export function AskKelvin() {
  const t = useTranslations("chat");
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, stop, error, clearError } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const busy = status === "submitted" || status === "streaming";

  // The fallback carries the visitor's question into WhatsApp, so they
  // don't have to type it twice.
  const lastQuestion = messages
    .findLast((m) => m.role === "user")
    ?.parts.map((part) => (part.type === "text" ? part.text : ""))
    .join("");
  const whatsappHref = lastQuestion
    ? `${WHATSAPP_URL}?text=${encodeURIComponent(
        `${t("whatsapp_greeting")}\n\n${lastQuestion}`,
      )}`
    : WHATSAPP_URL;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, status]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (error) clearError();
    sendMessage({ text: trimmed });
    setInput("");
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t("title")}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className="fixed inset-x-4 bottom-20 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl sm:inset-x-auto sm:right-6 sm:w-96"
          >
            <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <p className="font-heading text-sm font-semibold">
                  {t("title")}
                </p>
                <p className="text-xs text-muted-foreground">{t("subtitle")}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                aria-label={t("close")}
              >
                <X />
              </Button>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
              aria-live="polite"
            >
              {messages.length === 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{t("intro")}</p>
                  {SUGGESTION_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => ask(t(key))}
                      className="block w-full rounded-md border border-border px-3 py-2 text-left text-sm transition-colors hover:border-primary hover:text-primary"
                    >
                      {t(key)}
                    </button>
                  ))}
                </div>
              )}
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {status === "submitted" && (
                <Loader2
                  className="size-4 animate-spin text-muted-foreground"
                  aria-label={t("thinking")}
                />
              )}
              {error && (
                <p className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
                  {t("unavailable")}{" "}
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-primary"
                  >
                    WhatsApp
                  </a>
                </p>
              )}
            </div>

            <form
              className="flex items-end gap-2 border-t border-border p-3"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <textarea
                ref={inputRef}
                value={input}
                maxLength={MAX_CHARS}
                rows={1}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                placeholder={t("placeholder")}
                aria-label={t("placeholder")}
                className="max-h-32 min-h-9 flex-1 resize-none rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
              {busy ? (
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => stop()}
                  aria-label={t("stop")}
                >
                  <Square />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim()}
                  aria-label={t("send")}
                >
                  <Send />
                </Button>
              )}
            </form>
            <p className="px-3 pb-2 text-[11px] text-muted-foreground">
              {t("disclaimer")}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? t("close") : t("open")}
        className="btn-bold-hover fixed right-4 bottom-4 z-50 h-12 rounded-full px-4 shadow-lg sm:right-6 sm:bottom-6"
      >
        {open ? <X /> : <MessageCircle />}
        <span className="hidden sm:inline">{t("launcher")}</span>
      </Button>
    </>
  );
}
