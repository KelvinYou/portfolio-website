"use client";

import { Chat } from "@ai-sdk/react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import type { ChatUIMessage } from "@/lib/chat/card-types";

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
    () => ({ chat, corpus, open, setOpen, ask }),
    [chat, corpus, open, ask],
  );

  return (
    <ChatControlsContext.Provider value={value}>
      {children}
    </ChatControlsContext.Provider>
  );
}

export function useChatControls(): ChatControls {
  const value = useContext(ChatControlsContext);
  if (!value) throw new Error("useChatControls needs <ChatProvider>");
  return value;
}
