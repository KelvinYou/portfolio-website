import { expect, test } from "@playwright/test";

test("projects reel supports keyboard cuts and jumps to the matching archive entry", async ({
  page,
}) => {
  await page.goto("/projects");
  const reel = page.getByRole("region", { name: "Selected work" });
  const thumb = reel.getByRole("button", { name: "Personal-OS" });
  await thumb.click();
  await thumb.press("ArrowRight");
  await expect(
    reel.getByRole("button", { name: "Personal Website", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(thumb).toHaveAttribute("aria-pressed", "true");
  await expect(
    reel.getByRole("heading", { name: "Personal-OS" }),
  ).toBeVisible();
  await reel.getByRole("link", { name: "Project details" }).click();
  await expect(page).toHaveURL(/#personal-os$/);
  await expect(page.locator("#personal-os h3")).toBeInViewport();
});

test("projects demo respects reduced motion and restores focus after preview", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  const reel = page.getByRole("region", { name: "Selected work" });
  const play = reel.getByRole("button", { name: /Watch demo/ });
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
