"use client";

import { memo } from "react";
import ReactMarkdown from "react-markdown";
import type { UIMessage } from "ai";

import { cn } from "@/lib/utils";

export interface ChatMessageProps {
  message: UIMessage;
}

/** One turn. Assistant text is markdown so cited posts render as links. */
export const ChatMessage = memo(function ChatMessage({
  message,
}: ChatMessageProps) {
  const text = message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed",
          isUser
            ? "bg-foreground text-background"
            : "bg-muted text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary [&_li]:ml-4 [&_ol]:list-decimal [&_p+p]:mt-2 [&_ul]:list-disc",
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{text}</p>
        ) : (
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
        )}
      </div>
    </div>
  );
});
