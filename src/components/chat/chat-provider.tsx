"use client";

import { Chat, useChat } from "@ai-sdk/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { markEntered } from "@/components/chat/chat-motion";
import type { ChatUIMessage } from "@/lib/chat/card-types";

/** sessionStorage key: the conversation survives reloads, not the tab. */
const STORAGE_KEY = "ask-kelvin:v1";

/** What the assistant is grounded in — shown so visitors know its scope. */
// A type alias, not an interface: next-intl's `t(key, values)` needs the
// implicit index signature only aliases get.
export type ChatCorpus = {
  roles: number;
  projects: number;
  posts: number;
};

interface ChatControls {
  /** The one conversation on the page; the overlay subscribes via `useChat`. */
  chat: Chat<ChatUIMessage>;
  corpus: ChatCorpus;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Open the overlay and send `text`. Ignored while an answer is in flight. */
  ask: (text: string) => void;
  /** The homepage hero's dock slot, while mounted; the dock docks there. */
  heroSlot: HTMLElement | null;
  setHeroSlot: (el: HTMLElement | null) => void;
}

const ChatControlsContext = createContext<ChatControls | null>(null);

/**
 * Owns the single chat instance so the hero input, the launcher and the
 * overlay share one conversation. Kept free of message state on purpose: only
 * the overlay re-renders per streamed token; the hero reads `ask` alone.
 */
export function ChatProvider({
  corpus,
  children,
}: {
  corpus: ChatCorpus;
  children: React.ReactNode;
}) {
  const [chat] = useState(() => new Chat<ChatUIMessage>({}));
  const [open, setOpen] = useState(false);
  const [heroSlot, setHeroSlot] = useState<HTMLElement | null>(null);

  const ask = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setOpen(true);
      if (chat.status === "submitted" || chat.status === "streaming") return;
      if (chat.error) chat.clearError();
      void chat.sendMessage({ text: trimmed });
    },
    [chat],
  );

  const value = useMemo(
    () => ({ chat, corpus, open, setOpen, ask, heroSlot, setHeroSlot }),
    [chat, corpus, open, ask, heroSlot],
  );

  return (
    <ChatControlsContext.Provider value={value}>
      <PersistChat chat={chat} />
      {children}
    </ChatControlsContext.Provider>
  );
}

/**
 * Restores the tab's conversation after hydration (so server and first
 * client render agree), then writes each settled state back. Renders nothing.
 */
function PersistChat({ chat }: { chat: Chat<ChatUIMessage> }) {
  const { messages, status, setMessages } = useChat({
    chat,
    experimental_throttle: 500,
  });
  const restored = useRef(false);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    if (chat.messages.length > 0) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
      if (!Array.isArray(saved) || saved.length === 0) return;
      // A restored conversation already happened: it does not replay.
      markEntered(saved.map((m: ChatUIMessage) => m.id));
      setMessages(saved);
    } catch {
      // Storage blocked or corrupt: start fresh.
    }
  }, [chat, setMessages]);

  // Skips the first commit: it still holds the pre-restore empty list.
  const armed = useRef(false);
  useEffect(() => {
    if (!armed.current) {
      armed.current = true;
      return;
    }
    if (status === "submitted" || status === "streaming") return;
    try {
      if (messages.length === 0) sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Quota or privacy mode: the in-memory chat still works.
    }
  }, [messages, status]);
  return null;
}

export function useChatControls(): ChatControls {
  const value = useContext(ChatControlsContext);
  if (!value) throw new Error("useChatControls needs <ChatProvider>");
  return value;
}
