import { chromium } from "playwright";

const baseUrl = "http://localhost:3001";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    // Navigate to home
    await page.goto(baseUrl);
    await page.waitForLoadState("networkidle");

    // Start quiz
    await page.click("text=診断を始める");
    await page.waitForTimeout(1000);

    // Answer Q1: デュエリスト
    await page.click('button:has-text("デュエリスト")');
    await page.waitForTimeout(500);

    // Answer Q2: ジェット
    await page.click('button:has-text("ジェット")');
    await page.waitForTimeout(500);

    // Answer remaining questions (選択肢1を選択)
    for (let i = 3; i <= 10; i++) {
      const buttons = await page.locator("button").all();
      // Skip navigation buttons
      const optionButtons = buttons.filter(
        async (btn) => !(await btn.textContent()).match(/戻る|次へ/)
      );
      if (optionButtons.length > 0) {
        await optionButtons[0].click();
        await page.waitForTimeout(500);
      }
    }

    // Wait for result screen
    await page.waitForSelector("text=診断結果", { timeout: 5000 });
    await page.waitForTimeout(2000);

    // Screenshot 1: Result with share buttons (top part)
    await page.screenshot({
      path: "screenshots/07-share-result-top.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Result with share buttons");

    // Scroll to see share buttons
    await page.evaluate(() => window.scrollBy(0, 400));
    await page.waitForTimeout(500);
    await page.screenshot({
      path: "screenshots/08-share-buttons.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Share buttons area");

    // Test share URL generation
    const shareUrl = await page.evaluate(() => {
      const buttons = document.querySelectorAll("button");
      for (const btn of buttons) {
        if (btn.textContent.includes("リンクをコピー")) {
          btn.click();
          break;
        }
      }
      // Wait for clipboard
      return new Promise((resolve) => {
        setTimeout(async () => {
          const text = await navigator.clipboard.readText();
          resolve(text);
        }, 500);
      });
    });

    console.log("Share URL:", shareUrl);

    // Visit shared URL
    if (shareUrl && shareUrl.includes("/result?a=")) {
      await page.goto(shareUrl);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(2000);

      await page.screenshot({
        path: "screenshots/09-shared-result.png",
        fullPage: false,
      });
      console.log("✓ Screenshot: Shared result page");

      // Check for "自分も診断する" button
      const hasSelfDiagnosisButton = await page
        .locator("text=自分も診断する")
        .count();
      console.log(
        "✓ Self-diagnosis button present:",
        hasSelfDiagnosisButton > 0
      );
    }

    console.log("\nAll share feature tests completed!");
  } catch (error) {
    console.error("Error during test:", error);
  } finally {
    await browser.close();
  }
}

main();
