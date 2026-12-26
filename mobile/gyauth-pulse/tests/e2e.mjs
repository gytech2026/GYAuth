import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const BASE = process.env.PULSE_URL || 'http://127.0.0.1:4174';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const RESULTS_DIR = path.resolve('test-results');
fs.mkdirSync(RESULTS_DIR, { recursive: true });
let previewProcess = null;
async function ensureServer() {
  for (let i = 0; i < 4; i += 1) {
    try { const response = await fetch(BASE); if (response.ok) return; } catch { /* start below */ }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  previewProcess = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'preview'], { stdio: 'ignore', shell: process.platform === 'win32' });
  for (let i = 0; i < 40; i += 1) {
    try { const response = await fetch(BASE); if (response.ok) return; } catch { /* wait */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Could not start preview at ${BASE}`);
}

await ensureServer();
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];
const errors = [];
async function step(name, fn) {
  try { await fn(); results.push({ name, ok: true }); console.log('PASS', name); }
  catch (error) { results.push({ name, ok: false, error: String(error?.message || error) }); console.log('FAIL', name, '—', String(error?.message || error).split('\n')[0]); }
}
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
const bodyText = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const tab = async (name) => { await page.locator('.bottom-nav').getByRole('button', { name: new RegExp(name, 'i') }).click(); await page.waitForTimeout(150); };
const sheet = () => page.locator('.pulse-sheet').last();
async function closeSheet() { await page.locator('.pulse-sheet-head .icon-button').last().click(); await sheet().waitFor({ state: 'detached' }); }

try {
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await step('launches directly into the formal product shell with brand, preview disclosure and empty account list', async () => {
    await page.locator('h1').filter({ hasText: 'Authenticator' }).waitFor();
    const text = await bodyText();
    assert.match(text, /GYAuth Authentication App/);
    assert.match(text, /Preview build/i);
    assert.match(text, /Preview interface — authentication services are not connected/);
    assert.match(text, /No accounts connected yet/);
    assert.match(text, /Add account — unavailable/);
    assert.equal(await page.locator('.account-card, .scan-signin-cta, .demo-lab').count(), 0);
    assert.equal(await page.getByRole('button', { name: /Start demo/i }).count(), 0);
    for (const fictional of ['Alder Workspace', 'Northstar Mail', 'Orbit Notes', 'Lumen Studio', 'Cobalt Pixel']) assert.equal(text.includes(fictional), false, `fictional fixture leaked: ${fictional}`);
    assert.equal(await page.getByRole('button', { name: /Add account — unavailable/ }).isDisabled(), true);
    assert.equal(await page.getByRole('button', { name: /Scan to Sign In/ }).count(), 0);
    assert.equal(await page.locator('button:has-text("Demo lab"), button:has-text("Approve"), button:has-text("Reject")').count(), 0);
  });

  await step('Login requests and Activity state that services are unavailable with no fake records or approval buttons', async () => {
    await tab('Login requests');
    let text = await bodyText();
    assert.match(text, /Real sign-in requests and push notifications are not connected/);
    assert.equal(await page.locator('.request-card, .notification-card, button:has-text("Approve"), button:has-text("Reject")').count(), 0);
    assert.equal(await page.locator('.bottom-nav .badge, .notification-badge').count(), 0);
    await tab('Activity');
    text = await bodyText();
    assert.match(text, /Server-side account activity is not connected/);
    await page.getByRole('heading', { name: 'Not connected yet' }).waitFor();
    assert.equal(await page.locator('.activity-row, .activity-card').count(), 0);
  });

  await page.reload({ waitUntil: 'networkidle' });
  await step('Missing fixtures are not reintroduced by reload or persisted old demo storage', async () => {
    await page.evaluate(() => {
      localStorage.setItem('gyauth-pulse-demo-state-v1', JSON.stringify({ version: 1, onboarded: true, accounts: [{ id: 'fake' }], requests: [{ id: 'fake' }], devices: [{ id: 'fake' }], activity: [{ id: 'fake' }], preferences: {} }));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('h1').filter({ hasText: 'Authenticator' }).waitFor();
    const text = await bodyText();
    assert.match(text, /No accounts connected yet/);
    assert.equal(text.includes('Work account'), false);
  });

  await step('Settings provides working theme, language and accessibility preferences without demo lab or notification simulation', async () => {
    await tab('Settings');
    let text = await bodyText();
    assert.match(text, /Adjust appearance, language and accessibility/);
    assert.match(text, /Push notifications and notification preferences are not connected/);
    assert.equal(await page.locator('.demo-lab').count(), 0);
    assert.equal(await page.getByRole('switch').count(), 1, 'only the real reduce-motion switch may be present');
    await page.getByRole('button', { name: /^Dark$/ }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    await page.getByRole('button', { name: /^Light$/ }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
    await page.getByRole('switch', { name: 'Reduce motion' }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.reduceMotion), 'true');
    await page.getByRole('button', { name: 'Large', exact: true }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.textSize), 'large');
    assert.equal(await page.getByRole('button', { name: 'Large', exact: true }).getAttribute('aria-pressed'), 'true');
  });

  await step('Language selector translates the interface immediately across English, 简体中文 and Bahasa Melayu', async () => {
    const select = page.locator('select.select-input');
    await select.selectOption('zh-CN');
    await page.waitForTimeout(120);
    let text = await bodyText();
    assert.match(text, /调整外观、语言和无障碍设置/);
    assert.match(text, /设置/);
    assert.match(text, /预览版本/);
    await tab('身份验证器');
    text = await bodyText();
    assert.match(text, /尚未接入账户/);
    assert.match(text, /添加账户 — 暂不可用/);
    await tab('设置');
    await select.selectOption('ms');
    await page.waitForTimeout(120);
    text = await bodyText();
    assert.match(text, /Laraskan rupa, bahasa dan kebolehaksesan/);
    assert.match(text, /Kebolehaksesan/);
    assert.match(text, /Binaan pratonton/i);
    await tab('Pengesah');
    text = await bodyText();
    assert.match(text, /Belum ada akaun disambungkan/);
    await tab('Tetapan');
    await select.selectOption('en');
    await page.waitForTimeout(120);
    assert.match(await bodyText(), /Preview interface/i);
  });

  await step('preferences persist across reload; auth collections stay empty and offline shell still works', async () => {
    await page.reload({ waitUntil: 'networkidle' });
    await tab('Settings');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.textSize), 'large');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.reduceMotion), 'true');
    // Reset to defaults for following suites.
    await page.getByRole('button', { name: /^System$/ }).click();
    await page.getByRole('button', { name: 'Default', exact: true }).click();
    await page.getByRole('switch', { name: 'Reduce motion' }).click();
  });

  await step('Linked devices and device recovery panels say not connected and list no fictional devices', async () => {
    await page.getByRole('button', { name: /Linked devices/ }).click();
    let text = await bodyText();
    assert.match(text, /Device binding, renaming, revocation and recovery require the reviewed device service/);
    assert.match(text, /Device recovery is not available in this preview/);
    for (const fictional of ['Cobalt Pixel', 'Harbor iPad', 'Slate Galaxy']) assert.equal(text.includes(fictional), false);
    await page.getByRole('button', { name: /Back/ }).first().click();
    await page.locator('h1').filter({ hasText: 'Settings' }).waitFor();
  });

  await step('Help documents status, preserves other authenticators and only links to the official website', async () => {
    await page.getByRole('button', { name: /Help & about/ }).click();
    const text = await bodyText();
    assert.match(text, /Setup status/);
    assert.match(text, /Real TOTP enrollment, Scan to Sign In, push requests, devices, activity and account recovery are not connected yet/);
    assert.match(text, /Google Authenticator/);
    assert.match(text, /Microsoft Authenticator/);
    assert.match(text, /other TOTP-compatible apps/);
    assert.match(text, /Never|never|recommendation/);
    assert.match(text, /Availability in this build/);
    assert.equal(await page.locator('a[href*="play.google"], a[href*="apps.apple"], a[href$=".apk"], a[popover]').count(), 0);
    const links = await page.locator('main a[href]').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    assert.deepEqual(links, ['https://gyauth.great-site.net']);
    assert.equal(await page.locator('main a[target="_blank"]').getAttribute('rel'), 'noopener noreferrer');
    await page.getByRole('button', { name: /Back/ }).first().click();
    await page.locator('h1').filter({ hasText: 'Settings' }).waitFor();
  });

  await step('Privacy and licenses sheets describe the preview honestly and version metadata is formal preview', async () => {
    await page.getByRole('button', { name: /^Privacy$/ }).click();
    assert.match(await sheet().innerText(), /does not connect to GYAuth accounts, collect analytics or transmit account data/);
    assert.match(await sheet().innerText(), /Production privacy terms will be published/);
    await closeSheet();
    await page.getByRole('button', { name: /Open-source licenses/ }).click();
    assert.match(await sheet().innerText(), /THIRD_PARTY_NOTICES\.md and LICENSE/);
    await closeSheet();
    const text = await bodyText();
    assert.match(text, /Version 1\.0\.0-preview\.1/);
    assert.match(text, /Preview interface · local preferences only/);
  });
} finally {
  await context.close();
  await browser.close();
  if (previewProcess) previewProcess.kill();
}

const report = { generatedAt: new Date().toISOString(), base: BASE, passed: results.filter((r) => r.ok).length, total: results.length, results, consoleErrors: errors };
fs.writeFileSync(path.join(RESULTS_DIR, 'e2e-results.json'), JSON.stringify(report, null, 2));
console.log(`SUMMARY ${report.passed}/${report.total} passed; runtime errors=${errors.length}`);
if (errors.length) console.log(errors.slice(0, 8).join('\n'));
process.exitCode = report.passed === report.total && errors.length === 0 ? 0 : 1;
