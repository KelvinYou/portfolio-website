/**
 * Best-effort, in-memory throttle for the public MCP endpoint.
 *
 * Memory is per server instance, so this slows a single noisy client; it is not
 * a global guarantee. The endpoint only reads bundled data and calls no model,
 * so the worst case is wasted function time, never a bill from a provider.
 * Kept apart from `lib/chat/rate-limit.ts`: an agent legitimately makes several
 * tool calls per question, so the budget is per minute, not per ten minutes.
 */
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 60;
const INSTANCE_DAILY_MAX = 5000;

const hits = new Map<string, number[]>();
let instanceDay = "";
let instanceCount = 0;

export function takeMcpToken(key: string, now = Date.now()): boolean {
  const day = new Date(now).toISOString().slice(0, 10);
  if (day !== instanceDay) {
    instanceDay = day;
    instanceCount = 0;
    hits.clear();
  }
  if (instanceCount >= INSTANCE_DAILY_MAX) return false;

  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  instanceCount += 1;
  return true;
}
