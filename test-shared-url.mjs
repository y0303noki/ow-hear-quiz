import { chromium } from "playwright";

// Legacy q1+q2 URL — should migrate to duelist_mobility and still show a hero
const shareUrl =
  "http://localhost:3000/result/q1-duelist%2Cq2-jett%2Cq12-rifle%2Cq4-high%2Cq5-flank%2Cq6-kill%2Cq11-solo%2Cq7-mobile%2Cq9-precise%2Cq10-skill";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    // Visit shared URL
    await page.goto(shareUrl);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000);

    // Screenshot: Shared result top
    await page.screenshot({
      path: "screenshots/09-shared-result-top.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Shared result top");

    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 400));
    await page.waitForTimeout(500);

    await page.screenshot({
      path: "screenshots/10-shared-result-middle.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Shared result middle (self-diagnosis button)");

    // Check for "自分も診断する" button
    const selfDiagnosisButton = await page.locator("text=自分も診断する");
    const count = await selfDiagnosisButton.count();
    console.log("✓ Self-diagnosis button present:", count > 0);

    // Check that share buttons are NOT present
    const shareButtons = await page.locator("text=結果をシェア");
    const shareCount = await shareButtons.count();
    console.log("✓ Share buttons hidden on shared result:", shareCount === 0);

    console.log("\nShared URL test completed!");
  } catch (error) {
    console.error("Error during test:", error);
  } finally {
    await browser.close();
  }
}

main();
