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
  await page.waitForTimeout(400);

  // Collapsed: only 4 role buttons
  const collapsed = "/opt/cursor/artifacts/q1-accordion-collapsed.png";
  await page.screenshot({ path: collapsed, fullPage: false });
  fs.copyFileSync(collapsed, "screenshots/q1-accordion-collapsed.png");
  console.log("✓", collapsed);

  // Expand デュエリスト
  await page.locator("button[aria-expanded]").filter({ hasText: "デュエリスト" }).click();
  await page.waitForTimeout(300);
  await page.waitForSelector("button:has-text('高速移動：ジェット・ネオン・ウェイレイ')");

  const expanded = "/opt/cursor/artifacts/q1-accordion-duelist-expanded.png";
  await page.screenshot({ path: expanded, fullPage: false });
  fs.copyFileSync(expanded, "screenshots/q1-accordion-duelist-expanded.png");
  console.log("✓", expanded);

  // Verify a11y attrs
  const expandedState = await page
    .locator("button[aria-expanded]")
    .filter({ hasText: "デュエリスト" })
    .getAttribute("aria-expanded");
  console.log("duelist aria-expanded:", expandedState);

  const typeCount = await page.locator("button:has-text('：')").count();
  console.log("visible type choices:", typeCount);

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
