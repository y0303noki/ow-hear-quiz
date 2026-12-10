import { chromium } from "playwright";

const baseUrl = "http://localhost:3000";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    await page.goto(baseUrl);
    await page.waitForLoadState("networkidle");

    await page.click("text=診断を始める");
    await page.waitForTimeout(1000);

    // Combined Q1: first duelist option
    await page.click('button:has-text("デュエリスト")');
    await page.waitForTimeout(300);
    await page.click('button:has-text("高速移動：ジェット・ネオン・ウェイレイ")');
    await page.waitForTimeout(500);

    // Remaining 8 questions
    for (let i = 0; i < 8; i++) {
      const choice = page.locator("button").filter({ hasNotText: "前の質問" }).first();
      await choice.click();
      await page.waitForTimeout(400);
    }

    await page.waitForSelector("text=おすすめ", { timeout: 8000 }).catch(() => null);
    await page.waitForTimeout(1500);

    await page.screenshot({
      path: "screenshots/07-share-result-top.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Result with share buttons");

    await page.evaluate(() => window.scrollBy(0, 400));
    await page.waitForTimeout(500);
    await page.screenshot({
      path: "screenshots/08-share-buttons.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Share buttons area");

    console.log("\nShare features test completed!");
  } catch (error) {
    console.error("Error during test:", error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main();
