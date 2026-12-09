import { chromium } from "playwright";
import fs from "fs";

const baseUrl = "http://localhost:3001";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  try {
    // Navigate to home and complete quiz
    await page.goto(baseUrl);
    await page.waitForLoadState("networkidle");
    await page.click("text=診断を始める");
    await page.waitForTimeout(1000);

    // Answer questions quickly
    await page.click('button:has-text("デュエリスト")');
    await page.waitForTimeout(500);
    await page.click('button:has-text("ジェット")');
    await page.waitForTimeout(500);

    // Answer remaining questions
    for (let i = 3; i <= 10; i++) {
      const buttons = await page.locator("button").all();
      const optionButtons = [];
      for (const btn of buttons) {
        const text = await btn.textContent();
        if (!text.match(/戻る|次へ/)) {
          optionButtons.push(btn);
        }
      }
      if (optionButtons.length > 0) {
        await optionButtons[0].click();
        await page.waitForTimeout(500);
      }
    }

    // Wait for result screen
    await page.waitForSelector("text=診断結果", { timeout: 5000 });
    await page.waitForTimeout(2000);

    // Scroll to share buttons
    await page.evaluate(() => window.scrollBy(0, 600));
    await page.waitForTimeout(500);

    // Click "画像を保存" button to generate image
    const imageGenerated = await page.evaluate(async () => {
      const buttons = document.querySelectorAll("button");
      let saveButton = null;
      for (const btn of buttons) {
        if (btn.textContent.includes("画像を保存")) {
          saveButton = btn;
          break;
        }
      }

      if (!saveButton) return false;

      // Import the image generator
      const { generateOgImage } = await import("/lib/imageGenerator.js");

      // Mock hero data
      const hero = {
        id: "sojourn",
        name_ja: "ソジョーン",
        role_ja: "ダメージ",
        rank: 1,
        name_en: "Sojourn",
        role: "damage",
        score: 76,
        blurb: "テスト",
        reasons: [],
      };

      // Generate image
      try {
        const blob = await generateOgImage(hero, "ヴェンデッタ", "ゲンジ");
        return blob.size > 0;
      } catch (error) {
        console.error("Image generation error:", error);
        return false;
      }
    });

    console.log("✓ OG Image generation test:", imageGenerated ? "PASS" : "FAIL");

    // Take a screenshot of the share area
    await page.screenshot({
      path: "screenshots/11-og-image-test.png",
      fullPage: false,
    });
    console.log("✓ Screenshot: Share area for OG image test");

    console.log("\nOG image test completed!");
  } catch (error) {
    console.error("Error during test:", error);
  } finally {
    await browser.close();
  }
}

main();
