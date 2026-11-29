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
import { assistantText, textOf } from "@/lib/chat/history";
import { chatTools, safeAnswerInput } from "@/lib/chat/tools";

// Gemini API free tier (no card): an exhausted quota returns 429, never a
// bill. Pinned to a concrete Flash-Lite version rather than the
// `gemini-flash-lite-latest` alias: Google hot-swaps the alias to new releases
// (with different defaults and costs), which would silently change both the
// behaviour and the eval baseline. Bump it deliberately and re-run
// scripts/chat-eval.ts. See docs/ai-chat.md before changing it.
const MODEL = google("gemini-3.5-flash-lite");

/** Older turns are dropped; the facts are re-sent every time anyway. */
const MAX_HISTORY = 8;
const MAX_USER_CHARS = 500;
const MAX_TOTAL_CHARS = 6000;

export const maxDuration = 30;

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

  const started = Date.now();
  let modelId = "unknown";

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
    // One structured line per answer, so real questions can feed the eval.
    // No question text: only its length, the cards picked and the cost.
    onFinish: ({ response, totalUsage, toolCalls }) => {
      const input = safeAnswerInput(toolCalls?.[0]?.input);
      console.log(
        JSON.stringify({
          event: "chat_answer",
          model: response.modelId,
          ms: Date.now() - started,
          inputTokens: totalUsage.inputTokens,
          outputTokens: totalUsage.outputTokens,
          turns: cleaned.length,
          questionChars: lastText.length,
          cards: input
            ? {
                projects: input.projects,
                roles: input.roles,
                posts: input.posts,
                skillLayer: input.skillLayer,
                contact: input.contact,
              }
            : null,
          followUps: input?.followUps.length ?? 0,
        }),
      );
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      // Model, tokens and latency ride on the message, so the eval script
      // records what actually answered without calling the model itself.
      messageMetadata: ({ part }) => {
        if (part.type === "finish-step") modelId = part.response.modelId;
        if (part.type !== "finish") return undefined;
        return {
          model: modelId,
          latencyMs: Date.now() - started,
          inputTokens: part.totalUsage.inputTokens,
          outputTokens: part.totalUsage.outputTokens,
        };
      },
      // Free quota exhausted (429), missing key, provider outage — the visitor sees
      // one generic line and the widget offers WhatsApp instead.
      onError: () => "unavailable",
    }),
  });
}
