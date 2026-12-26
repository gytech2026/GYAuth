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
    try { const response = await fetch(BASE); if (response.ok) return; } catch { /* start preview below */ }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  previewProcess = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'preview'], { stdio: 'ignore', shell: process.platform === 'win32' });
  for (let i = 0; i < 40; i += 1) {
    try { const response = await fetch(BASE); if (response.ok) return; } catch { /* wait */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Could not start preview at ${BASE}`);
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];
const errors = [];
async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log('PASS', name);
  } catch (error) {
    results.push({ name, ok: false, error: String(error?.message || error) });
    console.log('FAIL', name, '—', String(error?.message || error).split('\n')[0]);
  }
}
async function freshContext(options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE }).catch(() => {});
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
  await page.locator('h1').filter({ hasText: 'Authenticator' }).waitFor({ state: 'visible', timeout: 5000 });
}
async function goTab(page, name) {
  await page.locator('.bottom-nav').getByRole('button', { name: new RegExp(name) }).click();
  await page.waitForTimeout(180);
}
const card = (page, title) => page.locator('.account-card').filter({ hasText: title });
const requestCard = (page, title) => page.locator('.request-card').filter({ hasText: title });
const bodyText = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const sheet = (page) => page.locator('.pulse-sheet').last();
async function closeSheet(page) { await page.locator('.pulse-sheet-head .icon-button').last().click(); await page.locator('.pulse-sheet').waitFor({ state: 'detached' }); }
async function assertA11yNames(page, label) {
  const missing = await page.evaluate(() => {
    const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
    const result = [];
    for (const el of document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea')) {
      if (!visible(el)) continue;
      const labelled = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')
        || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) || el.closest('label');
      const text = (el.textContent || '').trim();
      if (!labelled && !text) result.push(`${el.tagName.toLowerCase()}[${el.getAttribute('type') || ''}] ${el.className}`);
    }
    return result;
  });
  assert.deepEqual(missing, [], `${label}: interactive controls missing accessible names: ${missing.join(', ')}`);
}

try {
  await ensureServer();

  // ── Welcome, first-launch, language and guide ─────────────────────────────
  {
    const { context, page } = await freshContext();
    await page.addInitScript(() => {
      window.__permissionCalls = 0;
      if (navigator.mediaDevices?.getUserMedia) {
        const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
        navigator.mediaDevices.getUserMedia = (...args) => { window.__permissionCalls += 1; return original(...args); };
      }
      if ('Notification' in window) Notification.requestPermission = () => { window.__permissionCalls += 1; return Promise.resolve('denied'); };
      if (navigator.geolocation) navigator.geolocation.getCurrentPosition = (...args) => { window.__permissionCalls += 1; args[1]?.({ code: 1, message: 'demo blocked' }); };
    });
    await step('first launch shows branded splash then Demo welcome with official/third-party distinction', async () => {
      await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      assert.match(await page.locator('.splash-screen').innerText(), /GYAuth Pulse[\s\S]*Demo/i);
      await page.getByRole('button', { name: 'Start demo' }).waitFor({ state: 'visible', timeout: 12000 });
      const text = await bodyText(page);
      assert.match(text, /Official recommendation/i);
      assert.match(text, /Google Authenticator, Microsoft Authenticator/);
      assert.match(text, /not a live authenticator/i);
      assert.ok(await page.locator('.demo-pill').count() > 0);
      await assertA11yNames(page, 'welcome');
    });
    await step('welcome language selector switches English → 简体中文 → Bahasa Melayu → English', async () => {
      const select = page.locator('.welcome-language select');
      await select.selectOption('zh-CN');
      assert.ok((await bodyText(page)).includes('你的身份，尽在掌中。'));
      assert.ok((await bodyText(page)).includes('开始演示'));
      await select.selectOption('ms');
      assert.ok((await bodyText(page)).includes('Identiti anda, di hujung jari.'));
      assert.ok((await bodyText(page)).includes('Mulakan demo'));
      await select.selectOption('en');
      assert.ok((await bodyText(page)).includes('Your identity, in your hand.'));
    });
    await step('welcome setup guide opens Help with five visual steps and other-TOTP comparison', async () => {
      await page.getByRole('button', { name: 'View setup guide' }).click();
      await page.locator('h1').filter({ hasText: 'Help & About' }).waitFor();
      assert.equal(await page.locator('.guide-steps li').count(), 5);
      assert.ok((await bodyText(page)).includes('gyauth.great-site.net'));
      await page.locator('.help-tabs').getByRole('button', { name: 'Other apps' }).click();
      const text = await bodyText(page);
      assert.match(text, /Google Authenticator/);
      assert.match(text, /Microsoft Authenticator/);
      assert.match(text, /Other compatible TOTP apps/);
      assert.match(text, /recommendation, never a requirement/i);
      await page.getByRole('button', { name: 'Back to welcome' }).first().click();
      await page.getByRole('button', { name: 'Start demo' }).waitFor();
    });
    await step('Start demo enters Authenticator and no camera/notification/geolocation permission is requested', async () => {
      await page.getByRole('button', { name: 'Start demo' }).click();
      await page.locator('h1').filter({ hasText: 'Authenticator' }).waitFor();
      assert.equal(await page.locator('.account-card').count(), 4);
      assert.equal(await page.evaluate(() => window.__permissionCalls), 0);
    });
    await context.close();
  }

  // ── Authenticator interactions ────────────────────────────────────────────
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await step('Authenticator shows six-digit demo codes, countdown and copy with clipboard feedback', async () => {
      assert.equal(await page.locator('.account-card').count(), 4);
      const codeText = (await card(page, 'Alder Workspace').locator('.otp-code').innerText()).trim();
      assert.match(codeText, /^\d{3} \d{3}$/);
      const seconds = Number((await page.locator('.countdown-ring span').first().innerText()).trim());
      assert.ok(seconds >= 1 && seconds <= 30);
      const digits = codeText.replace(/\s/g, '');
      await page.getByRole('button', { name: 'Copy demo code for Alder Workspace' }).click();
      await page.locator('.pulse-toast.is-visible').filter({ hasText: 'Demo code copied' }).waitFor();
      const clip = await page.evaluate(() => navigator.clipboard.readText());
      assert.equal(clip, digits);
      assert.equal((await card(page, 'Alder Workspace').locator('.button-copy').innerText()).trim().replace(/\s+/g, ' '), 'Copied');
      await assertA11yNames(page, 'authenticator');
    });
    await step('search, no-results and clear-search states work', async () => {
      const search = page.getByRole('searchbox', { name: 'Search demo accounts' });
      await search.fill('orbit');
      assert.equal(await page.locator('.account-card').count(), 1);
      assert.match(await page.locator('.account-card').innerText(), /Orbit Cloud/);
      await search.fill('zzzz');
      await page.getByRole('heading', { name: 'No matches' }).waitFor();
      await page.getByRole('button', { name: 'Clear search' }).click();
      assert.equal(await page.locator('.account-card').count(), 4);
    });
    await step('favorite toggle and sorting work', async () => {
      const star = page.getByRole('button', { name: 'Add Northstar Mail to favorites' });
      await star.click();
      assert.equal(await page.getByRole('button', { name: 'Remove Northstar Mail from favorites' }).getAttribute('aria-pressed'), 'true');
      const sort = page.getByRole('combobox', { name: 'Sort demo accounts' });
      await sort.selectOption('name');
      assert.deepEqual((await page.locator('.account-card h2').allInnerTexts()).map((s) => s.trim()), ['Alder Workspace', 'Lumen Notes', 'Northstar Mail', 'Orbit Cloud']);
      await sort.selectOption('favorites');
      assert.equal((await page.locator('.account-card h2').first().innerText()).trim(), 'Alder Workspace');
      await sort.selectOption('recent');
      assert.equal((await page.locator('.account-card h2').first().innerText()).trim(), 'Alder Workspace');
    });
    await step('manual add only accepts the built-in sample; read-only placeholder key; duplicate blocked', async () => {
      await page.getByRole('button', { name: 'Add demo account' }).click();
      await sheet(page).getByRole('tab', { name: 'Enter demo details' }).click();
      await sheet(page).getByRole('combobox', { name: 'Built-in sample service' }).selectOption('harbor');
      const keyField = sheet(page).getByLabel('Demo key (read-only placeholder)');
      assert.equal(await keyField.inputValue(), 'DEMO-HRB-R-5T1S');
      assert.equal(await keyField.getAttribute('readonly'), '');
      await sheet(page).getByRole('button', { name: 'Add this built-in sample' }).click();
      await page.locator('.pulse-toast.is-visible').filter({ hasText: 'Harbor Design added' }).waitFor();
      assert.equal(await page.locator('.account-card').count(), 5);
      await page.getByRole('button', { name: 'Add demo account' }).click();
      await sheet(page).getByRole('tab', { name: 'Enter demo details' }).click();
      await sheet(page).getByRole('combobox', { name: 'Built-in sample service' }).selectOption('lumen');
      await sheet(page).locator('.inline-error').waitFor();
      assert.equal(await sheet(page).getByRole('button', { name: 'Add this built-in sample' }).isDisabled(), true);
      await closeSheet(page);
    });
    await step('rename and delete confirmation update only local demo accounts', async () => {
      await page.getByRole('button', { name: 'More actions for Harbor Design' }).click();
      await sheet(page).getByRole('button', { name: /Rename/ }).click();
      const input = sheet(page).getByLabel('Account label');
      await input.fill('Client work');
      await sheet(page).getByRole('button', { name: 'Save' }).click();
      assert.ok((await card(page, 'Harbor Design').innerText()).includes('Client work'));
      await page.getByRole('button', { name: 'More actions for Harbor Design' }).click();
      await sheet(page).getByRole('button', { name: /Remove/ }).click();
      await sheet(page).getByRole('button', { name: 'Remove demo account' }).click();
      await page.locator('.pulse-toast.is-visible').filter({ hasText: 'Demo account removed' }).waitFor();
      assert.equal(await page.locator('.account-card').count(), 4);
    });
    await step('built-in QR scan simulation adds the sample back without opening a camera', async () => {
      await page.getByRole('button', { name: 'Add demo account' }).click();
      await sheet(page).locator('.scan-frame').waitFor();
      assert.match(await sheet(page).innerText(), /Camera access is off/);
      await sheet(page).getByRole('button', { name: 'Simulate scanning Harbor Design' }).click();
      assert.equal(await page.locator('.account-card').count(), 5);
      await page.locator('.pulse-toast.is-visible').filter({ hasText: 'Harbor Design added' }).waitFor();
    });
    await step('Authentication empty state appears when all demo accounts are removed', async () => {
      // Exercise the actual delete flow for each account (last-in becomes empty state).
      while (await page.locator('.account-card').count()) {
        const countBefore = await page.locator('.account-card').count();
        await page.locator('.account-card .account-tools .icon-button').last().click();
        await sheet(page).getByRole('button', { name: /Remove/ }).click();
        await sheet(page).getByRole('button', { name: 'Remove demo account' }).click();
        await page.waitForTimeout(80);
        assert.equal(await page.locator('.account-card').count(), countBefore - 1);
      }
      await page.getByRole('heading', { name: 'No demo accounts yet' }).waitFor();
      await page.getByRole('button', { name: 'Add a sample account' }).click();
      await sheet(page).getByRole('tab', { name: 'Enter demo details' }).click();
      await sheet(page).getByRole('combobox', { name: 'Built-in sample service' }).selectOption('alder');
      await sheet(page).getByRole('button', { name: 'Add this built-in sample' }).click();
      assert.equal(await page.locator('.account-card').count(), 1);
    });
    await context.close();
  }

  // ── Scan to Sign In: separate entry, permission, samples, explicit approval ─
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await step('Scan to Sign In is a distinct Authenticator entry with first-use camera explanation and denial/settings path', async () => {
      await page.getByRole('button', { name: /Scan to Sign In/ }).click();
      await page.getByRole('heading', { name: 'Use camera to scan a sign-in code?' }).waitFor();
      const permission = await bodyText(page);
      assert.match(permission, /simulated scanner and never opens your real camera/);
      assert.equal(await page.getByRole('button', { name: 'Approve sign in' }).count(), 0);
      await page.getByRole('button', { name: 'Don’t allow' }).click();
      await page.getByRole('heading', { name: 'Camera access is off' }).waitFor();
      await page.getByRole('button', { name: 'Open settings' }).click();
      await page.getByRole('heading', { name: 'Camera settings (demo)' }).waitFor();
      await page.getByRole('button', { name: 'Allow camera for demo' }).click();
      await page.getByRole('heading', { name: 'Scan a sign-in QR code' }).waitFor();
      assert.equal(await page.locator('.signin-sample').count(), 4);
      await assertA11yNames(page, 'scan scanner');
    });
    await step('invalid, expired and already-used sign-in QR samples show clear messages and can rescan', async () => {
      for (const [sample, heading] of [['Invalid code', 'Not a GYAuth sign-in code'], ['Expired code', 'QR code expired'], ['Already used code', 'Already handled']]) {
        await page.getByRole('button', { name: `Scan demo sample: ${sample}` }).click();
        await page.getByRole('heading', { name: heading }).waitFor();
        await page.getByRole('button', { name: 'Scan another code' }).click();
        await page.getByRole('heading', { name: 'Scan a sign-in QR code' }).waitFor();
      }
    });
    await step('valid QR shows a separate confirm page with target service, browser, device and time; scanning never auto-approves', async () => {
      await page.getByRole('button', { name: 'Scan demo sample: Valid sign-in code' }).click();
      await page.getByRole('heading', { name: 'Confirm sign-in' }).waitFor();
      const confirm = await bodyText(page);
      assert.match(confirm, /Alder Workspace/);
      assert.match(confirm, /MacBook Air/);
      assert.match(confirm, /Chrome 132 on macOS/);
      assert.match(confirm, /Kuala Lumpur, Malaysia/);
      assert.match(confirm, /Approve sign in/);
      assert.match(confirm, /Reject/);
      // Still on the confirmation page until an explicit button click.
      assert.equal(await page.getByRole('heading', { name: 'Sign-in approved' }).count(), 0);
      assert.equal(await page.getByRole('heading', { name: 'Scan a sign-in QR code' }).count(), 0);
      await page.getByRole('button', { name: 'Approve sign in' }).click();
      await page.getByRole('heading', { name: 'Sign-in approved' }).waitFor();
      assert.match(await bodyText(page), /No real login was performed/);
      await page.getByRole('button', { name: 'View activity' }).click();
      await page.locator('h1').filter({ hasText: 'Activity' }).waitFor();
      const activity = await bodyText(page);
      assert.match(activity, /Alder Workspace/);
      assert.match(activity, /MacBook Air/);
      assert.match(activity, /Approved/);
    });
    await step('a previously processed sign-in QR is rejected as already handled after approval', async () => {
      await goTab(page, 'Authenticator');
      await page.getByRole('button', { name: /Scan to Sign In/ }).click();
      await page.getByRole('button', { name: 'Continue to demo scanner' }).click();
      await page.getByRole('button', { name: 'Scan demo sample: Valid sign-in code' }).click();
      await page.getByRole('heading', { name: 'Already handled' }).waitFor();
      assert.match(await bodyText(page), /already handled \(Approved\)/i);
    });
    await context.close();
  }
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await step('Reject on scan confirm records a denied result in Activity without approving', async () => {
      await page.getByRole('button', { name: /Scan to Sign In/ }).click();
      await page.getByRole('button', { name: 'Continue to demo scanner' }).click();
      await page.getByRole('button', { name: 'Scan demo sample: Valid sign-in code' }).click();
      await page.getByRole('button', { name: 'Reject' }).click();
      await page.getByRole('heading', { name: 'Sign-in rejected' }).waitFor();
      await page.getByRole('button', { name: 'View activity' }).click();
      await page.locator('h1').filter({ hasText: 'Activity' }).waitFor();
      const activity = await bodyText(page);
      assert.match(activity, /Alder Workspace/);
      assert.match(activity, /MacBook Air/);
      assert.match(activity, /Denied/);
    });
    await context.close();
  }

  // ── Requests: notification entry, deny, expiry, empty pending ─────────────
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await goTab(page, 'Requests');
    await step('Requests has pending/processed tabs, details and notification entry into detail', async () => {
      assert.equal(await page.locator('.request-card').count(), 2);
      await page.getByRole('button', { name: /Open simulated notifications/ }).click();
      await sheet(page).getByRole('heading', { name: 'Notifications' }).waitFor();
      assert.match(await sheet(page).innerText(), /Sign-in requested/);
      await sheet(page).getByRole('button', { name: /Sign-in requested.*Alder Workspace/s }).click();
      await page.locator('h1').filter({ hasText: 'Alder Workspace' }).waitFor();
      const text = await bodyText(page);
      assert.match(text, /number matching/i);
      assert.ok(await page.locator('.match-number').innerText() === '47');
      assert.match(text, /Windows desktop/);
      assert.match(text, /Chrome 132 on Windows 11/);
      assert.match(text, /Kuala Lumpur, Malaysia \(approximate\)/);
      await assertA11yNames(page, 'request detail');
    });
    await step('Deny asks for a reason, shows unknown-request explanation and an account-settings entry', async () => {
      await page.getByRole('button', { name: 'Deny request' }).click();
      await sheet(page).getByRole('radio', { name: /recognise this device/ }).check();
      await sheet(page).getByRole('button', { name: 'Deny demo request' }).click();
      await page.getByRole('heading', { name: /Good call — request denied/ }).waitFor();
      const text = await bodyText(page);
      assert.match(text, /I don’t recognise this device/);
      assert.match(text, /Nothing on your real account changed/);
      const link = page.getByRole('link', { name: /Account security settings/ });
      assert.equal(await link.getAttribute('href'), 'https://gyauth.great-site.net/account/security');
      assert.equal(await link.getAttribute('target'), '_blank');
      assert.equal(await page.getByRole('button', { name: 'Approve request' }).count(), 0);
      await page.locator('.back-button').click();
      await page.getByRole('tab', { name: /Processed/ }).waitFor();
      assert.match(await page.locator('.request-card').filter({ hasText: 'Alder Workspace' }).innerText(), /Denied/);
    });
    await step('simulate expiry moves the last pending request to processed and pending shows empty state', async () => {
      await page.getByRole('tab', { name: /Pending/ }).click();
      assert.equal(await page.locator('.request-card').count(), 1);
      await page.locator('.request-card').click();
      await page.getByRole('button', { name: 'Let this request expire (demo)' }).click();
      await page.getByRole('heading', { name: 'This request expired' }).waitFor();
      assert.match(await bodyText(page), /Nothing was approved/);
      await page.locator('.back-button').click();
      await page.getByRole('tab', { name: /Pending/ }).click();
      await page.getByRole('heading', { name: 'You’re all caught up' }).waitFor();
    });
    await context.close();
  }

  // ── Requests: approve confirmation and duplicate protection ───────────────
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await goTab(page, 'Requests');
    await step('Approve opens a clear demo confirmation; approving moves to processed with outcome', async () => {
      await requestCard(page, 'Alder Workspace').click();
      await page.getByRole('button', { name: 'Approve request' }).click();
      const dialogText = await sheet(page).innerText();
      assert.match(dialogText, /Approve this demo request\?/);
      assert.match(dialogText, /No real login session will be approved/);
      await sheet(page).getByRole('button', { name: 'Approve demo request' }).click();
      await page.getByRole('heading', { name: 'You approved this request' }).waitFor();
      assert.equal(await page.getByRole('button', { name: 'Approve request' }).count(), 0);
      await page.locator('.back-button').click();
      await page.getByRole('tab', { name: /Processed/ }).waitFor();
      assert.equal(await page.locator('.request-card').filter({ hasText: 'Alder Workspace' }).count(), 1);
    });
    await context.close();
  }

  // ── Activity ─────────────────────────────────────────────────────────────
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await goTab(page, 'Activity');
    await step('Activity groups by date and filters approved/denied/expired', async () => {
      const initial = await page.locator('.activity-row').count();
      assert.ok(initial >= 4);
      assert.ok(await page.locator('.date-heading').count() >= 2);
      await page.getByRole('button', { name: 'Approved', exact: true }).click();
      assert.ok(await page.locator('.activity-row').count() >= 1);
      assert.equal(await page.locator('.activity-row-denied').count(), 0);
      await page.getByRole('button', { name: 'Denied', exact: true }).click();
      assert.equal(await page.locator('.activity-row').count(), 1);
      await page.locator('.activity-row').click();
      await sheet(page).getByRole('heading', { name: 'Activity details' }).waitFor();
      const detail = await sheet(page).innerText();
      assert.match(detail, /Demo activity only/);
      assert.match(detail, /I don’t recognise this device/);
      await closeSheet(page);
      await page.getByRole('button', { name: 'Expired', exact: true }).click();
      assert.equal(await page.locator('.activity-row').count(), 1);
      await page.getByRole('button', { name: 'All', exact: true }).click();
      assert.equal(await page.locator('.activity-row').count(), initial);
    });
    await context.close();
  }

  // ── Settings, devices, help, reset & replay ───────────────────────────────
  {
    const { context, page } = await freshContext();
    await enterDemo(page);
    await goTab(page, 'Settings');
    await step('theme switches light/dark/system; language changes immediately', async () => {
      await page.getByRole('button', { name: 'Dark', exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      await page.getByRole('button', { name: 'Light', exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
      await page.locator('.settings-card select').selectOption('zh-CN');
      assert.equal(await page.locator('h1').innerText(), '设置');
      assert.ok((await bodyText(page)).includes('主题'));
      await page.locator('html').evaluate((el) => { el.dataset.theme = el.dataset.theme; });
      await page.locator('.settings-card select').selectOption('ms');
      assert.equal(await page.locator('h1').innerText(), 'Tetapan');
      await page.locator('.settings-card select').selectOption('en');
      assert.equal(await page.locator('h1').innerText(), 'Settings');
      await page.getByRole('button', { name: 'System', exact: true }).click();
    });
    await step('accessibility preferences: reduce motion and large text persist in document state', async () => {
      const motion = page.getByRole('switch', { name: 'Reduce motion' });
      await motion.click();
      assert.equal(await motion.getAttribute('aria-checked'), 'true');
      assert.equal(await page.locator('html').getAttribute('data-reduce-motion'), 'true');
      await page.getByRole('button', { name: 'Large', exact: true }).click();
      assert.equal(await page.locator('html').getAttribute('data-text-size'), 'large');
      await page.getByRole('button', { name: 'Default', exact: true }).click();
      await motion.click();
    });
    await step('notification demo preference saves locally and offline preview shows the banner', async () => {
      const security = page.getByRole('switch', { name: 'Security activity' });
      await security.click();
      assert.equal(await security.getAttribute('aria-checked'), 'true');
      await page.locator('.pulse-toast.is-visible').filter({ hasText: 'Demo notification preference saved' }).waitFor();
      const offline = page.getByRole('switch', { name: 'Offline preview' });
      await offline.click();
      await page.locator('.offline-banner').waitFor();
      assert.match(await page.locator('.offline-banner').innerText(), /Offline preview/);
      await offline.click();
      assert.equal(await page.locator('.offline-banner').count(), 0);
    });
    await step('Demo lab scenarios drive real loading, error, empty and recovery states', async () => {
      await page.getByRole('button', { name: 'Load error', exact: true }).click();
      await goTab(page, 'Activity');
      await page.getByRole('heading', { name: 'Couldn’t load demo activity' }).waitFor();
      await page.getByRole('button', { name: 'Try again' }).click();
      await page.locator('.activity-row').first().waitFor();
      await goTab(page, 'Settings');
      await page.getByRole('button', { name: 'Loading', exact: true }).click();
      await goTab(page, 'Requests');
      await page.locator('.loading-label').filter({ hasText: 'Loading demo requests' }).waitFor();
      await page.locator('.demo-state-note').getByRole('button', { name: 'Back to normal demo' }).click();
      await page.locator('.request-card').first().waitFor();
      await goTab(page, 'Settings');
      await page.getByRole('button', { name: 'Empty', exact: true }).click();
      await goTab(page, 'Requests');
      await page.getByRole('heading', { name: 'No demo requests' }).waitFor();
      await page.locator('.demo-state-note').getByRole('button', { name: 'Back to normal demo' }).click();
      await page.locator('.request-card').first().waitFor();
      await goTab(page, 'Settings');
      await page.getByRole('button', { name: 'Normal', exact: true }).click();
    });
    await step('Linked devices: detail, rename, remove confirmation; current device cannot be removed', async () => {
      await page.getByRole('button', { name: /Linked devices/ }).click();
      await page.locator('h1').filter({ hasText: 'Linked devices' }).waitFor();
      assert.equal(await page.locator('.device-row').count(), 3);
      await page.locator('.device-row').filter({ hasText: 'Harbor iPad Air' }).click();
      await page.locator('h1').filter({ hasText: 'Harbor iPad Air' }).waitFor();
      await page.getByRole('button', { name: 'Rename device' }).click();
      await sheet(page).getByLabel('Device name').fill('Travel iPad');
      await sheet(page).getByRole('button', { name: 'Save' }).click();
      await page.locator('h1').filter({ hasText: 'Travel iPad' }).waitFor();
      await page.getByRole('button', { name: 'Remove device' }).click();
      assert.match(await sheet(page).innerText(), /removed from this local demo only/i);
      await sheet(page).getByRole('button', { name: 'Remove demo device' }).click();
      await page.locator('.device-row').filter({ hasText: 'Cobalt Pixel 9' }).waitFor();
      assert.equal(await page.locator('.device-row').filter({ hasText: 'Travel iPad' }).count(), 0);
      await page.locator('.device-row').filter({ hasText: 'Cobalt Pixel 9' }).click();
      assert.equal(await page.getByRole('button', { name: 'Remove device' }).isDisabled(), true);
      assert.match(await bodyText(page), /can’t remove the device you’re using/);
      await page.locator('.back-button').click();
      await page.locator('.back-button').click();
      await page.locator('h1').filter({ hasText: 'Settings' }).waitFor();
    });
    await step('Help & About: setup, other authenticators, device help, real link, coming soon, version', async () => {
      await page.getByRole('button', { name: /Help & About/ }).click();
      await page.locator('h1').filter({ hasText: 'Help & About' }).waitFor();
      for (const name of ['Switching phones', 'Lost device', 'Can’t verify']) {
        await page.locator('.help-tabs').getByRole('button', { name }).click();
        assert.ok((await page.locator('.help-content').innerText()).length > 60);
      }
      await page.locator('.help-tabs').getByRole('button', { name: 'Other apps' }).click();
      const other = await page.locator('.help-content').innerText();
      assert.match(other, /Google Authenticator/);
      assert.match(other, /Microsoft Authenticator/);
      assert.match(other, /Other compatible TOTP apps/);
      await page.locator('.help-tabs').getByRole('button', { name: 'About' }).click();
      const about = await page.locator('.help-content').innerText();
      assert.match(about, /not yet available for public download/);
      assert.match(about, /Coming soon/);
      assert.match(about, /1\.0\.0-demo\.1/);
      const site = page.locator('.help-content a.inline-link');
      assert.equal(await site.getAttribute('href'), 'https://gyauth.great-site.net');
      assert.equal(await page.locator('.help-content a[href*="download"], .help-content a[href*="play.google"], .help-content a[href*="apps.apple"]').count(), 0);
      await page.getByRole('button', { name: 'Back to demo' }).first().click();
      await page.locator('h1').filter({ hasText: 'Settings' }).waitFor();
    });
    await step('Privacy, open-source licenses, reset confirmation and replay welcome work', async () => {
      await page.getByRole('button', { name: 'Privacy in this demo' }).click();
      assert.match(await sheet(page).innerText(), /local storage/);
      await closeSheet(page);
      await page.getByRole('button', { name: 'Open-source licenses' }).click();
      assert.match(await sheet(page).innerText(), /MIT License/);
      await closeSheet(page);
      await page.getByRole('button', { name: /Reset demo data/ }).click();
      assert.match(await sheet(page).innerText(), /Nothing outside this demo is affected/);
      await sheet(page).getByRole('button', { name: 'Reset demo data' }).click();
      await page.locator('.pulse-toast.is-visible').filter({ hasText: 'Demo data restored' }).waitFor();
      await page.getByRole('button', { name: 'Replay welcome screen' }).click();
      await page.getByRole('button', { name: 'Start demo' }).waitFor({ state: 'visible', timeout: 12000 });
      assert.ok((await bodyText(page)).includes('Your identity, in your hand.'));
    });
    await context.close();
  }
} finally {
  await browser.close();
  if (previewProcess) previewProcess.kill();
}

const report = { generatedAt: new Date().toISOString(), base: BASE, passed: results.filter((r) => r.ok).length, total: results.length, results, consoleErrors: errors };
fs.writeFileSync(path.join(RESULTS_DIR, 'e2e-results.json'), JSON.stringify(report, null, 2));
console.log(`SUMMARY ${report.passed}/${report.total} passed; runtime errors=${errors.length}`);
if (errors.length) console.log(errors.slice(0, 8).join('\n'));
process.exitCode = report.passed === report.total && errors.length === 0 ? 0 : 1;
