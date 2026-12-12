import type { AnswerData, ChatUIMessage } from "@/lib/chat/card-types";

// Kept apart from chat-message.tsx so the always-loaded dock can read a
// conversation without shipping markdown and cards.

/** Plain text parts only — what a user typed, or a non-tool fallback reply. */
export function messageText(message: ChatUIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

/** The resolved `answer` of an assistant message, once the server returned it. */
export function answerOf(message: ChatUIMessage): AnswerData | null {
  for (const part of message.parts) {
    if (part.type === "tool-answer" && part.state === "output-available") {
      return part.output;
    }
  }
  return null;
}
