import { expect, test } from "@playwright/test";

import { answer, mockChat } from "./support/chat";

test.describe("mobile", () => {
  test("hero input is above the fold and opens a full-screen chat", async ({
    page,
  }) => {
    await mockChat(page, [
      answer({ text: "Tencent dashboards.", roles: ["beyondsoft"] }),
    ]);
    await page.goto("/");
    const input = page.getByRole("textbox", {
      name: "Ask the AI assistant about Kelvin's work",
    });
    await expect(input).toBeInViewport();
    await input.fill("What did he do at Beyondsoft?");
    await input.press("Enter");

    const d = page.getByRole("dialog", { name: "Ask about Kelvin" });
    await expect(d.getByRole("article")).toBeVisible();
    const vp = page.viewportSize()!;
    // Poll past the open animation (a 0.98 → 1 zoom).
    await expect
      .poll(async () => (await d.boundingBox())?.width)
      .toBeGreaterThanOrEqual(vp.width - 0.5);
    expect((await d.boundingBox())!.height).toBeGreaterThanOrEqual(
      vp.height - 1,
    );
  });

  test("menu sheet switches language; theme toggle lives in the bar", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page
        .getByRole("button", { name: "Toggle light and dark theme" })
        .filter({ visible: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: "Bahasa Melayu" }).click();
    await expect(page).toHaveURL(/\/ms$/);
  });

  test("post keeps the collapsible contents; the rail is hidden", async ({
    page,
  }) => {
    await page.goto("/blog/why-my-analysts-argue-before-answering");
    await expect(page.locator("aside nav")).toBeHidden();
    await page.locator("summary", { hasText: "Contents" }).click();
    const link = page.getByRole("link", { name: "The debate stage" }).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(
      page.getByRole("heading", { name: "The debate stage" }),
    ).toBeInViewport();
  });
});
