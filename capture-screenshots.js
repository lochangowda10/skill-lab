const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:4200';
const SCREENSHOT_DIR = 'docs/screenshots';

const screenshots = [
  { name: '01-dashboard', url: `${BASE_URL}/dashboard` },
  { name: '02-items-list', url: `${BASE_URL}/items` },
  { name: '03-item-form', url: `${BASE_URL}/items/new` },
  { name: '04-item-detail', url: `${BASE_URL}/items/1` },
  { name: '04-warehouses-list', url: `${BASE_URL}/warehouses` },
  { name: '05-item-edit-form', url: `${BASE_URL}/items/1/edit` },
  { name: '05-receipt-form', url: `${BASE_URL}/receipts/new` },
  { name: '05-receipts-list', url: `${BASE_URL}/receipts` },
  { name: '06-issue-form-stock-check', url: `${BASE_URL}/issues/new` },
  { name: '06-issues-list', url: `${BASE_URL}/issues` },
  { name: '06-warehouse-edit-form', url: `${BASE_URL}/warehouses/1/edit` },
  { name: '07-inventory-balances', url: `${BASE_URL}/inventory` },
  { name: '08-transfers-list', url: `${BASE_URL}/transfers` }
];

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  for (const shot of screenshots) {
    try {
      console.log(`Capturing ${shot.name}...`);
      await page.goto(shot.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForFunction(
        () => !document.querySelector('.loading-overlay') && !document.querySelector('.loading-inline'),
        { timeout: 15000 }
      ).catch(() => {});
      await page.waitForTimeout(500);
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
}

capture();
