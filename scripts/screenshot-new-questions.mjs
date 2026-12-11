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
  
  // Q1 (new simple role question) - screenshot
  console.log('Taking Q1 screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'screenshots', 'q1-new-role-question.png'),
    fullPage: false
  });
  
  // Answer Q1
  const q1Buttons = await page.$$('button');
  for (const btn of q1Buttons) {
    const text = await btn.textContent();
    if (text && text.includes('デュエリスト')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q12 (2nd shown) - new labels - screenshot
  console.log('Taking Q12 screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'screenshots', 'q12-memorable-scene.png'),
    fullPage: false
  });
  
  // Answer Q12
  const q12Buttons = await page.$$('button');
  for (const btn of q12Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q4 (3rd shown) - skip
  console.log('Skipping Q4...');
  const q4Buttons = await page.$$('button');
  for (const btn of q4Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q5 (4th shown) - new entry order question - screenshot
  console.log('Taking Q5 screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'screenshots', 'q5-entry-order.png'),
    fullPage: false
  });
  
  // Answer Q5
  const q5Buttons = await page.$$('button');
  for (const btn of q5Buttons) {
    const classes = await btn.getAttribute('class') || '';
    if (classes.includes('bg-blue') || classes.includes('bg-gray-700')) {
      await btn.click();
      break;
    }
  }
  await page.waitForTimeout(1500);
  
  // Q6 (5th shown) - new assist happiness question - screenshot
  console.log('Taking Q6 screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'screenshots', 'q6-assist-happiness.png'),
    fullPage: false
  });
  
  console.log('All screenshots saved!');
  await browser.close();
})();
