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
      hero.getByRole("link", { name: /Read the design/ }),
    ).toBeVisible();
    await expect(hero.getByRole("link", { name: /Resume.*PDF/ })).toBeVisible();

    // Cut from the hero: terminal card, social row, "Ask the AI" link.
    await expect(page.getByText("--what-i-ship")).toHaveCount(0);
    await expect(hero.getByRole("link", { name: "GitHub" })).toHaveCount(0);

    // Duplicates of the hero's actions wait until it scrolls away. The
    // assistant is one dock: the hero field, which becomes the corner pill.
    const headerResume = page.locator('header a[href="/resume"]').first();
    const pill = page.locator("[data-ask-pill]");
    await expect(headerResume).toHaveCSS("opacity", "0");
    await expect(pill).toHaveCount(0);

    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(headerResume).toHaveCSS("opacity", "1");
    await expect(pill).toBeVisible();
    await expect(hero.locator("[data-ask-slot] input")).toHaveCount(0);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(pill).toHaveCount(0);
    await expect(
      hero.getByRole("textbox", {
        name: "Ask the AI assistant about Kelvin's work",
      }),
    ).toBeVisible();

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
      "architecture",
      "projects",
      "experience",
      "about",
      "skills",
      "education",
      "contact",
    ]);
  });

  test("hero diagram opens the release gate design", async ({ page }) => {
    await page.goto("/");
    await page
      .locator("#home")
      .getByRole("link", { name: /How an answer gets released/ })
      .click();
    await expect(page).toHaveURL(/\/architecture\/llm-release-gate$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "How to make LLM output reliable",
      }),
    ).toBeVisible();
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
    await expect(page.locator("[data-ask-pill]")).toBeVisible();
  });
});
