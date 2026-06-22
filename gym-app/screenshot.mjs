import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, 'screenshots');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

// Screenshot login
await page.goto('http://localhost:3000/login');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '1-login.png'), fullPage: true });
console.log('✓ Login');

// Login
await page.fill('input[id="username"]', 'admin');
await page.fill('input[id="password"]', 'admin123');
await page.click('button[type="submit"]');
await page.waitForURL('http://localhost:3000/');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '2-dashboard.png'), fullPage: true });
console.log('✓ Dashboard');

// Members
await page.goto('http://localhost:3000/members');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '3-members.png'), fullPage: true });
console.log('✓ Members');

// POS
await page.goto('http://localhost:3000/pos');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '4-pos.png'), fullPage: true });
console.log('✓ POS');

// Finance
await page.goto('http://localhost:3000/finance');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '5-finance.png'), fullPage: true });
console.log('✓ Finance');

// Settings
await page.goto('http://localhost:3000/settings');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '6-settings.png'), fullPage: true });
console.log('✓ Settings');

// Scan
await page.goto('http://localhost:3000/scan');
await page.waitForLoadState('networkidle');
await page.screenshot({ path: path.join(outDir, '7-scan.png'), fullPage: true });
console.log('✓ Scan Simulator');

await browser.close();
console.log('Semua screenshot selesai.');
