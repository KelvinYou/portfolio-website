import { expect, test, type Page } from "@playwright/test";

import { projects } from "../src/constants/data";
import { answer, collectErrors, mockChat, openAssistant } from "./support/chat";

const dialog = (page: Page) =>
  page.getByRole("dialog", { name: "Ask about Kelvin" });

async function askFromHome(page: Page, question: string) {
  await page.goto("/");
  const input = await openAssistant(page);
  await input.fill(question);
  await input.press("Enter");
  await expect(dialog(page)).toBeVisible();
}

test.describe("assistant", () => {
  test("suggested question opens the overlay and renders data-backed cards", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const stock = projects.find((p) => p.id === "multi-agent-stock-analysis")!;
    const mock = await mockChat(page, [
      answer({
        text: "He built a multi-agent research pipeline.",
        projects: [stock.id],
        followUps: ["How do the desks debate?", "What did the eval show?"],
      }),
    ]);

    await page.goto("/");
    await openAssistant(page);
    await dialog(page)
      .getByRole("button", { name: /built with LLM agents/ })
      .click();
    const d = dialog(page);
    await expect(d).toBeVisible();

    await expect(
      d.getByText("He built a multi-agent research pipeline.").first(),
    ).toBeVisible();
    // Screen readers hear the finished answer once, via the live region.
    await expect(d.locator('[aria-live="polite"]')).toHaveText(
      "He built a multi-agent research pipeline.",
    );
    const card = d.getByRole("article").filter({ hasText: stock.title });
    await expect(card).toBeVisible();
    // Every measured result on the card is the data.ts value, not model text.
    for (const o of stock.outcome!) {
      await expect(card.getByText(o.value, { exact: true })).toBeVisible();
      await expect(card.getByText(o.label)).toBeVisible();
    }
    await expect(card.getByRole("link", { name: /Source/ })).toHaveAttribute(
      "href",
      stock.links!.repo!,
    );
    await expect(d.getByRole("textbox")).toBeFocused();
    expect(mock.requests).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  test("a follow-up chip asks the next question with history", async ({
    page,
  }) => {
    const mock = await mockChat(page, [
      answer({
        text: "First.",
        projects: ["personal-os"],
        followUps: ["What guardrails does it have?"],
      }),
      answer({ text: "Second.", followUps: [] }),
    ]);
    await askFromHome(page, "What is Personal-OS?");
    await dialog(page)
      .getByRole("button", { name: /What guardrails does it have/ })
      .click();

    await expect(dialog(page).getByText("Second.").first()).toBeVisible();
    expect(mock.requests).toHaveLength(2);
    const history = mock.requests[1].messages;
    expect(history.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    // The earlier card travels back as a tool part; the server reduces it to
    // a validated "[shown: …]" marker.
    expect(JSON.stringify(history[1].parts)).toContain("tool-answer");
  });

  test("contact intent is an action that expands into the composer", async ({
    page,
  }) => {
    await mockChat(page, [
      answer({ text: "Email is fastest.", contact: "role" }),
    ]);
    await askFromHome(page, "How do I hire him?");
    const d = dialog(page);
    await d
      .getByRole("button", { name: /Draft an email to Kelvin · Hiring/ })
      .click();
    await expect(d.getByRole("radio", { name: "Hiring" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(
      d.getByRole("link", { name: /Open in mail client/ }),
    ).toHaveAttribute("href", /^mailto:/);
  });

  test("card links navigate in-site and close the overlay", async ({
    page,
  }) => {
    await mockChat(page, [
      answer({
        text: "Start here.",
        posts: ["cas-instead-of-idempotency-key"],
      }),
    ]);
    await askFromHome(page, "What should I read?");
    await dialog(page)
      .getByRole("link", { name: /The Status Column Is the Lock/ })
      .click();
    await expect(page).toHaveURL(/\/blog\/cas-instead-of-idempotency-key$/);
    await expect(dialog(page)).toHaveCount(0);
  });

  test("caps an answer at three cards and drops duplicate posts", async ({
    page,
  }) => {
    await mockChat(page, [
      answer({
        text: "Lots.",
        projects: [
          "multi-agent-stock-analysis",
          "personal-os",
          "personal-website",
        ],
        roles: ["dtcpay"],
        skillLayer: "ai",
      }),
    ]);
    await askFromHome(page, "Show me everything");
    await expect(dialog(page).getByRole("article")).toHaveCount(3);
    await expect(dialog(page).getByText("AI systems")).toHaveCount(0);
  });

  test("posts already linked from a card are not listed again", async ({
    page,
  }) => {
    await mockChat(page, [
      answer({
        text: "The agents.",
        projects: ["multi-agent-stock-analysis"],
        posts: ["why-my-analysts-argue-before-answering"],
      }),
    ]);
    await askFromHome(page, "How do the stock agents work?");
    await expect(dialog(page).getByRole("article")).toHaveCount(1);
    await expect(dialog(page).getByText("Reading list")).toHaveCount(0);
  });

  test("Esc closes, Cmd+K reopens with the conversation kept", async ({
    page,
  }) => {
    await mockChat(page, [answer({ text: "Kept answer." })]);
    await askFromHome(page, "Hello?");
    await expect(dialog(page).getByText("Kept answer.").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
    await page.keyboard.press("ControlOrMeta+k");
    await expect(dialog(page).getByText("Kept answer.").first()).toBeVisible();
  });

  test("quota exhausted falls back to email with the question filled in", async ({
    page,
  }) => {
    await mockChat(page, [{ status: 429 }]);
    await askFromHome(page, "Is he available?");
    const link = dialog(page).getByRole("link", { name: "Ask by email" });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute(
      "href",
      /^mailto:.+\?body=.*Is%20he%20available/,
    );
  });
});

test.describe("assistant (live model)", () => {
  test.skip(
    !process.env.LIVE_CHAT,
    "set LIVE_CHAT=1 to spend one real request",
  );
  test("answers a real question with a card", async ({ page }) => {
    await page.route("**/api/chat", (route) =>
      route.continue({
        headers: {
          ...route.request().headers(),
          "x-forwarded-for": `10.60.${Date.now() % 250}.1`,
        },
      }),
    );
    await askFromHome(page, "What is Personal-OS?");
    await expect(
      dialog(page).getByRole("article").filter({ hasText: "Personal-OS" }),
    ).toBeVisible({ timeout: 30_000 });
  });
});
