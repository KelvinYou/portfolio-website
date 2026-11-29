import { beforeEach, describe, expect, it, vi } from "vitest";

// The limiter keeps module-level state, so each test gets a fresh module.
async function load() {
  vi.resetModules();
  return (await import("@/lib/chat/rate-limit")).takeChatToken;
}

const T0 = Date.UTC(2026, 10, 29, 3, 0, 0);
const MIN = 60_000;

describe("takeChatToken", () => {
  let take: Awaited<ReturnType<typeof load>>;
  beforeEach(async () => {
    take = await load();
  });

  it("allows 10 requests per IP per 10 minutes", () => {
    for (let i = 0; i < 10; i++) expect(take("1.1.1.1", T0 + i)).toBe(true);
    expect(take("1.1.1.1", T0 + 11)).toBe(false);
    expect(take("2.2.2.2", T0 + 12)).toBe(true);
    expect(take("1.1.1.1", T0 + 10 * MIN + 1)).toBe(true);
  });

  it("caps an IP at 40 per day across windows", () => {
    let allowed = 0;
    for (let i = 0; i < 60; i++) {
      if (take("3.3.3.3", T0 + i * 3 * MIN)) allowed++;
    }
    expect(allowed).toBe(40);
  });

  it("caps the whole instance at 400 per day, then resets at UTC midnight", () => {
    for (let i = 0; i < 400; i++) expect(take(`ip-${i}`, T0 + i)).toBe(true);
    expect(take("fresh-ip", T0 + 500)).toBe(false);
    expect(take("fresh-ip", Date.UTC(2026, 10, 30, 0, 0, 1))).toBe(true);
  });
});
