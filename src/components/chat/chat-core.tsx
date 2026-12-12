"use client";

import "./chat.css";

import { cn } from "@/lib/utils";

export type CoreState = "idle" | "thinking" | "speaking";

/**
 * The assistant's "core": a lit orb inside two counter-rotating rings. Its
 * state is the chat's state — breathing when idle, spinning fast while it
 * reads, pulsing while words stream. Decorative; the state is also given in
 * text by whoever renders it. Loops are CSS (chat.css) and stop under
 * reduced motion.
 */
export function ChatCore({
  state = "idle",
  size = 32,
  className,
}: {
  state?: CoreState;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-state={state}
      className={cn("chat-core", className)}
      style={{ "--core-size": `${size}px` } as React.CSSProperties}
    >
      <span className="chat-core__ring chat-core__ring--b" />
      <span className="chat-core__ring" />
      <span className="chat-core__orb" />
    </span>
  );
}
