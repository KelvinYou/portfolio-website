import { expect, test } from "@playwright/test";

import { personalInfo } from "../src/constants/data";
import { collectErrors } from "./support/chat";

test.describe("homepage", () => {
  test("first screen offers each action once", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/");

    const intro = page.locator("#home");
    await expect(
      intro.getByRole("heading", { level: 1, name: personalInfo.name }),
    ).toBeVisible();
    await expect(
      intro.getByRole("link", { name: /Resume.*PDF/ }),
    ).toBeVisible();
    await expect(intro.getByRole("link", { name: "GitHub" })).toBeVisible();
    await expect(intro.getByRole("link", { name: "LinkedIn" })).toBeVisible();
    await expect(page.locator("[data-ask-pill]")).toBeVisible();
    // The header's copy of Resume waits while the intro's is on screen.
    await expect(page.locator('header a[href="/resume"]').first()).toHaveCSS(
      "opacity",
      "0",
    );

    expect(errors).toEqual([]);
  });

  for (const [platform, shortcut] of [
    ["MacIntel", "⌘K"],
    ["Win32", "Ctrl K"],
  ]) {
    test(`launcher shows ${shortcut} on ${platform}`, async ({ page }) => {
      await page.addInitScript((value) => {
        Object.defineProperty(navigator, "platform", { get: () => value });
      }, platform);
      await page.goto("/");
      await expect(page.locator("[data-ask-pill] kbd")).toHaveText(shortcut);
    });
  }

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

  for (const height of [500, 900]) {
    test(`sidebar pins without its own scrollbar at ${height}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height });
      await page.goto("/");
      const sidebar = page.locator("#home");
      await expect(sidebar).toHaveAttribute("style", /top/);
      expect(
        await sidebar.evaluate((el) => getComputedStyle(el).overflowY),
      ).toBe("visible");
      await page.locator("#projects").evaluate((el) => el.scrollIntoView());
      // Pinned with its last action on screen, however short the window is.
      await expect(
        sidebar.getByRole("link", { name: "LinkedIn" }),
      ).toBeInViewport({ ratio: 1 });
    });
  }

  test("blocks render in reading order", async ({ page }) => {
    await page.goto("/");
    const ids = await page
      .locator('[role="region"][id]')
      .evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(["experience", "projects", "notes"]);
  });

  test("Notes shows one of each kind and links to live pages", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    const links = page.locator("#notes li a");
    await expect(links).toHaveCount(3);
    for (const href of await links.evaluateAll((els) =>
      els.map((e) => e.getAttribute("href")!),
    )) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
    await expect(page.locator('#notes a[href="/blog"]')).toBeVisible();
  });

  test("the last block is current at the end of a tall page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/");
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await expect(page.locator('#home a[href="#notes"]')).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("internships are one line that opens", async ({ page }) => {
    await page.goto("/");
    const row = page.locator("#experience details", { hasText: "Finexus" });
    const more = row.getByText("Extended legacy Java applications");
    await expect(more).toBeHidden();
    await row.locator("summary").click();
    await expect(more).toBeVisible();
  });

  test("every featured project shows its figure", async ({ page }) => {
    await page.goto("/");
    const rows = page.locator("#projects article");
    await expect(rows).toHaveCount(3);
    for (const row of await rows.all()) {
      await expect(row.locator("img, figure")).toHaveCount(1);
    }
    await expect(page.locator("#experience figure li")).toHaveCount(5);
  });

  test("roles never link blog posts", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('#experience a[href*="/blog/"]')).toHaveCount(0);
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
