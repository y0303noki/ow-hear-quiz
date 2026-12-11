import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  
  console.log('Opening quiz...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  
  console.log('Please manually click through to question 9 (the 6th question displayed)');
  console.log('The question should be: 次のうち、自分が使ってて好きなスキルは？');
  console.log('Press Enter when ready to screenshot...');
  
  // Wait for user to press Enter
  await new Promise((resolve) => {
    process.stdin.once('data', resolve);
  });
  
  console.log('Taking screenshot...');
  await page.screenshot({ 
    path: join(__dirname, '..', 'q9-screenshot-manual.png')
  });
  
  console.log('Screenshot saved!');
  
  await browser.close();
  process.exit(0);
})();
