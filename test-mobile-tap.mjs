import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
  });

  const page = await context.newPage();
  
  console.log('Navigating to quiz...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  
  // Wait for quiz to be ready
  await page.waitForSelector('button:has-text("始める")', { timeout: 10000 });
  console.log('Quiz loaded');
  
  // Start quiz
  await page.click('button:has-text("始める")');
  await page.waitForTimeout(500);
  
  // Wait for first question
  await page.waitForSelector('.choice-button', { timeout: 5000 });
  console.log('First question visible');
  
  // Get all choice buttons on Q1
  const q1Buttons = await page.$$('.choice-button');
  console.log(`Found ${q1Buttons.length} choice buttons on Q1`);
  
  // Tap the second choice (index 1)
  console.log('Tapping second choice on Q1...');
  await q1Buttons[1].click();
  
  // Wait for Q2 to appear
  await page.waitForTimeout(500);
  
  // Check that we're on Q2
  const questionText = await page.textContent('h2');
  console.log(`Current question: ${questionText}`);
  
  // Wait a bit more for any potential sticky hover to settle
  await page.waitForTimeout(300);
  
  // Take screenshot of Q2
  console.log('Taking screenshot of Q2...');
  await page.screenshot({ 
    path: '/opt/cursor/artifacts/mobile-q2-after-tap.png',
    fullPage: false 
  });
  console.log('Screenshot saved to /opt/cursor/artifacts/mobile-q2-after-tap.png');
  
  // Check computed styles of the second button on Q2 (same position as tapped)
  const q2Buttons = await page.$$('.choice-button');
  console.log(`Found ${q2Buttons.length} choice buttons on Q2`);
  
  if (q2Buttons.length > 1) {
    const secondButton = q2Buttons[1];
    const bgColor = await secondButton.evaluate(el => {
      return window.getComputedStyle(el).backgroundColor;
    });
    const borderColor = await secondButton.evaluate(el => {
      return window.getComputedStyle(el).borderColor;
    });
    const scale = await secondButton.evaluate(el => {
      return window.getComputedStyle(el).transform;
    });
    
    console.log('Second button on Q2 styles:');
    console.log(`  backgroundColor: ${bgColor}`);
    console.log(`  borderColor: ${borderColor}`);
    console.log(`  transform: ${scale}`);
    
    // Check if it looks like it's in hover state
    // bg-gray-700 is rgb(55, 65, 81)
    // bg-gray-600 is rgb(75, 85, 99)
    const isHovered = bgColor.includes('75, 85, 99') || 
                      borderColor.includes('168, 85, 247') || // purple-500
                      (scale !== 'none' && scale.includes('1.02'));
    
    if (isHovered) {
      console.log('⚠️  WARNING: Button appears to be in hover/focus state!');
    } else {
      console.log('✓ Button is in normal state (no sticky hover)');
    }
  }
  
  await browser.close();
  console.log('Test complete');
})();
