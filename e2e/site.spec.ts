import { expect, test } from "@playwright/test";

import { projects } from "../src/constants/data";

test.describe("navigation and preferences", () => {
  test("theme toggle flips light/dark and survives a reload", async ({
    page,
  }) => {
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);
    const toggle = page
      .getByRole("button", { name: "Toggle light and dark theme" })
      .filter({ visible: true });
    await toggle.click();
    await expect(html).toHaveClass(/light/);
    await page.reload();
    await expect(html).toHaveClass(/light/);
    await toggle.click();
    await expect(html).toHaveClass(/dark/);
  });

  test("language menu names each language in its own script", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Language: English" }).click();
    for (const name of ["English", "中文", "Bahasa Melayu"]) {
      await expect(
        page.getByRole("menuitem", { name: new RegExp(name) }),
      ).toBeVisible();
    }
    await page.getByRole("menuitem", { name: /中文/ }).click();
    await expect(page).toHaveURL(/\/zh$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh");
    await expect(
      page.getByRole("button", { name: "语言: 中文" }),
    ).toBeVisible();
  });

  test("projects page lists every project from data.ts", async ({ page }) => {
    await page.goto("/projects");
    for (const p of projects) {
      await expect(
        page.getByRole("heading", { name: p.title }).first(),
      ).toBeVisible();
    }
  });
});

test.describe("blog", () => {
  test("index leads with Start here and hides it while searching", async ({
    page,
  }) => {
    await page.goto("/blog");
    const start = page.getByRole("region", { name: "Start here" });
    await expect(start.getByRole("link")).toHaveCount(3);
    await page.getByRole("searchbox").fill("kotlin");
    await expect(start).toHaveCount(0);
  });

  test("post shows key points and a sticky contents rail that tracks reading", async ({
    page,
  }) => {
    await page.goto("/blog/why-my-analysts-argue-before-answering");
    const keyPoints = page.getByRole("region", { name: "Key points" });
    await expect(keyPoints.getByRole("listitem")).toHaveCount(3);

    const rail = page
      .locator("aside")
      .getByRole("navigation", { name: "Contents" });
    await expect(rail).toBeVisible();
    await page
      .getByRole("heading", { name: "The debate stage" })
      .scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect(rail.locator('[aria-current="location"]')).toHaveText(
      /The debate stage/,
    );
    await expect(rail).toBeInViewport();
  });

  test("images and diagrams share the figure frame", async ({ page }) => {
    await page.goto("/blog/admin-locked-api-open");
    await expect(page.locator("article figure img").first()).toBeVisible();
    await page.goto("/blog/why-my-analysts-argue-before-answering");
    const diagram = page.locator("article figure svg").first();
    await diagram.scrollIntoViewIfNeeded();
    await expect(diagram).toBeVisible();
  });
});
