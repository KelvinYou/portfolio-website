import { expect, test } from "@playwright/test";

import { answer, mockChat, openAssistant } from "./support/chat";

test.describe("mobile", () => {
  test("the launcher opens a full-screen chat", async ({ page }) => {
    await mockChat(page, [
      answer({ text: "Tencent dashboards.", roles: ["beyondsoft"] }),
    ]);
    await page.goto("/");
    const input = await openAssistant(page);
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

  test("the launcher stays off the first screen until scrolled", async ({
    page,
  }) => {
    await page.goto("/");
    const launcher = page.locator("[data-ask-pill]");
    await expect(launcher).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(launcher).toBeVisible();
  });

  test("the launcher is a 48px circle", async ({ page }) => {
    await page.goto("/");
    const box = (await page.locator("[data-ask-pill]").boundingBox())!;
    expect(box.width).toBe(48);
    expect(box.height).toBe(48);
  });

  test("menu sheet switches language; theme toggle lives in the bar", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page
        .getByRole("button", { name: "Dark theme" })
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
