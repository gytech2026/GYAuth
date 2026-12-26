import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE = process.env.PULSE_URL || 'http://127.0.0.1:4174';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = path.resolve('../../docs/gyauth-authentication-app/screenshots');
const RESULTS = path.resolve('test-results');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(RESULTS, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];
const errors = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, ok: true }); console.log('PASS', name); }
  catch (error) { results.push({ name, ok: false, error: String(error?.message || error) }); console.log('FAIL', name, '—', String(error?.message || error).split('\n')[0]); }
}
async function makePage(viewport, options = {}) {
  const context = await browser.newContext({ viewport, ...options });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  return { context, page };
}
async function enterDemo(page) {
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const start = page.getByRole('button', { name: 'Start demo' });
  await start.waitFor({ state: 'visible', timeout: 12000 });
  await start.click();
  await page.locator('h1').filter({ hasText: /Authenticator|验证器|Pengesah/ }).waitFor({ state: 'visible', timeout: 5000 });
}
async function tab(page, regex) {
  await page.locator('.bottom-nav').getByRole('button', { name: regex }).click();
  await page.waitForTimeout(180);
}
async function overflow(page) {
  return page.evaluate(() => ({ vw: innerWidth, doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, main: document.querySelector('.app-main')?.scrollWidth ?? 0, mainClient: document.querySelector('.app-main')?.clientWidth ?? 0 }));
}
async function assertNoOverflow(page, label) {
  const m = await overflow(page);
  assert.ok(m.doc <= m.vw + 1 && m.body <= m.vw + 1, `${label}: page overflow ${JSON.stringify(m)}`);
  if (m.mainClient) assert.ok(m.main <= m.mainClient + 1, `${label}: app main overflow ${JSON.stringify(m)}`);
}
async function assertNames(page, label) {
  const missing = await page.evaluate(() => {
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
    const result = [];
    for (const el of document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea')) {
      if (!visible(el)) continue;
      const labelled = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')
        || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) || el.closest('label');
      if (!labelled && !(el.textContent || '').trim()) result.push(`${el.tagName.toLowerCase()} ${el.className}`);
    }
    return result;
  });
  assert.deepEqual(missing, [], `${label}: missing accessible names: ${missing.join(', ')}`);
}
async function shot(page, name, fullPage = false) {
  await page.screenshot({ path: path.join(SHOTS, name), fullPage });
}

let firstContext;
try {
  // ── Visual reference set at the standard iPhone viewport ────────────────
  firstContext = await makePage({ width: 390, height: 844 });
  const { page } = firstContext;
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start demo' }).waitFor({ state: 'visible', timeout: 12000 });
  await shot(page, '01-welcome-390.png', true);
  await check('welcome has no horizontal overflow and accessible controls', async () => { await assertNoOverflow(page, 'welcome'); await assertNames(page, 'welcome'); });
  await page.getByRole('button', { name: 'Start demo' }).click();
  await page.locator('h1').filter({ hasText: 'Authenticator' }).waitFor();
  await check('Authenticator 390 light: no overflow, accessible controls', async () => { await assertNoOverflow(page, 'auth-390'); await assertNames(page, 'auth-390'); });
  await shot(page, '02-authenticator-light-390.png');
  // Scan to Sign In is a distinct permission → scanner → confirmation flow.
  await page.getByRole('button', { name: /Scan to Sign In/ }).click();
  await page.getByRole('heading', { name: 'Use camera to scan a sign-in code?' }).waitFor();
  await check('Scan permission explainer 390: no overflow, accessible controls', async () => { await assertNoOverflow(page, 'scan-permission-390'); await assertNames(page, 'scan-permission-390'); });
  await shot(page, '02a-scan-permission-390.png');
  await page.getByRole('button', { name: 'Continue to demo scanner' }).click();
  await page.getByRole('heading', { name: 'Scan a sign-in QR code' }).waitFor();
  await check('Scan to Sign In scanner 390: no overflow, accessible controls', async () => { await assertNoOverflow(page, 'scan-scanner-390'); await assertNames(page, 'scan-scanner-390'); });
  await shot(page, '02b-scan-scanner-390.png');
  await page.getByRole('button', { name: 'Scan demo sample: Valid sign-in code' }).click();
  await page.getByRole('heading', { name: 'Confirm sign-in' }).waitFor();
  await check('Scan to Sign In confirmation 390: no overflow, accessible controls', async () => { await assertNoOverflow(page, 'scan-confirm-390'); await assertNames(page, 'scan-confirm-390'); });
  await shot(page, '02c-scan-confirm-390.png');
  await page.getByRole('button', { name: 'Close scan' }).click();
  await page.locator('h1').filter({ hasText: 'Authenticator' }).waitFor();
  // Add-account sheet preview.
  await page.getByRole('button', { name: 'Add demo account' }).click();
  await page.locator('.pulse-sheet').waitFor();
  await shot(page, '08-add-account-demo-390.png');
  await check('add-account sheet fits at 390 and is labelled', async () => { await assertNames(page, 'add-sheet'); });
  await page.locator('.pulse-sheet-head .icon-button').click();
  // Requests and request detail.
  await tab(page, /^Requests/);
  await check('Requests 390: no overflow and accessible controls', async () => { await assertNoOverflow(page, 'requests-390'); await assertNames(page, 'requests-390'); });
  await shot(page, '03-requests-390.png');
  await page.locator('.request-card').filter({ hasText: 'Alder Workspace' }).click();
  await page.locator('h1').filter({ hasText: 'Alder Workspace' }).waitFor();
  await check('Request detail 390: no overflow and accessible controls', async () => { await assertNoOverflow(page, 'request-detail-390'); await assertNames(page, 'request-detail-390'); });
  await shot(page, '04-request-detail-390.png');
  await page.locator('.back-button').click();
  // Activity.
  await tab(page, /^Activity/);
  await check('Activity 390: no overflow and accessible controls', async () => { await assertNoOverflow(page, 'activity-390'); await assertNames(page, 'activity-390'); });
  await shot(page, '05-activity-390.png');
  // Settings (light), devices, help.
  await tab(page, /^Settings/);
  await check('Settings 390 light: no overflow and accessible controls', async () => { await assertNoOverflow(page, 'settings-390'); await assertNames(page, 'settings-390'); });
  await shot(page, '06-settings-light-390.png');
  await page.getByRole('button', { name: /Linked devices/ }).click();
  await page.locator('.device-row').first().waitFor();
  await check('Devices 390: no overflow and accessible controls', async () => { await assertNoOverflow(page, 'devices-390'); await assertNames(page, 'devices-390'); });
  await shot(page, '07-devices-390.png');
  await page.locator('.back-button').first().click();
  await page.getByRole('button', { name: /Help & About/ }).click();
  await page.locator('h1').filter({ hasText: 'Help & About' }).waitFor();
  await check('Help 390: no overflow and accessible controls', async () => { await assertNoOverflow(page, 'help-390'); await assertNames(page, 'help-390'); });
  await shot(page, '09-help-setup-390.png');
  await page.locator('.help-tabs').getByRole('button', { name: 'Other apps' }).click();
  await shot(page, '10-help-other-authenticators-390.png');
  await page.getByRole('button', { name: 'Back to demo' }).first().click();
  // Dark theme.
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await shot(page, '12-settings-dark-390.png');
  await tab(page, /^Authenticator|^Pengesah/);
  await page.waitForTimeout(200);
  await check('dark theme renders without overflow', async () => { await assertNoOverflow(page, 'auth-dark'); await assertNames(page, 'auth-dark'); });
  await shot(page, '11-authenticator-dark-390.png');
  await page.locator('.bottom-nav').getByRole('button', { name: /^Requests/ }).click();
  await page.locator('.request-card').first().waitFor();
  await shot(page, '13-requests-dark-390.png');
  await firstContext.context.close();
  firstContext = null;

  // ── Responsive widths ────────────────────────────────────────────────────
  for (const [width, height] of [[360, 800], [430, 932], [768, 1024], [1024, 768]]) {
    const { context, page: p } = await makePage({ width, height });
    await enterDemo(p);
    await check(`viewport ${width}x${height}: all four main tabs fit without horizontal overflow`, async () => {
      for (const regex of [/^Authenticator/, /^Requests/, /^Activity/, /^Settings/]) {
        await tab(p, regex);
        await assertNoOverflow(p, `${regex.source} @ ${width}`);
        await assertNames(p, `${regex.source} @ ${width}`);
      }
    });
    if (width === 768) await shot(p, '14-tablet-settings-768.png');
    await context.close();
  }

  // ── 360 px small screen, large system-like text, Malay long copy, long label ─
  {
    const { context, page: p } = await makePage({ width: 360, height: 800 });
    await enterDemo(p);
    await tab(p, /^Settings/);
    await p.locator('.settings-card select').selectOption('ms');
    await p.getByRole('button', { name: 'Besar', exact: true }).click();
    assert.equal(await p.locator('html').getAttribute('data-text-size'), 'large');
    await tab(p, /^Pengesah/);
    // Rename the first demo account to a long label through the real UI.
    const firstCard = p.locator('.account-card').first();
    const serviceTitle = (await firstCard.locator('h2').innerText()).trim();
    await firstCard.locator('.account-tools .icon-button').last().click();
    await p.locator('.pulse-sheet').getByRole('button', { name: /Namakan semula/ }).click();
    await p.locator('.pulse-sheet').getByLabel('Label akaun').fill('Akaun kerja yang sangat panjang 123');
    await p.locator('.pulse-sheet').getByRole('button', { name: 'Simpan' }).click();
    await p.waitForTimeout(250);
    assert.ok((await firstCard.innerText()).includes('Akaun kerja yang sangat panjang 123'));
    await shot(p, '15-authenticator-360-malay-large-text-long-label.png');
    await check('360 + Malay + large text + long label: main tabs fit without overflow', async () => {
      for (const regex of [/^Pengesah/, /^Permintaan/, /^Aktiviti/, /^Tetapan/]) {
        await tab(p, regex);
        await assertNoOverflow(p, `${regex.source} @ 360 large ms`);
        await assertNames(p, `${regex.source} @ 360 large ms`);
      }
    });
    assert.match(await p.locator('body').innerText(), /Identiti|peranti|Aktiviti|Tetapan/);
    await context.close();
  }

  // ── Chinese at 360 and system dark preference ─────────────────────────────
  {
    const { context, page: p } = await makePage({ width: 360, height: 800 }, { colorScheme: 'dark' });
    await enterDemo(p);
    assert.equal(await p.locator('html').getAttribute('data-theme'), 'dark');
    await tab(p, /^Settings/);
    await p.locator('.settings-card select').selectOption('zh-CN');
    await tab(p, /^验证器/);
    await check('system dark preference + Simplified Chinese at 360 fit without overflow', async () => {
      await assertNoOverflow(p, 'zh-CN @ 360');
      await assertNames(p, 'zh-CN @ 360');
      assert.match(await p.locator('body').innerText(), /验证器|添加演示账户/);
    });
    await shot(p, '16-authenticator-360-chinese-system-dark.png');
    await context.close();
  }

  // ── PWA manifest, icons and true offline reload via service worker ─────────
  {
    const { context, page: p } = await makePage({ width: 390, height: 844 });
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const manifestResponse = await p.request.get(BASE + '/manifest.webmanifest');
    assert.equal(manifestResponse.status(), 200);
    const manifest = await manifestResponse.json();
    assert.equal(manifest.display, 'standalone');
    for (const icon of manifest.icons) {
      const iconResponse = await p.request.get(BASE + icon.src);
      assert.equal(iconResponse.status(), 200, icon.src);
      assert.ok((await iconResponse.body()).length > 1000, icon.src);
    }
    await p.getByRole('button', { name: 'Start demo' }).waitFor({ state: 'visible', timeout: 12000 });
    const swReady = await p.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      await Promise.race([navigator.serviceWorker.ready, new Promise((resolve) => setTimeout(resolve, 5000))]);
      return Boolean(navigator.serviceWorker.controller || await navigator.serviceWorker.getRegistration());
    });
    assert.equal(swReady, true, 'service worker should register');
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const controlled = await p.evaluate(() => Boolean(navigator.serviceWorker.controller));
    assert.equal(controlled, true, 'service worker should control the page after one online reload');
    await context.setOffline(true);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.getByRole('button', { name: 'Start demo' }).waitFor({ state: 'visible', timeout: 12000 });
    await check('PWA manifest/icons valid and app truly reloads offline via service worker', async () => {
      assert.ok((await p.locator('body').innerText()).includes('Your identity, in your hand.'));
      assert.equal(await p.locator('.demo-pill').count() > 0, true);
    });
    await context.setOffline(false);
    await context.close();
  }
} finally {
  if (firstContext) await firstContext.context.close().catch(() => {});
}
await browser.close();
const report = { generatedAt: new Date().toISOString(), base: BASE, passed: results.filter((r) => r.ok).length, total: results.length, results, consoleErrors: errors };
fs.writeFileSync(path.join(RESULTS, 'responsive-results.json'), JSON.stringify(report, null, 2));
console.log(`SUMMARY ${report.passed}/${report.total} passed; runtime errors=${errors.length}`);
if (errors.length) console.log(errors.slice(0, 6).join('\n'));
process.exitCode = report.passed === report.total && errors.length === 0 ? 0 : 1;
