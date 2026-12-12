"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { memo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import { AnswerCards, CardSkeleton } from "@/components/chat/chat-cards";
import { ChatCore } from "@/components/chat/chat-core";
import {
  useFirstMount,
  usePopIn,
  useTurnEnter,
} from "@/components/chat/chat-motion";
import { answerOf, messageText } from "@/components/chat/message-parts";
import type { ChatUIMessage } from "@/lib/chat/card-types";
import { cn } from "@/lib/utils";

export { answerOf, messageText };

export interface ChatMessageProps {
  message: ChatUIMessage;
  /** True while this message is still being produced. */
  pending: boolean;
}

/** The model's words so far: the answer text, else any plain text parts. */
function wordsOf(message: ChatUIMessage): string {
  const answer = message.parts.find((p) => p.type === "tool-answer");
  if (answer && "input" in answer && answer.input?.text) {
    return answer.input.text;
  }
  return messageText(message);
}

/**
 * User turns are compact bubbles; assistant turns are a sentence or two of
 * prose followed by cards whose every fact comes from the site's data.
 */
export const ChatMessage = memo(function ChatMessage({
  message,
  pending,
}: ChatMessageProps) {
  const t = useTranslations("chat");
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const fresh = useFirstMount(message.id);
  useTurnEnter(root, message.role === "user" ? "user" : "assistant", fresh);
  const text = wordsOf(message);

  if (message.role === "user") {
    return (
      <div ref={root} className="flex justify-end">
        <p className="chat-bubble-user max-w-[85%] rounded-3xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-background">
          {text}
        </p>
      </div>
    );
  }

  const answerPart = message.parts.find((p) => p.type === "tool-answer");
  const answer = answerOf(message);
  const failed = answerPart?.state === "output-error";
  const awaitingCards = Boolean(answerPart) && !answer && !failed;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked (permissions, insecure context): nothing to undo.
    }
  }

  return (
    <div
      ref={root}
      className="chat-answer-rail group flex gap-3"
      style={{ "--rail": 1 } as React.CSSProperties}
    >
      <span data-t="core" className="mt-0.5 inline-flex">
        <ChatCore state={pending ? "speaking" : "idle"} size={26} />
      </span>
      <div className="min-w-0 flex-1 space-y-4">
        {text && (
          <div
            data-t="words"
            className={cn(
              "text-[15px] leading-relaxed text-foreground [&_a]:underline [&_a]:decoration-primary-ink/40 [&_a]:underline-offset-4 [&_p+p]:mt-2 [&_strong]:font-semibold [&_strong]:text-primary-ink",
              pending && !answer && "chat-caret",
            )}
          >
            {/* Markdown only matters for a plain-text fallback reply; the
                answer tool's text is asked to carry no markup. */}
            <ReactMarkdown
              components={{
                a: ({ href, children }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {text}
            </ReactMarkdown>
          </div>
        )}
        {failed && !text && (
          <p className="text-sm text-muted-foreground">{t("answer_failed")}</p>
        )}
        {awaitingCards && pending && <CardSkeleton />}
        {answer && <AnswerCards answer={answer} animate={fresh} />}
        {!pending && text && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] tracking-wide text-muted-foreground opacity-100 transition-[opacity,background-color] hover:bg-[var(--glass)] hover:text-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          >
            {copied ? (
              <Check className="size-3" />
            ) : (
              <Copy className="size-3" />
            )}
            {copied ? t("copied") : t("copy")}
          </button>
        )}
      </div>
    </div>
  );
});

/** Next questions the model suggested, under the latest answer only. */
export function FollowUps({
  questions,
  onAsk,
}: {
  questions: string[];
  onAsk: (text: string) => void;
}) {
  const t = useTranslations("chat");
  const root = useRef<HTMLDivElement>(null);
  usePopIn(root);
  return (
    <div ref={root} className="pl-9">
      <p className="cine-eyebrow mb-3 text-[11px]">{t("follow_ups")}</p>
      <ul className="flex flex-wrap gap-2">
        {questions.map((q) => (
          <li key={q} data-pop="">
            <button
              type="button"
              onClick={() => onAsk(q)}
              className="chat-beam relative group inline-flex items-center gap-1.5 rounded-full border border-border bg-[var(--glass)] px-3.5 py-1.5 text-left text-xs text-muted-foreground backdrop-blur transition-[color,transform] duration-300 [--beam-opacity:0.25] hover:-translate-y-0.5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {q}
              <ArrowUpRight
                className="size-3 shrink-0 opacity-50 transition-[opacity,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Waiting for the first token: the core spins up and the bars wave. */
export function ChatThinking({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null);
  usePopIn(root);
  return (
    <div ref={root} className="flex items-center gap-3">
      <span data-pop="" className="inline-flex">
        <ChatCore state="thinking" size={26} />
      </span>
      <span data-pop="" className="chat-wave" aria-hidden>
        <span />
        <span />
        <span />
        <span />
      </span>
      <p data-pop="" className="text-shimmer font-mono text-xs tracking-wide">
        {label}
      </p>
    </div>
  );
}
