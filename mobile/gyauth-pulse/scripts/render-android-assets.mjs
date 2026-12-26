import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const res = path.join(root, 'android/app/src/main/res');
const svg = fs.readFileSync(path.join(root, 'public/icons/icon.svg'), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
async function png(file, w, h, body, transparent = true) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>html,body{margin:0;width:100%;height:100%;background:${transparent ? 'transparent' : '#061b33'};overflow:hidden}svg{display:block;width:100%;height:100%}</style>${body}`);
  await page.screenshot({ path: file, omitBackground: transparent });
  await page.close();
}
// Remove background rect for adaptive foreground over a solid brand color.
const foregroundSvg = svg.replace(/<rect width="512" height="512" rx="116" fill="url\(#pulse-bg\)"\/>/, '');
const fgData = 'data:image/svg+xml;base64,' + Buffer.from(foregroundSvg).toString('base64');
for (const [density, scale] of Object.entries(densities)) {
  const dir = path.join(res, `mipmap-${density}`);
  const legacy = Math.round(48 * scale);
  await png(path.join(dir, 'ic_launcher.png'), legacy, legacy, svg);
  await png(path.join(dir, 'ic_launcher.png'), legacy, legacy, svg); // rewritten with rounded source artwork
  const roundPage = await browser.newPage({ viewport: { width: legacy, height: legacy }, deviceScaleFactor: 1 });
  await roundPage.setContent(`<!doctype html><style>html,body{margin:0;width:100%;height:100%;border-radius:50%;overflow:hidden}svg{display:block;width:100%;height:100%}</style>${svg}`);
  await roundPage.screenshot({ path: path.join(dir, 'ic_launcher_round.png'), omitBackground: true });
  await roundPage.close();
  const adaptiveFg = Math.round(108 * scale);
  const inner = Math.round(adaptiveFg * 0.72);
  await png(path.join(dir, 'ic_launcher_foreground.png'), adaptiveFg, adaptiveFg, `<div style="width:100%;height:100%;display:grid;place-items:center"><img src="${fgData}" style="width:${inner}px;height:${inner}px;display:block"></div>`);
}
// Update adaptive background color.
const values = path.join(res, 'values/ic_launcher_background.xml');
let colors = fs.readFileSync(values, 'utf8');
colors = colors.replace(/<color name="ic_launcher_background">[^<]+<\/color>/, '<color name="ic_launcher_background">#071A2B</color>');
fs.writeFileSync(values, colors);
// Replace the Capacitor splash images with a branded dark splash at their existing dimensions.
function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
const splashFiles = [];
for (const name of fs.readdirSync(res)) {
  const dir = path.join(res, name);
  if (!fs.statSync(dir).isDirectory()) continue;
  const file = path.join(dir, 'splash.png');
  if (fs.existsSync(file)) splashFiles.push(file);
}
for (const file of splashFiles) {
  const { w, h } = pngSize(file);
  const iconSize = Math.round(Math.min(w, h) * 0.3);
  const html = `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${Math.max(10, Math.round(h * 0.035))}px;background:radial-gradient(ellipse at 50% 35%,#134c78 0%,#07243e 44%,#03111f 100%);color:#eef9ff;font-family:system-ui,Segoe UI,sans-serif"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:${iconSize}px;height:${iconSize}px;border-radius:24%;box-shadow:0 16px 34px -14px rgba(0,0,0,.65)"><div style="font-size:${Math.round(iconSize * 0.21)}px;font-weight:650;letter-spacing:-.025em">GYAuth Pulse Demo</div></div>`;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>html,body{margin:0;width:100%;height:100%;background:#03111f}</style>${html}`);
  await page.screenshot({ path: file });
  await page.close();
}
await browser.close();
console.log('Rendered launcher/adaptive icons for', Object.keys(densities).join(', '), '; splash files:', splashFiles.length);
