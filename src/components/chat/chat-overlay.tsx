"use client";

import { useChat } from "@ai-sdk/react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useReducedMotion } from "framer-motion";
import { MessageCircle, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatCore, type CoreState } from "@/components/chat/chat-core";
import { ChatEmptyState } from "@/components/chat/chat-empty-state";
import {
  ChatMessage,
  ChatThinking,
  FollowUps,
  answerOf,
  messageText,
} from "@/components/chat/chat-message";
import { resetEntered, usePanelIntro } from "@/components/chat/chat-motion";
import { useChatControls } from "@/components/chat/chat-provider";
import { personalInfo } from "@/constants/data";
import { cn } from "@/lib/utils";

// wa.me wants the number as digits only, country code first.
const WHATSAPP_URL = `https://wa.me/${personalInfo.contact.phone.replace(/\D/g, "")}`;

const iconButton =
  "flex size-9 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-300 hover:bg-[var(--glass)] hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * The assistant as a centered full-screen dialog: wide enough for answer
 * cards. Radix provides the focus trap, Esc, scroll lock and focus return.
 * Loaded lazily by `AskKelvin`. The "Signal Core" look (beam border, aurora,
 * the state orb) is chat.css; the choreography is chat-motion.ts.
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
  const core: CoreState =
    status === "submitted"
      ? "thinking"
      : status === "streaming"
        ? "speaking"
        : "idle";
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
    resetEntered();
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-background/60 backdrop-blur-xl duration-500" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          data-live={busy}
          className={cn(
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.96] duration-200 motion-reduce:animate-none",
            "chat-beam chat-beam--inset fixed z-50 flex flex-col overflow-hidden bg-background/80 pb-[env(safe-area-inset-bottom)] outline-none backdrop-blur-2xl",
            "inset-0",
            "sm:inset-x-auto sm:top-[4dvh] sm:bottom-[4dvh] sm:left-1/2 sm:w-[min(780px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-3xl sm:border sm:border-[var(--glass-border)] sm:shadow-[0_40px_120px_-40px_rgba(0,240,255,0.35),0_0_0_1px_rgba(255,255,255,0.02)]",
          )}
        >
          <PanelStage>
            <div aria-hidden className="chat-aurora" data-live={busy} />
            <div aria-hidden className="chat-grid" />

            <header
              data-intro="head"
              className="relative z-10 flex items-center gap-3 border-b border-[var(--glass-border)] px-4 py-3 sm:px-6"
            >
              <ChatCore state={core} size={36} />
              <div className="min-w-0 flex-1">
                <DialogPrimitive.Title className="font-heading text-sm leading-tight font-semibold tracking-tight">
                  {t("title")}
                </DialogPrimitive.Title>
                <p className="flex items-center gap-1.5 truncate font-mono text-[11px] tracking-wide text-muted-foreground">
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      busy
                        ? "animate-pulse bg-[#00f0ff] shadow-[0_0_8px_#00f0ff]"
                        : "bg-emerald-400 shadow-[0_0_6px_rgb(52,211,153)]",
                    )}
                  />
                  <span className="truncate">{t("subtitle")}</span>
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  aria-label={t("new_chat")}
                  title={t("new_chat")}
                  className={cn(iconButton, "hover:-rotate-180")}
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <DialogPrimitive.Close
                aria-label={t("close")}
                className={cn(iconButton, "hover:rotate-90")}
              >
                <X className="size-4" />
              </DialogPrimitive.Close>
              <span aria-hidden className="chat-scan" data-live={busy} />
            </header>

            <div
              ref={scrollRef}
              data-intro="body"
              className="relative z-10 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6"
            >
              <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-end gap-7">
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
                  <ChatThinking label={t("reading", corpus)} />
                )}
                {lastAnswer && lastAnswer.followUps.length > 0 && (
                  <FollowUps
                    key={last.id}
                    questions={lastAnswer.followUps}
                    onAsk={submit}
                  />
                )}
                {error && (
                  <div className="cine-glass p-4 text-sm">
                    <p className="text-muted-foreground">{t("unavailable")}</p>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00c8dc] to-[#7c5cff] px-3.5 py-1.5 text-xs font-medium text-white shadow-[0_8px_24px_-8px_rgba(0,240,255,0.6)] transition-transform hover:-translate-y-0.5"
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

            <div
              data-intro="foot"
              className="relative z-10 mx-auto w-full max-w-2xl sm:px-3"
            >
              <ChatComposer
                ref={inputRef}
                value={input}
                busy={busy}
                onChange={setInput}
                onSubmit={() => submit(input)}
                onStop={stop}
              />
            </div>
          </PanelStage>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Mounts with the dialog content, so each open replays the intro. */
function PanelStage({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  usePanelIntro(stage);
  return (
    <div ref={stage} className="relative flex min-h-0 flex-1 flex-col">
      {children}
    </div>
  );
}
