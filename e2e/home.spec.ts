import { expect, test } from "@playwright/test";

import { personalInfo, quietlyWrongCases } from "../src/constants/data";
import { collectErrors } from "./support/chat";

test.describe("homepage", () => {
  test("first screen offers each action once", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/");

    const hero = page.locator("#home");
    await expect(
      hero.getByRole("heading", { level: 1, name: personalInfo.name }),
    ).toBeVisible();
    await expect(
      page.getByRole("textbox", {
        name: "Ask the AI assistant about Kelvin's work",
      }),
    ).toBeVisible();
    await expect(
      hero.getByRole("button", { name: /shipped in payments/ }),
    ).toBeVisible();
    await expect(
      hero.getByRole("link", { name: /See the agent system/ }),
    ).toBeVisible();
    await expect(hero.getByRole("link", { name: /Resume.*PDF/ })).toBeVisible();

    // Cut from the hero: terminal card, social row, "Ask the AI" link.
    await expect(page.getByText("--what-i-ship")).toHaveCount(0);
    await expect(hero.getByRole("link", { name: "GitHub" })).toHaveCount(0);

    // Duplicates of the hero's actions wait until it scrolls away.
    const headerResume = page.locator('header a[href="/resume"]').first();
    const launcher = page.locator("button[aria-haspopup=dialog]");
    await expect(headerResume).toHaveCSS("opacity", "0");
    await expect(launcher).toHaveCSS("opacity", "0");
    expect(await launcher.evaluate((el) => (el as HTMLElement).inert)).toBe(
      true,
    );

    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(headerResume).toHaveCSS("opacity", "1");
    await expect(launcher).toHaveCSS("opacity", "1");
    expect(await launcher.evaluate((el) => (el as HTMLElement).inert)).toBe(
      false,
    );

    expect(errors).toEqual([]);
  });

  test("hero positioning is the same text the resume reads", async ({
    page,
  }) => {
    // data.ts personalInfo is the single source; /resume renders the same
    // fields, so the site and the PDF cannot tell different stories.
    await page.goto("/");
    const hero = page.locator("#home");
    await expect(
      hero.getByText(personalInfo.title, { exact: true }),
    ).toBeVisible();
    await expect(
      hero.getByText(personalInfo.lead, { exact: true }),
    ).toBeVisible();
  });

  test("sections render in reading order", async ({ page }) => {
    await page.goto("/");
    const ids = await page
      .locator("section[id]")
      .evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual([
      "home",
      "about",
      "projects",
      "experience",
      "skills",
      "education",
      "contact",
    ]);
  });

  test("How I Work lists each case and links to a live post", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const about = page.locator("section#about");
    for (const c of quietlyWrongCases) {
      const link = about.locator(`a[href="/blog/${c.slug}"]`);
      await expect(link).toBeVisible();
      const res = await request.get(`/blog/${c.slug}`);
      expect(res.status(), c.slug).toBe(200);
    }
    await expect(about.locator('a[href="/blog"]')).toBeVisible();
  });

  test("resume route serves the PDF", async ({ request }) => {
    const res = await request.get("/resume");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
  });

  test("other pages always show the header resume and launcher", async ({
    page,
  }) => {
    await page.goto("/blog");
    await expect(page.locator('header a[href="/resume"]').first()).toHaveCSS(
      "opacity",
      "1",
    );
    await expect(page.locator("button[aria-haspopup=dialog]")).toHaveCSS(
      "opacity",
      "1",
    );
  });
});
