import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  try {
    // Navigate to the quiz
    await page.goto('http://localhost:3000');
    
    // Click start button
    await page.click('text=診断を始める');
    
    // Answer questions to reach Q7 (which is Q11 internally)
    // Q1: Select first option
    await page.waitForSelector('button');
    const q1Buttons = await page.$$('button');
    await q1Buttons[1].click(); // Skip back button, click first choice
    
    await page.waitForTimeout(500);
    
    // Q2: Select first option
    const q2Buttons = await page.$$('button');
    await q2Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q3: Select first option
    const q3Buttons = await page.$$('button');
    await q3Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q4: Select first option
    const q4Buttons = await page.$$('button');
    await q4Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q5: Select first option
    const q5Buttons = await page.$$('button');
    await q5Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q6: Select first option
    const q6Buttons = await page.$$('button');
    await q6Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Now we're at Q7 (Q11 internally) - the new team role question
    await page.waitForSelector('h2:has-text("チームでの立ち位置は？")');
    
    // Take screenshot of Q11
    await page.screenshot({ 
      path: '/opt/cursor/artifacts/q11-team-role-question.png',
      fullPage: false
    });
    
    console.log('✓ Screenshot saved: q11-team-role-question.png');
    
    // Answer Q7/Q11: Select first option (IGL)
    const q11Buttons = await page.$$('button');
    await q11Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Answer remaining questions
    // Q8 (Q7): Select first option
    const q7Buttons = await page.$$('button');
    await q7Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q9 (Q8): Select first option  
    const q8Buttons = await page.$$('button');
    await q8Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q10 (Q9): Select first option
    const q9Buttons = await page.$$('button');
    await q9Buttons[1].click();
    
    await page.waitForTimeout(500);
    
    // Q11 (Q10): Select first option - this completes the quiz
    const q10Buttons = await page.$$('button');
    await q10Buttons[1].click();
    
    // Wait for results page
    await page.waitForSelector('text=あなたにおすすめのヒーロー', { timeout: 5000 });
    await page.waitForTimeout(1000);
    
    // Take screenshot of result page
    await page.screenshot({ 
      path: '/opt/cursor/artifacts/result-page-with-q11.png',
      fullPage: false
    });
    
    console.log('✓ Screenshot saved: result-page-with-q11.png');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await browser.close();
  }
})();
