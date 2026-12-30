import { expect, test } from "@playwright/test";

test("a project link lands on its entry", async ({ page }) => {
  await page.goto("/projects#ptib");
  await expect(
    page.locator("#ptib").getByRole("heading", { name: "PTIB" }),
  ).toBeInViewport();
});

test("projects demo respects reduced motion and restores focus after preview", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  const entry = page.locator("#multi-agent-stock-analysis");
  const play = entry.getByRole("button", { name: /Watch demo/ });
  await play.click();
  const dialog = page.getByRole("dialog", {
    name: "Multi-Agent Stock Analysis",
  });
  await expect(dialog.locator("video")).toHaveJSProperty("autoplay", false);
  await dialog.getByRole("button", { name: "Mobile" }).click();
  await expect(dialog.getByRole("img", { name: /Mobile/ })).toBeVisible();
  await dialog.getByRole("button", { name: "Zoom in" }).click();
  await expect(
    dialog.getByRole("button", { name: "Fit to screen" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(play).toBeFocused();
});
