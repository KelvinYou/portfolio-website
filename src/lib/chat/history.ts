import type { UIMessage } from "ai";

import { safeAnswerInput } from "@/lib/chat/tools";

/**
 * How client-sent history reaches the model. Kept out of the route so it can
 * be unit-tested (a route module may only export HTTP handlers).
 */

export type Part = UIMessage["parts"][number];

export function textOf(parts: Part[]): string {
  return parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}

/**
 * An earlier assistant turn, flattened for the model: its `answer` text plus a
 * "[shown: …]" marker for the cards it displayed. The input is re-validated
 * against the tool's own schema (enum ids, length caps), so a forged tool part
 * from the client either parses into known ids or contributes nothing.
 */
export function assistantText(parts: Part[]): string {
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
