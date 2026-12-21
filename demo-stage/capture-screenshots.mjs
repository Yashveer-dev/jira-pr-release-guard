import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const screenshotsDir = path.join(rootDir, 'screenshots');
const htmlUrl = pathToFileURL(path.join(__dirname, 'index.html')).href;
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

async function getCenter(page, selector) {
  const el = await page.$(selector);
  if (!el) return null;
  const box = await el.boundingBox();
  if (!box) return null;
  return {
    x: Math.round(box.x + box.width / 2),
    y: Math.round(box.y + box.height / 2),
    w: Math.round(box.width),
    h: Math.round(box.height)
  };
}

async function main() {
  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await page.goto(htmlUrl, { waitUntil: 'load' });

  // Measure UI element coordinates for deterministic cursor choreography
  const coords = {};
  for (const sel of [
    '#nav-pay-418',
    '#nav-pay-419',
    '#nav-pay-422',
    '#nav-arch-side',
    '#btn-refresh-guard',
    '#btn-connect-token',
    '#pr-row-0',
    '#pr-row-1',
    '#pr-row-2',
    '#pr-row-3',
    '#jira-status-btn',
    '#release-verdict-lozenge'
  ]) {
    coords[sel] = await getCenter(page, sel);
  }

  // Open token box temporarily to measure its input & save button
  await page.evaluate(() => {
    window.configureScreenshotState('shot2-vault');
  });
  coords['#uikit-token-input'] = await getCenter(page, '#uikit-token-input');
  coords['#btn-save-token'] = await getCenter(page, '#btn-save-token');

  // Switch to ARCH view to measure license toggle
  await page.evaluate(() => {
    window.configureScreenshotState('shot4-arch');
  });
  coords['#btn-toggle-license'] = await getCenter(page, '#btn-toggle-license');

  console.log('MEASURED_COORDS=' + JSON.stringify(coords, null, 2));

  const shots = [
    { mode: 'shot1-blocked', file: '01-blocked-release-multi-pr-guard.png' },
    { mode: 'shot2-vault', file: '02-encrypted-forge-kvs-private-repo-vault.png' },
    { mode: 'shot3-ready', file: '03-all-checks-green-ready-to-release.png' },
    { mode: 'shot4-arch', file: '04-forge-architecture-and-marketplace-licensing.png' }
  ];

  for (const s of shots) {
    await page.evaluate((m) => window.configureScreenshotState(m), s.mode);
    await page.waitForTimeout(80);
    const outPath = path.join(screenshotsDir, s.file);
    await page.screenshot({ path: outPath, type: 'png' });
    console.log('Saved screenshot:', outPath);
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
