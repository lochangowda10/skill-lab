const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:4200';
const SCREENSHOT_DIR = 'docs/screenshots';

const screenshots = [
  { name: '00-project-setup-backend', url: BASE_URL + '/api/items/active', wait: 1000 },
  { name: '00-project-setup-frontend', url: BASE_URL, wait: 2000 },
  { name: '01-dashboard', url: BASE_URL + '/dashboard', wait: 3000 },
  { name: '02-items-list', url: BASE_URL + '/items', wait: 3000 },
  { name: '03-item-form', url: BASE_URL + '/items/new', wait: 3000 },
  { name: '04-warehouses-list', url: BASE_URL + '/warehouses', wait: 3000 },
  { name: '05-item-edit-form', url: BASE_URL + '/items/1/edit', wait: 3000 },
  { name: '05-receipt-form', url: BASE_URL + '/receipts/new', wait: 3000 },
  { name: '06-issue-form-stock-check', url: BASE_URL + '/issues/new', wait: 3000 },
  { name: '06-warehouse-edit-form', url: BASE_URL + '/warehouses/1/edit', wait: 3000 },
  { name: '07-inventory-balances', url: BASE_URL + '/inventory', wait: 3000 },
  { name: '07-items-list-with-actions', url: BASE_URL + '/items', wait: 2000 },
  { name: '08-transfers-list', url: BASE_URL + '/transfers', wait: 3000 },
  { name: '08-transfers-list-with-cancel', url: BASE_URL + '/transfers', wait: 2000 },
];

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // Ensure screenshot directory exists
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  for (const shot of screenshots) {
    try {
      console.log(`Capturing ${shot.name}...`);
      await page.goto(shot.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(shot.wait);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `${shot.name}.png`),
        fullPage: true
      });
      console.log(`✓ ${shot.name}.png`);
    } catch (e) {
      console.error(`✗ ${shot.name}: ${e.message}`);
    }
  }

  await browser.close();
  console.log('\nDone!');
}

capture().catch(console.error);