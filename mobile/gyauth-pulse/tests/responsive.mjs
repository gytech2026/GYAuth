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
async function makePage(viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.locator('h1').waitFor();
  return { context, page };
}
async function assertNoOverflow(page, label) {
  const m = await page.evaluate(() => ({ vw: innerWidth, doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, main: document.querySelector('.app-main')?.scrollWidth ?? 0, mainClient: document.querySelector('.app-main')?.clientWidth ?? 0 }));
  assert.ok(m.doc <= m.vw + 1 && m.body <= m.vw + 1, `${label}: page overflow ${JSON.stringify(m)}`);
  if (m.mainClient) assert.ok(m.main <= m.mainClient + 1, `${label}: app main overflow ${JSON.stringify(m)}`);
}
async function assertNames(page, label) {
  const missing = await page.evaluate(() => {
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
    const result = [];
    for (const el of document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea')) {
      if (!visible(el)) continue;
      const labelled = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) || el.closest('label') || el.innerText.trim();
      if (!labelled) result.push(el.outerHTML.slice(0, 160));
    }
    return result;
  });
  assert.deepEqual(missing, [], `${label}: controls without accessible name`);
}
async function shot(page, name) { await page.screenshot({ path: path.join(SHOTS, name) }); }
const tab = async (page, name) => { await page.locator('.bottom-nav').getByRole('button', { name: new RegExp(name, 'i') }).click(); await page.waitForTimeout(150); };

const first = await makePage({ width: 390, height: 844 });
const { page } = first;
try {
  await check('Authenticator preview fits 390 with accessible controls and no seeded accounts', async () => {
    await assertNoOverflow(page, 'auth-390'); await assertNames(page, 'auth-390'); await shot(page, '01-authenticator-preview-390.png');
    assert.equal(await page.locator('.account-card').count(), 0);
    assert.equal(await page.getByRole('button', { name: /Add account — unavailable/ }).isDisabled(), true);
  });
  await check('Login requests unavailable state fits 390 and has accessible controls', async () => {
    await tab(page, 'Login requests'); await assertNoOverflow(page, 'requests-390'); await assertNames(page, 'requests-390'); await shot(page, '02-requests-preview-390.png');
  });
  await check('Activity unavailable state fits 390 and has accessible controls', async () => {
    await tab(page, 'Activity'); await assertNoOverflow(page, 'activity-390'); await assertNames(page, 'activity-390'); await shot(page, '03-activity-preview-390.png');
  });
  await check('Settings fits 390 with appearance, language, accessibility and unavailable notifications', async () => {
    await tab(page, 'Settings'); await assertNoOverflow(page, 'settings-390'); await assertNames(page, 'settings-390'); await shot(page, '04-settings-preview-390.png');
    assert.equal(await page.getByRole('switch').count(), 1);
  });
  await check('Help and about fits 390 and lists other authenticator options', async () => {
    await page.getByRole('button', { name: /Help & about/ }).click(); await page.locator('h1').filter({ hasText: 'Help & about' }).waitFor();
    await assertNoOverflow(page, 'help-390'); await assertNames(page, 'help-390'); await shot(page, '05-help-preview-390.png');
    const text = await page.locator('body').innerText(); assert.match(text, /Google Authenticator/); assert.match(text, /Microsoft Authenticator/);
    await page.getByRole('button', { name: /Back/ }).first().click(); await page.locator('h1').filter({ hasText: 'Settings' }).waitFor();
  });
  await check('Dark theme renders Settings and Authenticator at 390 without overflow', async () => {
    await page.getByRole('button', { name: /^Dark$/ }).click();
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    await assertNoOverflow(page, 'settings-dark-390'); await shot(page, '06-settings-dark-390.png');
    await tab(page, 'Authenticator'); await assertNoOverflow(page, 'auth-dark-390'); await shot(page, '07-authenticator-dark-390.png');
    await tab(page, 'Settings'); await page.getByRole('button', { name: /^System$/ }).click();
  });
  await check('Simplified Chinese + large text fits 360 and translates formal interface', async () => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'Large', exact: true }).click();
    await page.locator('select.select-input').selectOption('zh-CN');
    await page.waitForTimeout(120);
    await assertNoOverflow(page, 'settings-zh-large-360'); await assertNames(page, 'settings-zh-large-360'); await shot(page, '08-settings-chinese-large-360.png');
    assert.match(await page.locator('body').innerText(), /预览界面/);
    await tab(page, '身份验证器'); await assertNoOverflow(page, 'auth-zh-large-360'); await shot(page, '09-authenticator-chinese-large-360.png');
    await tab(page, '设置');
  });
  await check('Bahasa Melayu + large text fits 360 and translates formal interface', async () => {
    await page.locator('select.select-input').selectOption('ms');
    await page.waitForTimeout(120);
    await assertNoOverflow(page, 'settings-ms-large-360'); await assertNames(page, 'settings-ms-large-360'); await shot(page, '10-settings-malay-large-360.png');
    assert.match(await page.locator('body').innerText(), /Antara muka pratonton/);
  });
  await check('Narrow 320 viewport and 1024 wide settings do not overflow', async () => {
    await page.setViewportSize({ width: 320, height: 700 }); await assertNoOverflow(page, 'settings-320'); await shot(page, '11-settings-narrow-320.png');
    await page.setViewportSize({ width: 1024, height: 768 }); await assertNoOverflow(page, 'settings-1024');
  });
} finally {
  await first.context.close();
}

const offlineResult = await (async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await context.newPage();
  p.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  p.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  try {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.evaluate(async () => { if (navigator.serviceWorker) await navigator.serviceWorker.ready; });
    const swReady = await p.evaluate(async () => { if (!('serviceWorker' in navigator)) return false; await navigator.serviceWorker.ready; return true; });
    assert.equal(swReady, true, 'service worker should register');
    await p.reload({ waitUntil: 'networkidle' });
    await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => Boolean(navigator.serviceWorker.controller)), true, 'service worker should control the page after one online reload');
    await context.setOffline(true);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.locator('h1').waitFor({ timeout: 12000 });
    const text = await p.locator('body').innerText();
    assert.match(text, /Preview interface/);
    assert.match(text, /No accounts connected yet/);
    return 'PWA manifest/icons valid and app reloads offline from service-worker cache';
  } finally {
    await context.setOffline(false);
    await context.close();
  }
})();
await check('PWA offline reload', async () => { await offlineResult; });
await browser.close();
const report = { generatedAt: new Date().toISOString(), base: BASE, passed: results.filter((r) => r.ok).length, total: results.length, results, consoleErrors: errors };
fs.writeFileSync(path.join(RESULTS, 'responsive-results.json'), JSON.stringify(report, null, 2));
console.log(`SUMMARY ${report.passed}/${report.total} passed; runtime errors=${errors.length}`);
if (errors.length) console.log(errors.slice(0, 6).join('\n'));
process.exitCode = report.passed === report.total && errors.length === 0 ? 0 : 1;
