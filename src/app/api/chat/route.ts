import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";

import { getChatInstructions } from "@/lib/chat/context";
import { takeChatToken } from "@/lib/chat/rate-limit";
import { chatTools, safeAnswerInput } from "@/lib/chat/tools";

// Gemini API free tier (no card): an exhausted quota returns 429, never a
// bill. Flash-Lite carries the largest free daily allowance; the alias tracks
// the newest one. See docs/ai-chat.md before changing it.
const MODEL = google("gemini-flash-lite-latest");

/** Older turns are dropped; the facts are re-sent every time anyway. */
const MAX_HISTORY = 8;
const MAX_USER_CHARS = 500;
const MAX_TOTAL_CHARS = 6000;

export const maxDuration = 30;

type Part = UIMessage["parts"][number];

function textOf(parts: Part[]): string {
  return parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}

/**
 * An earlier assistant turn, flattened for the model: its `answer` text plus a
 * "[shown: …]" marker for the cards it displayed. The input is re-validated
 * against the tool's own schema (enum ids, length caps), so a forged tool part
 * from the client either parses into known ids or contributes nothing.
 */
function assistantText(parts: Part[]): string {
  const lines: string[] = [];
  const plain = textOf(parts);
  if (plain) lines.push(plain);
  for (const part of parts) {
    if (part.type !== "tool-answer") continue;
    const input = safeAnswerInput((part as { input?: unknown }).input);
    if (!input) continue;
    lines.push(input.text);
    const shown = [
      ...input.projects.map((id) => `project ${id}`),
      ...input.roles.map((id) => `role ${id}`),
      ...input.posts.map((slug) => `post ${slug}`),
      ...(input.skillLayer !== "none" ? [`skills ${input.skillLayer}`] : []),
      ...(input.contact !== "none" ? [`contact ${input.contact}`] : []),
    ];
    if (shown.length) lines.push(`[shown: ${shown.join(", ")}]`);
  }
  return lines.join("\n");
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
  // Only text goes to the model: no files, and no tool parts from the client.
  // Assistant cards survive as validated "[shown: …]" markers.
  const cleaned: UIMessage[] = history
    .filter((m) => m.role === "user" || m.role === "assistant")
    .filter((m) => Array.isArray(m.parts))
    .map((m) => ({
      id: m.id,
      role: m.role,
      parts: [
        {
          type: "text",
          text: m.role === "user" ? textOf(m.parts) : assistantText(m.parts),
        },
      ],
    }));
  const lastText = textOf(cleaned[cleaned.length - 1].parts);
  const total = cleaned.reduce((n, m) => n + textOf(m.parts).length, 0);
  if (!lastText.trim() || lastText.length > MAX_USER_CHARS) {
    return reject(400, "too_long");
  }
  if (total > MAX_TOTAL_CHARS) return reject(400, "too_long");

  const result = streamText({
    model: MODEL,
    instructions: getChatInstructions(),
    messages: await convertToModelMessages(cleaned),
    tools: chatTools,
    // Every answer is one forced `answer` call (see lib/chat/tools.ts for why),
    // in one model call. Since AI SDK 6 the default is 20 steps; a second step
    // would only re-read card data the model already has and halve the quota.
    toolChoice: { type: "tool", toolName: "answer" },
    stopWhen: isStepCount(1),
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
