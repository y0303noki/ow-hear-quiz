import { chromium } from "playwright";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.click("text=診断を始める");
  await page.waitForTimeout(400);

  // Q1
  await page.locator("button").filter({ hasNotText: "前の質問" }).nth(0).click();
  await page.waitForTimeout(400);
  // Q2
  await page.locator("button").filter({ hasNotText: "前の質問" }).nth(0).click();
  await page.waitForTimeout(500);

  await page.waitForSelector("h2:has-text('メインで使う武器は？')");
  await page.screenshot({
    path: "/opt/cursor/artifacts/q12-weapon-question.png",
    fullPage: false,
  });
  console.log("✓ q12-weapon-question.png");

  // Answer Q12
  await page.locator("button").filter({ hasNotText: "前の質問" }).nth(0).click();
  await page.waitForTimeout(300);

  // Answer remaining 9 questions
  for (let i = 0; i < 9; i++) {
    await page.locator("button").filter({ hasNotText: "前の質問" }).nth(0).click();
    await page.waitForTimeout(300);
  }

  await page.waitForSelector("text=あなたにおすすめ", { timeout: 8000 }).catch(() => null);
  // Result screens may use different heading — wait for hero name / result content
  await page.waitForTimeout(1200);
  const body = await page.textContent("body");
  if (!body.includes("おすすめ") && !body.includes("ヒーロー")) {
    console.log("Result page text sample:", body.slice(0, 200));
  }
  await page.screenshot({
    path: "/opt/cursor/artifacts/result-page-with-q12.png",
    fullPage: false,
  });
  console.log("✓ result-page-with-q12.png");

  await browser.close();
})();
