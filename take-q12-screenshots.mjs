import { chromium } from "playwright";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.click("text=診断を始める");
  await page.waitForTimeout(400);

  // Q1: accordion — expand first role, then pick first nested choice
  await page.locator("button[aria-expanded]").first().click();
  await page.waitForTimeout(300);
  await page
    .locator('[id^="q1-role-panel-"]:not([hidden]) button')
    .first()
    .click();
  await page.waitForTimeout(500);

  await page.waitForSelector("h2:has-text('撃ち合いで一番気持ちいい瞬間は？')");
  await page.screenshot({
    path: "screenshots/q12-gunfight-mobile.png",
    fullPage: false,
  });
  console.log("✓ screenshots/q12-gunfight-mobile.png");

  await browser.close();
})();
