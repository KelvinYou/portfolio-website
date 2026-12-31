import type { Page, Route } from "@playwright/test";

import type { AnswerInput } from "../../src/lib/chat/card-types";
import { resolveAnswer } from "../../src/lib/chat/tools";

/**
 * Mocks POST /api/chat with a UI message stream whose `answer` output comes
 * from the server's real `resolveAnswer`. The browser therefore renders
 * exactly what production would for that tool input — only the model's
 * choice is scripted — and no free-tier quota is spent.
 */

export function answer(partial: Partial<AnswerInput>): AnswerInput {
  return {
    text: "",
    followUps: [],
    projects: [],
    roles: [],
    posts: [],
    skillLayer: "none",
    contact: "none",
    ...partial,
  };
}

function sse(input: AnswerInput): string {
  const toolCallId = `call_e2e_${Math.random().toString(36).slice(2)}`;
  const chunks = [
    { type: "start" },
    { type: "start-step" },
    { type: "tool-input-start", toolCallId, toolName: "answer" },
    { type: "tool-input-available", toolCallId, toolName: "answer", input },
    {
      type: "tool-output-available",
      toolCallId,
      output: resolveAnswer(input),
    },
    { type: "finish-step" },
    { type: "finish" },
  ];
  return (
    chunks.map((c) => `data: ${JSON.stringify(c)}\n\n`).join("") +
    "data: [DONE]\n\n"
  );
}

export interface ChatMock {
  /** Request bodies the page sent, in order. */
  requests: { messages: { role: string; parts: unknown[] }[] }[];
}

/** Answers each request with the next scripted input (the last repeats). */
export async function mockChat(
  page: Page,
  script: (AnswerInput | { status: number })[],
): Promise<ChatMock> {
  const mock: ChatMock = { requests: [] };
  await page.route("**/api/chat", async (route: Route) => {
    mock.requests.push(route.request().postDataJSON());
    const step = script[Math.min(mock.requests.length - 1, script.length - 1)];
    if ("status" in step) {
      await route.fulfill({
        status: step.status,
        json: { error: "rate_limited" },
      });
      return;
    }
    await route.fulfill({
      status: 200,
      headers: {
        "content-type": "text/event-stream",
        "x-vercel-ai-ui-message-stream": "v1",
      },
      body: sse(step),
    });
  });
  return mock;
}

/** Collects uncaught page errors; known third-party noise is filtered. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

/** Opens the assistant from the corner launcher and returns its input. */
export async function openAssistant(page: Page) {
  // Phones reveal the launcher only after the first screen.
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.locator("[data-ask-pill]").click();
  return page.getByRole("textbox", {
    name: "Ask about his work, projects or posts…",
  });
}
