"use client";

import { useChat } from "@ai-sdk/react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useReducedMotion } from "framer-motion";
import { MessageCircle, RotateCcw, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatEmptyState } from "@/components/chat/chat-empty-state";
import {
  ChatMessage,
  FollowUps,
  answerOf,
  messageText,
} from "@/components/chat/chat-message";
import { useChatControls } from "@/components/chat/chat-provider";
import { personalInfo } from "@/constants/data";
import { cn } from "@/lib/utils";

// wa.me wants the number as digits only, country code first.
const WHATSAPP_URL = `https://wa.me/${personalInfo.contact.phone.replace(/\D/g, "")}`;

const iconButton =
  "flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * The assistant as a centered full-screen dialog: wide enough for answer
 * cards, which the old 400px corner panel was not. Radix provides the focus
 * trap, Esc, scroll lock and focus return. Loaded lazily by `AskKelvin`.
 */
export default function ChatOverlay() {
  const t = useTranslations("chat");
  const reduceMotion = useReducedMotion();
  const { chat, corpus, open, setOpen, ask } = useChatControls();
  const { messages, status, stop, error, clearError, setMessages } = useChat({
    chat,
  });
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const busy = status === "submitted" || status === "streaming";
  const last = messages[messages.length - 1];
  const lastAnswer =
    last?.role === "assistant" && status === "ready" ? answerOf(last) : null;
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

  function submit(text: string) {
    if (!text.trim() || busy) return;
    ask(text);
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
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-background/70 backdrop-blur-md" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className={cn(
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98] data-[state=closed]:zoom-out-[0.98] duration-200 motion-reduce:animate-none",
            "fixed z-50 flex flex-col overflow-hidden bg-background pb-[env(safe-area-inset-bottom)] outline-none",
            "inset-0",
            "sm:inset-x-auto sm:top-[4dvh] sm:bottom-[4dvh] sm:left-1/2 sm:w-[min(760px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-3xl sm:border sm:border-border sm:shadow-2xl",
          )}
        >
          <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-6">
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
              <DialogPrimitive.Title className="font-heading text-sm leading-tight font-semibold">
                {t("title")}
              </DialogPrimitive.Title>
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
            <DialogPrimitive.Close
              aria-label={t("close")}
              className={iconButton}
            >
              <X className="size-4" />
            </DialogPrimitive.Close>
          </header>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
          >
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-6">
              {messages.length === 0 ? (
                <ChatEmptyState corpus={corpus} onAsk={submit} />
              ) : (
                messages.map((message, i) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    pending={busy && i === messages.length - 1}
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
              {lastAnswer && lastAnswer.followUps.length > 0 && (
                <FollowUps questions={lastAnswer.followUps} onAsk={submit} />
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
          </div>

          {/* Announce finished answers only — not every streamed token. */}
          <p className="sr-only" aria-live="polite">
            {lastAnswer?.text ?? ""}
          </p>

          <div className="mx-auto w-full max-w-2xl sm:px-3">
            <ChatComposer
              ref={inputRef}
              value={input}
              busy={busy}
              onChange={setInput}
              onSubmit={() => submit(input)}
              onStop={stop}
            />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
