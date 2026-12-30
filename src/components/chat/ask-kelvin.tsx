"use client";

import { useChat } from "@ai-sdk/react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { ChatCore, type CoreState } from "@/components/chat/chat-core";
import { useChatControls } from "@/components/chat/chat-provider";
import { cn } from "@/lib/utils";

// The overlay (dialog, markdown, cards) loads on first open, so pages only
// ship the launcher.
const ChatOverlay = dynamic(() => import("@/components/chat/chat-overlay"), {
  ssr: false,
});

/**
 * "Ask about Kelvin" — one assistant entry point, the corner launcher on every
 * page. ⌘K opens the same overlay. Server side: `src/app/api/chat/route.ts`;
 * see docs/ai-chat.md.
 */
export function AskKelvin() {
  const t = useTranslations("chat");
  const { chat, open, setOpen } = useChatControls();
  // Throttled: the launcher only needs a summary, not every streamed token.
  const { messages, status } = useChat({ chat, experimental_throttle: 250 });
  // Mount the overlay on first open and keep it mounted, so closing keeps
  // the conversation and its scroll position.
  const [mounted, setMounted] = useState(false);
  // Derived during render (React's "adjust state on prop change" pattern),
  // not in an effect, so the first open mounts it in the same pass.
  if (open && !mounted) setMounted(true);

  const busy = status === "submitted" || status === "streaming";
  const core: CoreState =
    status === "submitted"
      ? "thinking"
      : status === "streaming"
        ? "speaking"
        : "idle";
  const replies = messages.filter((m) => m.role === "assistant").length;

  // ⌘K / Ctrl+K toggles the assistant from anywhere on the page.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <>
      {mounted && <ChatOverlay />}
      <button
        type="button"
        data-ask-pill=""
        data-live={busy}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={replies > 0 ? t("launcher_continue") : t("open")}
        className={cn(
          "chat-beam group fixed right-4 bottom-4 z-40 flex h-12 min-w-12 items-center justify-center gap-2.5 rounded-full border border-border bg-popover text-sm font-medium text-foreground shadow-[0_18px_50px_-18px_rgba(0,240,255,0.55)] sm:right-6 sm:bottom-6 sm:pr-2 sm:pl-2",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          "transition-[box-shadow,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_24px_60px_-16px_rgba(0,240,255,0.75)] motion-reduce:transition-none",
          open && "hidden",
        )}
      >
        <ChatCore state={core} size={30} />
        <span className="hidden sm:inline">
          {replies > 0 ? t("launcher_continue") : t("launcher")}
        </span>
        {replies > 0 && (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-gradient-to-br from-[#00c8dc] to-[#7c5cff] font-mono text-[10px] text-white shadow-[0_0_10px_rgba(0,240,255,0.7)] sm:static sm:size-auto sm:px-1.5 sm:py-px"
          >
            {replies}
          </span>
        )}
        <kbd className="hidden rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
          ⌘K
        </kbd>
      </button>
    </>
  );
}
