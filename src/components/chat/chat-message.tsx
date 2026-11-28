"use client";

import { ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { memo, useState } from "react";
import ReactMarkdown from "react-markdown";

import { AnswerCards, CardSkeleton } from "@/components/chat/chat-cards";
import type { AnswerData, ChatUIMessage } from "@/lib/chat/card-types";

export interface ChatMessageProps {
  message: ChatUIMessage;
  /** True while this message is still being produced. */
  pending: boolean;
}

/** Plain text parts only — what a user typed, or a non-tool fallback reply. */
export function messageText(message: ChatUIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

/** The resolved `answer` of an assistant message, once the server returned it. */
export function answerOf(message: ChatUIMessage): AnswerData | null {
  for (const part of message.parts) {
    if (part.type === "tool-answer" && part.state === "output-available") {
      return part.output;
    }
  }
  return null;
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
  const text = wordsOf(message);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-foreground px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap text-background">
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
    <div className="group flex gap-3">
      <span
        aria-hidden
        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-border"
      >
        <Sparkles className="size-3" />
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        {text && (
          <div className="text-[15px] leading-relaxed text-foreground [&_a]:underline [&_a]:decoration-border [&_a]:underline-offset-4 [&_p+p]:mt-2 [&_strong]:font-semibold">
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
        {answer && <AnswerCards answer={answer} />}
        {!pending && text && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground opacity-100 transition-opacity hover:text-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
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
  return (
    <div className="pl-9">
      <p className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {t("follow_ups")}
      </p>
      <ul className="flex flex-wrap gap-2">
        {questions.map((q) => (
          <li key={q}>
            <button
              type="button"
              onClick={() => onAsk(q)}
              className="group inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {q}
              <ArrowUpRight
                className="size-3 shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
                aria-hidden
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
