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
  
  // Wait for first question to appear
  await page.waitForTimeout(2000);
  
  // Q1: Click first role option (duelist dropdown)
  console.log('Q1: Selecting role...');
  const q1Select = await page.$('button:has-text("デュエリスト")');
  if (q1Select) {
    await q1Select.click();
    await page.waitForTimeout(500);
    // Click first archetype
    const archetypes = await page.$$('button');
    for (const btn of archetypes) {
      const text = await btn.textContent();
      if (text && text.includes('高速移動')) {
        await btn.click();
        break;
      }
    }
  }
  await page.waitForTimeout(1500);
  
  // Q12-Q7: Answer 6 more questions
  for (let i = 2; i <= 7; i++) {
    console.log(`Q${i}: Answering...`);
    await page.waitForTimeout(500);
    
    // Get current page content to debug
    const h1 = await page.$eval('h1, h2, [class*="text-2xl"], [class*="text-3xl"]', el => el.textContent).catch(() => 'N/A');
    console.log(`  Current question: ${h1}`);
    
    // Find and click first choice button
    const buttons = await page.$$('button');
    for (const btn of buttons) {
      const classes = await btn.getAttribute('class') || '';
      if (classes.includes('bg-blue') || classes.includes('bg-gray-700') || classes.includes('border-2')) {
        await btn.click();
        break;
      }
    }
    await page.waitForTimeout(1500);
  }
  
  // Should be at Q9 now
  console.log('Should be at Q9, checking...');
  await page.waitForTimeout(1000);
  
  const questionText = await page.$eval('h1, h2, [class*="text-2xl"], [class*="text-3xl"]', el => el.textContent).catch(() => 'N/A');
  console.log(`Question text: ${questionText}`);
  
  await page.screenshot({ 
    path: join(__dirname, '..', 'q9-screenshot-v3.png'),
    fullPage: false
  });
  
  console.log('Screenshot saved!');
  await browser.close();
})();
