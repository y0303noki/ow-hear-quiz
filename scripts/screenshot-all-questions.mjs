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
    path: join(__dirname, '..', 'q1-screenshot-final.png'),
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
  console.log('Skipping Q12...');
  const q12Buttons = await page.$$('button');
  for (const btn of q12Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q4 (3rd shown) - デスマッチ
  console.log('At Q4 (デスマッチ), taking screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'q4-screenshot-final.png'),
    fullPage: false
  });
  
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
  
  // Q6 (5th shown) - スコアボード
  console.log('At Q6 (スコアボード), taking screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'q6-screenshot-final.png'),
    fullPage: false
  });
  
  const q6Buttons = await page.$$('button');
  for (const btn of q6Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q11 - skip
  console.log('Skipping Q11...');
  const q11Buttons = await page.$$('button');
  for (const btn of q11Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q7 - skip
  console.log('Skipping Q7...');
  const q7Buttons = await page.$$('button');
  for (const btn of q7Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q9 - skip
  console.log('Skipping Q9...');
  const q9Buttons = await page.$$('button');
  for (const btn of q9Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q13 (9th shown) - 設置後2vs2
  console.log('At Q13 (設置後2vs2), taking screenshot...');
  const q13Text = await page.$eval('h1, h2, [class*="text-2xl"], [class*="text-3xl"]', el => el.textContent).catch(() => 'N/A');
  console.log(`Question text: ${q13Text}`);
  
  await page.screenshot({ 
    path: join(__dirname, '..', 'q13-screenshot-final.png'),
    fullPage: false
  });
  
  console.log('All screenshots saved!');
  await browser.close();
})();
