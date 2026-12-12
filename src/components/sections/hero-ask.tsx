"use client";

import { useChatControls } from "@/components/chat/chat-provider";

/**
 * The hero's place for the assistant. It renders only a slot: the one
 * assistant dock (`AskKelvin`, mounted by the layout) docks here as a full
 * field while the hero is on screen and morphs into the corner pill when it
 * scrolls away. The minimum height holds the field and its chip row, so the
 * hero does not shift when the dock arrives after hydration.
 */
export function HeroAsk() {
  const { setHeroSlot } = useChatControls();
  return <div ref={setHeroSlot} data-ask-slot="" className="min-h-[6.5rem]" />;
}
