import { test } from "@playwright/test";

import { answer, mockChat } from "./support/chat";

/**
 * Not assertions — a screenshot set for human (or agent) design review,
 * written to test-results/gallery/<project>/. Runs on desktop and mobile.
 */
const SHOTS: [string, string][] = [
  ["home", "/"],
  ["blog-index", "/blog"],
  ["post", "/blog/why-my-analysts-argue-before-answering"],
  ["post-figure", "/blog/admin-locked-api-open"],
  ["projects", "/projects"],
];

test("gallery", async ({ page }, info) => {
  const dir = `test-results/gallery/${info.project.name}`;
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const [name, path] of SHOTS) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${dir}/${name}-${scheme}.png` });
    }
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await mockChat(page, [
    answer({
      text: "He built a multi-agent research pipeline and runs payments in production.",
      projects: ["multi-agent-stock-analysis"],
      roles: ["dtcpay"],
      followUps: ["How do the desks debate?", "What did the eval show?"],
    }),
  ]);
  await page.goto("/");
  const input = page.getByRole("textbox", {
    name: "Ask the AI assistant about Kelvin's work",
  });
  await input.fill("Give me the short version");
  await input.press("Enter");
  await page.getByRole("dialog").getByRole("article").first().waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${dir}/chat-answer.png` });
});
