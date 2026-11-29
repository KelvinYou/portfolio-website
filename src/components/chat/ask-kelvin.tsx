"use client";

import { Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { useChatControls } from "@/components/chat/chat-provider";
import { useHeroActionsInView } from "@/lib/use-hero-actions-in-view";
import { cn } from "@/lib/utils";

// The overlay (dialog, markdown, cards) loads on first open, so pages only
// ship the launcher and the hero only ships its input.
const ChatOverlay = dynamic(() => import("@/components/chat/chat-overlay"), {
  ssr: false,
});

/**
 * "Ask about Kelvin" — the floating launcher and ⌘K shortcut. Both open the
 * same full-screen overlay as the hero input. Server side lives in
 * `src/app/api/chat/route.ts`; see docs/ai-chat.md.
 */
export function AskKelvin() {
  const t = useTranslations("chat");
  const { open, setOpen } = useChatControls();
  // The hero has its own assistant input; the launcher waits until it has
  // scrolled away. ⌘K works either way.
  const heroActions = useHeroActionsInView();
  // Mount the overlay on first open and keep it mounted, so closing keeps
  // the conversation and its scroll position.
  const [mounted, setMounted] = useState(false);

  // Derived during render (React's "adjust state on prop change" pattern),
  // not in an effect, so the first open mounts it in the same pass.
  if (open && !mounted) setMounted(true);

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
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={t("open")}
        inert={heroActions}
        className={cn(
          // Solid inverse pill: glass on a void-black page disappeared.
          "fixed right-4 bottom-4 z-40 flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-border bg-popover text-sm font-medium text-foreground shadow-lg transition-colors duration-150 hover:border-foreground/30 sm:right-6 sm:bottom-6 sm:pr-2 sm:pl-4",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          "transition-[opacity,transform] duration-300 motion-reduce:transition-none",
          heroActions && "pointer-events-none translate-y-3 opacity-0",
          open && "hidden",
        )}
      >
        <Sparkles className="size-4" />
        <span className="hidden sm:inline">{t("launcher")}</span>
        <kbd className="hidden rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
          ⌘K
        </kbd>
      </button>
    </>
  );
}
