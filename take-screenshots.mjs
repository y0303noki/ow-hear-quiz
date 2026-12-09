import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function takeScreenshots() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  // Create screenshots directory if it doesn't exist
  const fs = await import('fs');
  const screenshotsDir = join(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir);
  }

  try {
    // Start screen
    await page.goto('http://localhost:3000');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: join(screenshotsDir, '01-start.png') });
    console.log('✓ Screenshot: Start screen');

    // Click start button
    await page.click('text=診断を始める');
    await page.waitForTimeout(500);

    // Question screen (Q1)
    await page.screenshot({ path: join(screenshotsDir, '02-question-1.png') });
    console.log('✓ Screenshot: Question 1');

    // Answer Q1
    await page.click('text=デュエリスト');
    await page.waitForTimeout(500);

    // Q2
    await page.screenshot({ path: join(screenshotsDir, '03-question-2.png') });
    console.log('✓ Screenshot: Question 2');
    await page.click('text=ジェット');
    await page.waitForTimeout(500);

    // Continue answering (pick middle options mostly)
    // Q3
    await page.click('text=中距離');
    await page.waitForTimeout(300);

    // Q4
    await page.click('text=かなりある。ヘッドショットを狙う');
    await page.waitForTimeout(300);

    // Q5
    await page.click('text=側面・裏取り');
    await page.waitForTimeout(300);

    // Q6
    await page.click('text=自分でキルを取る');
    await page.waitForTimeout(300);

    // Q7
    await page.click('text=ダッシュや飛行など、素早く動き回りたい');
    await page.waitForTimeout(300);

    // Q8
    await page.click('text=アタック（攻め）');
    await page.waitForTimeout(300);

    // Q9
    await page.click('text=一発の精密なショット');
    await page.waitForTimeout(300);

    // Q10
    await page.click('text=個人の技術でねじ伏せる');
    await page.waitForTimeout(1000);

    // Result screen
    await page.screenshot({ path: join(screenshotsDir, '04-result.png') });
    console.log('✓ Screenshot: Result screen');

    console.log('\nAll screenshots saved to screenshots/');
  } catch (error) {
    console.error('Error taking screenshots:', error);
  } finally {
    await browser.close();
  }
}

takeScreenshots();
