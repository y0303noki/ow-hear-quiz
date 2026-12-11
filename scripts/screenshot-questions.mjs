import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  
  await page.goto('http://localhost:3000/');
  await page.waitForSelector('button:has-text("診断を始める")');
  await page.click('button:has-text("診断を始める")');
  await page.waitForTimeout(2000);
  
  // Q1 screenshot
  console.log('Taking Q1 screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'q1-screenshot-updated.png'),
    fullPage: false
  });
  
  // Answer Q1
  const q1Select = await page.$('button:has-text("デュエリスト")');
  if (q1Select) {
    await q1Select.click();
    await page.waitForTimeout(500);
    const archetypes = await page.$$('button');
    for (const btn of archetypes) {
      const text = await btn.textContent();
      if (text && text.includes('ジェット')) {
        await btn.click();
        break;
      }
    }
  }
  await page.waitForTimeout(1500);
  
  // Q12 - skip
  console.log('Skipping Q12 (q12)...');
  const buttons = await page.$$('button');
  for (const btn of buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q4 (3rd shown) - デスマッチ question
  console.log('At Q4 (デスマッチ), taking screenshot...');
  const q4Text = await page.$eval('h1, h2, [class*="text-2xl"], [class*="text-3xl"]', el => el.textContent).catch(() => 'N/A');
  console.log(`Question text: ${q4Text}`);
  
  await page.screenshot({ 
    path: join(__dirname, '..', 'q4-screenshot-updated.png'),
    fullPage: false
  });
  
  // Answer Q4
  const q4Buttons = await page.$$('button');
  for (const btn of q4Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q5 - skip
  console.log('Skipping Q5...');
  const q5Buttons = await page.$$('button');
  for (const btn of q5Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q6 (5th shown) - スコアボード question
  console.log('At Q6 (スコアボード), taking screenshot...');
  const q6Text = await page.$eval('h1, h2, [class*="text-2xl"], [class*="text-3xl"]', el => el.textContent).catch(() => 'N/A');
  console.log(`Question text: ${q6Text}`);
  
  await page.screenshot({ 
    path: join(__dirname, '..', 'q6-screenshot-updated.png'),
    fullPage: false
  });
  
  console.log('All screenshots saved!');
  await browser.close();
})();
