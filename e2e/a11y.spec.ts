import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { answer, mockChat } from "./support/chat";

/**
 * axe on every page type plus the open chat. Fails on critical and serious
 * violations; moderate and minor ones are attached to the report.
 */
const PAGES = [
  "/",
  "/blog",
  "/blog/why-my-analysts-argue-before-answering",
  "/projects",
  "/architecture/llm-release-gate",
];

async function audit(
  page: import("@playwright/test").Page,
  name: string,
  scope?: string,
) {
  let builder = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21aa",
  ]);
  // A modal makes the page behind it inert; scanning that blurred page only
  // produces contrast false positives.
  if (scope) builder = builder.include(scope);
  const results = await builder.analyze();
  const blocking = results.violations.filter((v) =>
    ["critical", "serious"].includes(v.impact ?? ""),
  );
  for (const v of blocking) {
    for (const n of v.nodes.slice(0, 12)) {
      console.log(
        `[axe ${name}] ${v.id}: ${n.target.join(" ")} :: ${n.any[0]?.message ?? ""}`,
      );
    }
  }
  await test.info().attach(`axe-${name}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: "application/json",
  });
  expect(
    blocking.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.length} nodes — ${v.help}`,
    ),
  ).toEqual([]);
}

for (const path of PAGES) {
  for (const scheme of ["dark", "light"] as const) {
    test(`axe: ${path} (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      // Let entrance fades finish: mid-fade text measures as low contrast.
      await page.waitForTimeout(1500);
      await audit(page, `${path.replaceAll("/", "_") || "home"}-${scheme}`);
    });
  }
}

test("axe: open chat with cards", async ({ page }) => {
  await mockChat(page, [
    answer({
      text: "Here.",
      projects: ["multi-agent-stock-analysis"],
      roles: ["dtcpay"],
      skillLayer: "ops",
      followUps: ["What next?"],
    }),
  ]);
  await page.goto("/");
  const input = page.getByRole("textbox", {
    name: "Ask the AI assistant about Kelvin's work",
  });
  await input.fill("Overview");
  await input.press("Enter");
  await expect(
    page.getByRole("dialog").getByRole("article").first(),
  ).toBeVisible();
  await page.waitForTimeout(500);
  await audit(page, "chat", '[role="dialog"]');
});
