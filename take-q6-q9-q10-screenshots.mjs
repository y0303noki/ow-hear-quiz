import { chromium } from "playwright";

/**
 * Mobile-width screenshots for q6 (5th), q9 (8th), q10 (9th).
 * Display ORDER: q1, q12, q4, q5, q6, q11, q7, q9, q10
 */
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.click("text=診断を始める");
  await page.waitForTimeout(400);

  // Q1: expand first role accordion, pick first nested choice
  await page.locator("button[aria-expanded]").first().click();
  await page.waitForTimeout(300);
  await page
    .locator('[id^="q1-role-panel-"]:not([hidden]) button')
    .first()
    .click();
  await page.waitForTimeout(400);

  // q12
  await page.waitForSelector("h2:has-text('撃ち合いで一番気持ちいい瞬間は？')");
  await page.locator("button").filter({ hasText: "スプレーで押し切る" }).first().click();
  await page.waitForTimeout(300);

  // q4
  await page.waitForSelector("h2:has-text('エイムにはどれくらい自信がある？')");
  await page.locator("button").filter({ hasText: "普通" }).first().click();
  await page.waitForTimeout(300);

  // q5
  await page.waitForSelector("h2:has-text('試合中、自分はどこにいることが多い？')");
  await page.locator("button").filter({ hasText: "いちばん前" }).first().click();
  await page.waitForTimeout(300);

  // q6 — screenshot
  await page.waitForSelector("h2:has-text('チームの中で自分がやりたいことは？')");
  await page.screenshot({
    path: "screenshots/q6-team-role-mobile.png",
    fullPage: false,
  });
  console.log("✓ screenshots/q6-team-role-mobile.png");
  await page
    .locator("button")
    .filter({ hasText: "サイトを守ったり、回復・蘇生で立て直す" })
    .click();
  await page.waitForTimeout(300);

  // q11
  await page.waitForSelector("h2:has-text('チームでの立ち位置は？')");
  await page.locator("button").filter({ hasText: "IGL" }).first().click();
  await page.waitForTimeout(300);

  // q7
  await page.waitForSelector("h2:has-text('動き方の好みは？')");
  await page.locator("button").filter({ hasText: "普通の移動" }).first().click();
  await page.waitForTimeout(300);

  // q9 — screenshot (taller viewport for 6 choices)
  await page.setViewportSize({ width: 390, height: 1100 });
  await page.waitForSelector("h2:has-text('アビリティで一番気持ちいいのは？')");
  await page.screenshot({
    path: "screenshots/q9-ability-feel-mobile.png",
    fullPage: false,
  });
  console.log("✓ screenshots/q9-ability-feel-mobile.png");
  await page
    .locator("button")
    .filter({ hasText: "壁・スモークで場所を守る" })
    .click();
  await page.waitForTimeout(300);

  // q10 — screenshot
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForSelector("h2:has-text('どんな勝ち方が好き？')");
  await page.screenshot({
    path: "screenshots/q10-win-style-mobile.png",
    fullPage: false,
  });
  console.log("✓ screenshots/q10-win-style-mobile.png");

  await browser.close();
})();
