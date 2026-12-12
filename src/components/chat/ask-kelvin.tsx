"use client";

import { useChat } from "@ai-sdk/react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { ChatCore, type CoreState } from "@/components/chat/chat-core";
import { useChatControls } from "@/components/chat/chat-provider";
import { DockHero } from "@/components/chat/dock-hero";
import { answerOf, messageText } from "@/components/chat/message-parts";
import { usePathname } from "@/i18n/navigation";
import { flyCore } from "@/components/chat/dock-flight";
import { MOTION_OK } from "@/lib/gsap";
import { cn } from "@/lib/utils";

// The overlay (dialog, markdown, cards) loads on first open, so pages only
// ship the dock.
const ChatOverlay = dynamic(() => import("@/components/chat/chat-overlay"), {
  ssr: false,
});

const CORE = "[data-dock-core]";

type DockMode = "hero" | "pill" | "none";

/**
 * "Ask about Kelvin" — one assistant entry point, the dock. On the homepage
 * it sits in the hero as a full field (the hero renders only an empty slot,
 * `HeroAsk`); once the hero scrolls away it becomes the
 * corner pill, and back again. Other pages only have the pill. ⌘K opens the
 * same overlay from anywhere. Server side: `src/app/api/chat/route.ts`; see
 * docs/ai-chat.md.
 */
export function AskKelvin() {
  const t = useTranslations("chat");
  const { chat, open, setOpen, ask, heroSlot } = useChatControls();
  // Throttled: the dock only needs a summary, not every streamed token.
  const { messages, status } = useChat({ chat, experimental_throttle: 250 });
  const isHome = usePathname() === "/";
  const [heroInView, setHeroInView] = useState(true);
  const inViewRef = useRef(true);
  const [value, setValue] = useState("");
  const fromRect = useRef<DOMRect | null>(null);
  // Mount the overlay on first open and keep it mounted, so closing keeps
  // the conversation and its scroll position.
  const [mounted, setMounted] = useState(false);
  // Derived during render (React's "adjust state on prop change" pattern),
  // not in an effect, so the first open mounts it in the same pass.
  if (open && !mounted) setMounted(true);

  const mode: DockMode = heroSlot
    ? heroInView
      ? "hero"
      : "pill"
    : isHome
      ? "none" // the hero slot has not registered yet: no pill flash
      : "pill";

  const busy = status === "submitted" || status === "streaming";
  const core: CoreState =
    status === "submitted"
      ? "thinking"
      : status === "streaming"
        ? "speaking"
        : "idle";
  const replies = messages.filter((m) => m.role === "assistant").length;
  const lastQuestion = messages.findLast((m) => m.role === "user");
  const last = messages[messages.length - 1];
  const lastAnswer =
    last?.role === "assistant" && !busy ? answerOf(last) : null;

  // Hero leaves or re-enters the viewport: record where the core is, then
  // let React move the dock; the layout effect below flies the core over.
  useEffect(() => {
    if (!heroSlot) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (inViewRef.current === entry.isIntersecting) return;
      inViewRef.current = entry.isIntersecting;
      fromRect.current =
        document.querySelector(CORE)?.getBoundingClientRect() ?? null;
      setHeroInView(entry.isIntersecting);
    });
    observer.observe(heroSlot);
    return () => observer.disconnect();
  }, [heroSlot]);

  useLayoutEffect(() => {
    const from = fromRect.current;
    fromRect.current = null;
    if (!from || !window.matchMedia(MOTION_OK).matches) return;
    return flyCore(from, mode === "pill");
  }, [mode]);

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

  function submit(text: string) {
    if (!text.trim()) return;
    ask(text);
    setValue("");
  }

  return (
    <>
      {mounted && <ChatOverlay />}
      {mode === "hero" &&
        heroSlot &&
        createPortal(
          <DockHero
            value={value}
            onChange={setValue}
            onAsk={submit}
            onResume={() => setOpen(true)}
            core={core}
            replies={replies}
            lastQuestion={lastQuestion ? messageText(lastQuestion) : ""}
            followUps={lastAnswer?.followUps ?? []}
          />,
          heroSlot,
        )}
      {mode === "pill" && (
        <button
          type="button"
          data-ask-pill=""
          data-dock-shell=""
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
          <span data-dock-core="" className="inline-flex">
            <ChatCore state={core} size={30} />
          </span>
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
      )}
    </>
  );
}
