import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const svg = fs.readFileSync(path.join(root, 'public/icons/icon.svg'), 'utf8');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: chrome, headless: true });
async function render(name, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>html,body{margin:0;width:100%;height:100%;background:transparent}svg{display:block;width:100%;height:100%}</style>${svg}`);
  await page.screenshot({ path: path.join(root, 'public/icons', name), omitBackground: true });
  await page.close();
}
await render('icon-192.png', 192);
await render('icon-512.png', 512);
await render('apple-touch-icon.png', 180);
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#061b33"/>${svg.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="GYAuth Pulse">','').replace('</svg>','')}</svg>`;
const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
await page.setContent(`<!doctype html><style>html,body{margin:0;background:#061b33}svg{display:block;width:100%;height:100%}</style>${maskable}`);
await page.screenshot({ path: path.join(root, 'public/icons/maskable-512.png') });
await page.close();
await browser.close();
// Brand source is kept beside the project for reuse by docs and native builds.
fs.copyFileSync(path.join(root, 'public/icons/icon.svg'), path.join(root, 'brand/app-icon.svg'));
console.log('Rendered icons:', ['icon-192.png','icon-512.png','apple-touch-icon.png','maskable-512.png'].join(', '));
