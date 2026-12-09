import { chromium } from "playwright";
import fs from "fs";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.click("text=診断を始める");
  await page.waitForSelector("h2:has-text('VALORANTでよく使うのは？')");
  await page.waitForTimeout(500);

  // Full question with role headings — scrollable mobile view
  const path1 = "/opt/cursor/artifacts/q1-combined-mobile.png";
  await page.screenshot({ path: path1, fullPage: false });
  fs.copyFileSync(path1, "screenshots/q1-combined-mobile.png");
  console.log("✓", path1);

  // Scroll to show more role groups
  await page.evaluate(() => window.scrollBy(0, 500));
  await page.waitForTimeout(300);
  const path2 = "/opt/cursor/artifacts/q1-combined-mobile-scrolled.png";
  await page.screenshot({ path: path2, fullPage: false });
  fs.copyFileSync(path2, "screenshots/q1-combined-mobile-scrolled.png");
  console.log("✓", path2);

  // Full page capture
  const path3 = "/opt/cursor/artifacts/q1-combined-mobile-full.png";
  await page.screenshot({ path: path3, fullPage: true });
  fs.copyFileSync(path3, "screenshots/q1-combined-mobile-full.png");
  console.log("✓", path3);

  // Verify role headings exist
  const headings = await page.locator("h3").allTextContents();
  console.log("Role headings:", headings);

  const choices = await page.locator("button.choice-button, button").evaluateAll((btns) =>
    btns
      .map((b) => b.textContent?.trim())
      .filter((t) => t && !t.includes("前の質問") && t.includes("（"))
  );
  console.log("Choice count:", choices.length);
  choices.forEach((c) => console.log(" -", c));

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
