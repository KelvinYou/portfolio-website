import { expect, test } from "@playwright/test";

import { architectureDesigns } from "../src/constants/architecture";

test.describe("architecture pages", () => {
  for (const { slug, title } of architectureDesigns) {
    test(`${slug}: renders, links resolve, listed in the sitemap`, async ({
      page,
      request,
    }) => {
      const failed: string[] = [];
      page.on("response", (res) => {
        // Vercel serves its analytics scripts only on its own hosts.
        if (res.status() >= 400 && !res.url().includes("/_vercel/"))
          failed.push(res.url());
      });
      page.on("pageerror", (error) => failed.push(error.message));
      await page.goto(`/architecture/${slug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: title }),
      ).toBeVisible();
      await page.waitForLoadState("load");
      expect(failed).toEqual([]);

      const hrefs = await page
        .locator('a[href^="/"]')
        .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
      for (const href of new Set(hrefs)) {
        expect((await request.get(href)).status(), href).toBe(200);
      }
      const sitemap = await (await request.get("/sitemap.xml")).text();
      expect(sitemap).toContain(`/architecture/${slug}</loc>`);
    });

    test(`${slug}: /zh shows the Chinese text`, async ({ page }) => {
      await page.goto(`/zh/architecture/${slug}`);
      await expect(page.locator("html")).toHaveAttribute("lang", "zh");
      await expect(page.locator('article [lang="zh"]')).toBeVisible();
    });

    test(`${slug}: does not scroll sideways`, async ({ page }) => {
      await page.goto(`/architecture/${slug}`);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("the release gate needs two sources, whatever the confidence", async ({
    page,
  }) => {
    await page.goto("/architecture/llm-release-gate");
    const failed = page.getByText("The user sees: neutral");
    await expect(failed).toBeVisible();
    await page.getByLabel("The AI’s own confidence").fill("1");
    await expect(failed).toBeVisible();
    await page.getByRole("button", { name: "Two sources agree" }).click();
    await expect(page.getByText("Can be released: buy")).toBeVisible();
  });

  test("an unknown design is a 404", async ({ request }) => {
    expect((await request.get("/architecture/nope")).status()).toBe(404);
  });
});
