import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

import { getChatInstructions } from "@/lib/chat/context";
import { takeChatToken } from "@/lib/chat/rate-limit";

// Gemini API free tier (no card): an exhausted quota returns 429, never a
// bill. Flash-Lite carries the largest free daily allowance; the alias tracks
// the newest one. See docs/ai-chat.md before changing it.
const MODEL = google("gemini-flash-lite-latest");

/** Older turns are dropped; the facts are re-sent every time anyway. */
const MAX_HISTORY = 8;
const MAX_USER_CHARS = 500;
const MAX_TOTAL_CHARS = 6000;

export const maxDuration = 30;

function textOf(message: UIMessage): string {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

function reject(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  if (!takeChatToken(ip)) return reject(429, "rate_limited");

  let messages: UIMessage[];
  try {
    ({ messages } = (await req.json()) as { messages: UIMessage[] });
  } catch {
    return reject(400, "bad_request");
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return reject(400, "bad_request");
  }

  const history = messages.slice(-MAX_HISTORY);
  const last = history[history.length - 1];
  if (last?.role !== "user" || !Array.isArray(last.parts)) {
    return reject(400, "bad_request");
  }
  // Only text goes to the model: no files, no tool parts from the client.
  const cleaned: UIMessage[] = history
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({
      id: m.id,
      role: m.role,
      parts: [{ type: "text", text: textOf(m) }],
    }));
  const lastText = textOf(cleaned[cleaned.length - 1]);
  const total = cleaned.reduce((n, m) => n + textOf(m).length, 0);
  if (!lastText.trim() || lastText.length > MAX_USER_CHARS) {
    return reject(400, "too_long");
  }
  if (total > MAX_TOTAL_CHARS) return reject(400, "too_long");

  const result = streamText({
    model: MODEL,
    instructions: getChatInstructions(),
    messages: await convertToModelMessages(cleaned),
    maxOutputTokens: 500,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      // Free quota exhausted (429), missing key, provider outage — the visitor sees
      // one generic line and the widget offers WhatsApp instead.
      onError: () => "unavailable",
    }),
  });
}
