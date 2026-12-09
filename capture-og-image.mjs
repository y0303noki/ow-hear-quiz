import { chromium } from "playwright";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();

  try {
    await page.goto("http://localhost:3001/test-og.html");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);

    // Click generate button
    await page.click("button");
    await page.waitForTimeout(2000);

    // Screenshot the canvas
    const canvas = await page.locator("canvas");
    if ((await canvas.count()) > 0) {
      await canvas.screenshot({
        path: "screenshots/12-og-image-rendered.png",
      });
      console.log("✓ Screenshot: OG image (1200x630)");
    } else {
      console.log("✗ Canvas not found");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await browser.close();
  }
}

main();
