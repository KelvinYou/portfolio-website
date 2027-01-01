// Screenshots the live sites into the images /projects shows.
// Run by .github/workflows/capture-projects.yml; a new live project goes in SITES.
import { chromium, devices } from "@playwright/test";

const SITES = {
  // The pipeline page, without the app's 256px sidebar: the screener and the
  // sidebar show data ages, which look neglected on a cover between runs.
  "stock-desktop": {
    url: "https://ai-stock-analysis-rosy.vercel.app/about",
    sidebar: 256,
  },
  "ptib-desktop": { url: "https://ptib.vercel.app/" },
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
// Name sites to capture only those: node scripts/capture-projects.mjs stock-desktop
const only = process.argv.slice(2);
for (const [name, { url, sidebar = 0 }] of Object.entries(SITES)) {
  if (only.length && !only.includes(name)) continue;
  for (const [view, options] of Object.entries(VIEWS)) {
    const file = `public/images/projects/${name.replace("desktop", view)}.jpg`;
    const { width, height } = options.viewport;
    const crop = view === "desktop" ? sidebar : 0;
    const context = await browser.newContext({
      ...options,
      viewport: { width: width + crop, height },
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      const response = await page.goto(url, { waitUntil: "networkidle" });
      // A broken site keeps its last good image.
      if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: file,
        quality: 85,
        clip: { x: crop, y: 0, width, height },
      });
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
