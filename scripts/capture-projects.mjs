// Screenshots the live sites into the images /projects shows.
// Run by .github/workflows/capture-projects.yml; a new live project goes in SITES.
import { chromium, devices } from "@playwright/test";

const SITES = {
  "stock-desktop": "https://ai-stock-analysis-rosy.vercel.app",
  "ptib-desktop": "https://ptib.vercel.app/",
};

const VIEWS = {
  desktop: { viewport: { width: 1280, height: 800 } },
  mobile: {
    ...devices["iPhone 13"],
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    defaultBrowserType: undefined,
  },
};

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
let failed = false;
for (const [name, url] of Object.entries(SITES)) {
  for (const [view, options] of Object.entries(VIEWS)) {
    const file = `public/images/projects/${name.replace("desktop", view)}.jpg`;
    const context = await browser.newContext({
      ...options,
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      const response = await page.goto(url, { waitUntil: "networkidle" });
      // A broken site keeps its last good image.
      if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
      await page.waitForTimeout(2000);
      await page.screenshot({ path: file, quality: 85 });
      console.log(file);
    } catch (error) {
      failed = true;
      console.error(`${file}: ${error.message}`);
    } finally {
      await context.close();
    }
  }
}
await browser.close();
process.exitCode = failed ? 1 : 0;
