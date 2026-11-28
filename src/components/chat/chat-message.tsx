"use client";

import { Check, Copy, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { memo, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { UIMessage } from "ai";

import { ChatSources, extractSources } from "@/components/chat/chat-sources";

export interface ChatMessageProps {
  message: UIMessage;
  /** True while this message is still receiving tokens. */
  streaming: boolean;
}

export function messageText(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

/**
 * User turns are compact bubbles; assistant turns are open prose with a mark,
 * the way answers read in a document rather than a messenger.
 */
export const ChatMessage = memo(function ChatMessage({
  message,
  streaming,
}: ChatMessageProps) {
  const t = useTranslations("chat");
  const [copied, setCopied] = useState(false);
  const text = messageText(message);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-foreground px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap text-background">
          {text}
        </p>
      </div>
    );
  }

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
      <div className="min-w-0 flex-1">
        <div className="text-sm leading-relaxed text-foreground [&_a]:underline [&_a]:decoration-border [&_a]:underline-offset-4 [&_a:hover]:text-primary [&_a:hover]:decoration-primary [&_li]:ml-4 [&_li+li]:mt-1 [&_ol]:my-2 [&_ol]:list-decimal [&_p+p]:mt-2 [&_strong]:font-semibold [&_ul]:my-2 [&_ul]:list-disc">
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
          {streaming && (
            <span
              aria-hidden
              className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-foreground motion-reduce:animate-none"
            />
          )}
        </div>
        {!streaming && text && (
          <>
            <ChatSources sources={extractSources(text)} />
            <button
              type="button"
              onClick={copy}
              className="mt-2 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground opacity-100 transition-opacity hover:text-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            >
              {copied ? (
                <Check className="size-3" />
              ) : (
                <Copy className="size-3" />
              )}
              {copied ? t("copied") : t("copy")}
            </button>
          </>
        )}
      </div>
    </div>
  );
});
