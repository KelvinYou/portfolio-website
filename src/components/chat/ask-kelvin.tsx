"use client";

import { useChat } from "@ai-sdk/react";
import { LoaderCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore } from "react";

import { KyMark } from "@/components/brand/ky-mark";
import { useChatControls } from "@/components/chat/chat-provider";
import { cn } from "@/lib/utils";

// The overlay (dialog, markdown, cards) loads on first open, so pages only
// ship the launcher.
const ChatOverlay = dynamic(() => import("@/components/chat/chat-overlay"), {
  ssr: false,
});

// The platform never changes, so there is nothing to subscribe to.
const subscribeNever = () => () => {};
const readShortcut = () =>
  /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";
const serverShortcut = () => "⌘K";

/**
 * "Ask about Kelvin" — one assistant entry point, the corner launcher on every
 * page. Still at rest; the mark becomes a spinner while an answer is in flight.
 * ⌘K / Ctrl+K opens the same overlay. Server side: `src/app/api/chat/route.ts`;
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
  const label = messages.some((m) => m.role === "assistant")
    ? t("launcher_continue")
    : t("launcher");
  const shortcut = useSyncExternalStore(
    subscribeNever,
    readShortcut,
    serverShortcut,
  );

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
        aria-label={label}
        className={cn(
          "group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-12 items-center justify-center gap-2.5 rounded-full border border-border bg-popover text-sm font-medium text-foreground shadow-[0_4px_16px_-6px_rgba(0,0,0,0.25)] sm:right-6 sm:bottom-6 sm:h-11 sm:w-auto sm:px-4",
          "transition-colors duration-150 hover:border-foreground/30 hover:bg-muted motion-reduce:transition-none",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          open && "hidden",
        )}
      >
        {busy ? (
          <LoaderCircle
            aria-hidden
            className="size-[18px] animate-spin text-primary-ink motion-reduce:animate-none"
          />
        ) : (
          <KyMark className="size-[18px] transition-colors duration-150 group-hover:text-primary-ink" />
        )}
        <span className="hidden sm:inline">{label}</span>
        {/* Only where a keyboard is likely: not on touch screens. */}
        <kbd className="hidden font-mono text-[11px] text-muted-foreground sm:[@media(pointer:fine)]:inline">
          {shortcut}
        </kbd>
      </button>
    </>
  );
}
