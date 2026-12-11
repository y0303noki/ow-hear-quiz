import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  
  console.log('Navigating to quiz...');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  
  console.log('Clicking start button...');
  await page.click('button:has-text("診断を始める")');
  await page.waitForTimeout(2000);
  
  // Click through questions to reach q9
  // Questions order: q1, q12, q4, q5, q6, q11, q7, q9, q10
  // Need to answer 7 questions before q9
  for (let i = 0; i < 7; i++) {
    console.log(`Answering question ${i + 1}...`);
    await page.waitForTimeout(1000);
    
    // For q1, need to select from the dropdown and then pick an archetype
    if (i === 0) {
      // Click the first role button
      const roleButtons = await page.$$('button[class*="border"]');
      if (roleButtons.length > 0) {
        await roleButtons[0].click();
        await page.waitForTimeout(500);
      }
    } else {
      // For other questions, just click the first visible choice
      const choiceButtons = await page.$$('button[class*="bg-blue"], button[class*="bg-gray-700"]');
      if (choiceButtons.length > 0) {
        await choiceButtons[0].click();
        await page.waitForTimeout(500);
      }
    }
    
    // Click next button if present
    const nextButton = await page.$('button:has-text("次へ")');
    if (nextButton) {
      await nextButton.click();
      await page.waitForTimeout(500);
    }
  }
  
  console.log('At q9, taking screenshot...');
  await page.waitForTimeout(1000);
  
  // Take screenshot
  await page.screenshot({ 
    path: join(__dirname, '..', 'q9-screenshot.png'),
    fullPage: true
  });
  
  console.log('Screenshot saved to q9-screenshot.png');
  
  await browser.close();
})();
