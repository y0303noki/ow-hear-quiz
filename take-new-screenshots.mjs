import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function takeScreenshots() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 1200 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  const fs = await import('fs');
  const screenshotsDir = join(__dirname, 'screenshots');

  try {
    // Result 1: Duelist + Jett path
    await page.goto('http://localhost:3001');
    await page.waitForTimeout(1000);
    await page.click('text=診断を始める');
    await page.waitForTimeout(500);
    
    await page.click('text=デュエリスト');
    await page.waitForTimeout(500);
    await page.click('text=ジェット');
    await page.waitForTimeout(300);
    await page.click('text=中距離');
    await page.waitForTimeout(300);
    await page.click('text=かなりある。ヘッドショットを狙う');
    await page.waitForTimeout(300);
    await page.click('text=側面・裏取り');
    await page.waitForTimeout(300);
    await page.click('text=自分でキルを取る');
    await page.waitForTimeout(300);
    await page.click('text=ダッシュや飛行など、素早く動き回りたい');
    await page.waitForTimeout(300);
    await page.click('text=アタック（攻め）');
    await page.waitForTimeout(300);
    await page.click('text=一発の精密なショット');
    await page.waitForTimeout(300);
    await page.click('text=個人の技術でねじ伏せる');
    await page.waitForTimeout(1500);
    
    // Scroll to capture full page
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    
    // Take multiple screenshots to capture full page
    await page.screenshot({ path: join(screenshotsDir, '05-result-full-1-top.png') });
    console.log('✓ Screenshot: Result 1 - Top section');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(screenshotsDir, '05-result-full-1-middle.png') });
    console.log('✓ Screenshot: Result 1 - Middle section');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(screenshotsDir, '05-result-full-1-bottom.png') });
    console.log('✓ Screenshot: Result 1 - Bottom section with opposite heroes');

    // Result 2: Sentinel + area_support path
    await page.goto('http://localhost:3001');
    await page.waitForTimeout(1000);
    await page.click('text=診断を始める');
    await page.waitForTimeout(500);
    
    await page.click('text=センチネル');
    await page.waitForTimeout(500);
    await page.click('text=セージ');
    await page.waitForTimeout(300);
    await page.click('text=距離より位置取りやアビリティ次第');
    await page.waitForTimeout(300);
    await page.click('text=エイムより立ち回りやアビリティで勝ちたい');
    await page.waitForTimeout(300);
    await page.click('text=後ろから味方を見る');
    await page.waitForTimeout(300);
    await page.click('text=味方を守り、立て直す');
    await page.waitForTimeout(300);
    await page.click('text=あまり動かず、場所を取って戦いたい');
    await page.waitForTimeout(300);
    await page.click('text=ディフェンス（守り）');
    await page.waitForTimeout(300);
    await page.click('text=回復やバフで味方を生かす');
    await page.waitForTimeout(300);
    await page.click('text=粘って生き残る');
    await page.waitForTimeout(1500);
    
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(screenshotsDir, '06-result-full-2-top.png') });
    console.log('✓ Screenshot: Result 2 - Top section');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(screenshotsDir, '06-result-full-2-middle.png') });
    console.log('✓ Screenshot: Result 2 - Middle section');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(screenshotsDir, '06-result-full-2-bottom.png') });
    console.log('✓ Screenshot: Result 2 - Bottom section with opposite heroes');

    console.log('\nAll screenshots saved to screenshots/');
  } catch (error) {
    console.error('Error taking screenshots:', error);
  } finally {
    await browser.close();
  }
}

takeScreenshots();
