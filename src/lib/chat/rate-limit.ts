/**
 * Best-effort, in-memory limits for the public chat endpoint.
 *
 * Memory is per server instance, so this throttles a single noisy visitor; it
 * is not a global guarantee. The hard ceiling is the Gemini free tier itself:
 * an exhausted quota returns 429 and nothing is billed. See docs/ai-chat.md.
 */
const WINDOWS = [
  { ms: 10 * 60 * 1000, max: 10 },
  { ms: 24 * 60 * 60 * 1000, max: 40 },
] as const;

/** Per-instance ceiling across all visitors, reset daily. */
const INSTANCE_DAILY_MAX = 400;

const hits = new Map<string, number[]>();
let instanceDay = "";
let instanceCount = 0;

export function takeChatToken(key: string, now = Date.now()): boolean {
  const day = new Date(now).toISOString().slice(0, 10);
  if (day !== instanceDay) {
    instanceDay = day;
    instanceCount = 0;
    hits.clear();
  }
  if (instanceCount >= INSTANCE_DAILY_MAX) return false;

  const longest = WINDOWS[WINDOWS.length - 1].ms;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < longest);
  const blocked = WINDOWS.some(
    ({ ms, max }) => recent.filter((t) => now - t < ms).length >= max,
  );
  if (blocked) {
    hits.set(key, recent);
    return false;
  }

  recent.push(now);
  hits.set(key, recent);
  instanceCount += 1;
  return true;
}
