// Renders the web build on many phone and tablet sizes, walks the main flows,
// saves screenshots and fails if anything overflows or key controls fall off screen.
// Usage: node tools/screen-test.mjs <baseUrl> <outDir>   (needs puppeteer-core + @sparticuz/chromium)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(process.env.SHOT_TOOLS ? path.join(process.env.SHOT_TOOLS, 'x.js') : import.meta.url);
// In CI we use the full `puppeteer` package (it ships its own Chrome); locally a bundled Chromium also works.
let puppeteer, launchOpts;
try {
  const chromiumMod = require('@sparticuz/chromium');
  const chromium = chromiumMod.default ?? chromiumMod;
  puppeteer = require('puppeteer-core');
  launchOpts = { args: chromium.args, executablePath: await chromium.executablePath() };
} catch {
  puppeteer = require('puppeteer');
  launchOpts = { args: ['--no-sandbox'] };
}

const base = process.argv[2] ?? 'http://127.0.0.1:8099';
const out = process.argv[3] ?? 'screens-out';
fs.mkdirSync(out, { recursive: true });

export const DEVICES = [
  { name: 'iphone-se', w: 375, h: 667, dpr: 2, mobile: true },
  { name: 'iphone-13-mini', w: 375, h: 812, dpr: 3, mobile: true },
  { name: 'iphone-15', w: 393, h: 852, dpr: 3, mobile: true },
  { name: 'iphone-15-pro-max', w: 430, h: 932, dpr: 3, mobile: true },
  { name: 'android-small', w: 360, h: 640, dpr: 2, mobile: true },
  { name: 'galaxy-s', w: 360, h: 800, dpr: 3, mobile: true },
  { name: 'pixel-7', w: 412, h: 915, dpr: 2.625, mobile: true },
  { name: 'fold-cover', w: 320, h: 720, dpr: 3, mobile: true },
  { name: 'ipad-mini', w: 744, h: 1133, dpr: 2, mobile: true },
  { name: 'ipad-pro-13', w: 1024, h: 1366, dpr: 2, mobile: true },
  { name: 'ipad-landscape', w: 1366, h: 1024, dpr: 1, mobile: true },
];

const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const problems = [];

const browser = await puppeteer.launch({ ...launchOpts, headless: true, protocolTimeout: 60000 });

async function check(page, dev, step) {
  const r = await page.evaluate(() => {
    const W = window.innerWidth, H = window.innerHeight;
    const issues = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > W + 1) issues.push(`page wider than screen (${doc.scrollWidth} > ${W})`);
    for (const id of ['start', 'give-up', 'paywall-buy', 'onboarding-next', 'tab-focus', 'tab-journal', 'reward-done']) {
      const el = document.querySelector(`[data-testid="${id}"]`);
      if (!el) continue;
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      // paywall/onboarding scroll, so only check horizontal fit there
      const scrolls = id === 'paywall-buy' || id === 'onboarding-next' || id === 'reward-done';
      if (b.left < -1 || b.right > W + 1) issues.push(`${id} cut off horizontally`);
      if (!scrolls && (b.top < 0 || b.bottom > H + 1)) issues.push(`${id} off screen vertically (${Math.round(b.top)}-${Math.round(b.bottom)} of ${H})`);
      if (b.height < 36) issues.push(`${id} tap target too small (${Math.round(b.height)}px)`);
    }
    // text that spills out of its box sideways
    for (const el of document.querySelectorAll('div[dir="auto"]')) {
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'hidden' && el.clientWidth > 0) {
        const t = (el.textContent || '').slice(0, 40);
        if (t.trim()) issues.push(`text overflow: "${t}"`);
      }
    }
    // overlap: the hedgehog must not sit under the control panel
    const hog = document.querySelector('[data-testid="hedgehog"]');
    const start = document.querySelector('[data-testid="start"]') || document.querySelector('[data-testid="clock"]');
    if (hog && start) {
      const a = hog.getBoundingClientRect(), b = start.getBoundingClientRect();
      if (a.bottom - a.height * 0.25 > b.top) issues.push('hedgehog overlaps the timer panel');
      if (a.top < 40) issues.push('hedgehog overlaps the top bar');
    }
    return issues;
  });
  for (const i of r) problems.push(`${dev.name} / ${step}: ${i}`);
}

const shot = (page, dev, step) => page.screenshot({ path: path.join(out, `${dev.name}__${step}.png`) });
const click = async (page, id) => {
  if (process.env.DEBUG) console.log('  click', id);
  await page.waitForSelector(`[data-testid="${id}"]`, { timeout: 8000 });
  await page.click(`[data-testid="${id}"]`);
  await new Promise((r) => setTimeout(r, 450));
};

for (const dev of DEVICES) {
  if (only && !only.includes(dev.name)) continue;
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewport({ width: dev.w, height: dev.h, deviceScaleFactor: Number(process.env.DPR ?? 1), isMobile: dev.mobile, hasTouch: true });
  await page.evaluateOnNewDocument(() => {
    const realNow = Date.now.bind(Date);
    window.__offset = 0;
    Date.now = () => realNow() + window.__offset;
  });
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-testid="onboarding"]', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 600));
  await shot(page, dev, '01-onboarding'); await check(page, dev, 'onboarding');
  for (let i = 0; i < 3; i++) await click(page, 'onboarding-next');
  await shot(page, dev, '02-name-goal'); await check(page, dev, 'name-goal');
  await click(page, 'goal-90');
  await click(page, 'onboarding-next');
  await page.waitForSelector('[data-testid="paywall"]');
  await shot(page, dev, '03-paywall'); await check(page, dev, 'paywall');
  await click(page, 'paywall-close');
  await page.waitForSelector('[data-testid="focus-screen"]');
  await new Promise((r) => setTimeout(r, 900));
  await shot(page, dev, '04-focus-idle'); await check(page, dev, 'focus-idle');
  await click(page, 'preset-25');
  await click(page, 'start');
  await new Promise((r) => setTimeout(r, 1200));
  await shot(page, dev, '05-focus-running'); await check(page, dev, 'focus-running');
  await page.evaluate(() => (window.__offset = 26 * 60_000));
  await page.waitForSelector('[data-testid="reward-sheet"]', { timeout: 6000 });
  await new Promise((r) => setTimeout(r, 700));
  await shot(page, dev, '06-reward'); await check(page, dev, 'reward');
  await click(page, 'reward-done');
  // give-up path
  await click(page, 'start');
  await click(page, 'give-up');
  await click(page, 'confirm-give-up');
  await page.waitForSelector('[data-testid="reward-sheet"]');
  await new Promise((r) => setTimeout(r, 500));
  await shot(page, dev, '07-gave-up'); await check(page, dev, 'gave-up');
  await click(page, 'reward-done');
  for (const [tab, name] of [['basket', '08-basket'], ['shop', '09-shop'], ['journal', '10-journal']]) {
    await click(page, `tab-${tab}`);
    await new Promise((r) => setTimeout(r, 500));
    await shot(page, dev, name); await check(page, dev, tab);
  }
  await click(page, 'shop-tab-scenes').catch(() => {});
  await click(page, 'tab-shop');
  await click(page, 'shop-tab-scenes');
  await shot(page, dev, '11-shop-scenes');
  await click(page, 'tab-focus');
  await click(page, 'open-settings');
  await shot(page, dev, '12-settings'); await check(page, dev, 'settings');
  await click(page, 'settings-pro');
  await click(page, 'plan-lifetime');
  await click(page, 'paywall-buy');
  await new Promise((r) => setTimeout(r, 1400));
  await page.waitForSelector('[data-testid="settings-screen"]', { timeout: 6000 });
  await click(page, 'settings-close');
  await click(page, 'tab-shop');
  await click(page, 'shop-item-starry');
  await click(page, 'tab-focus');
  await new Promise((r) => setTimeout(r, 600));
  await shot(page, dev, '13-pro-focus'); await check(page, dev, 'pro-focus');
  const real = errors.filter((e) => !/favicon|DevTools|Download the React DevTools/i.test(e));
  for (const e of real) problems.push(`${dev.name}: console error: ${e.slice(0, 200)}`);
  console.log(`ok ${dev.name}`);
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(out, 'report.txt'), problems.length ? problems.join('\n') : 'No layout problems found.');
console.log(problems.length ? `PROBLEMS (${problems.length}):\n` + problems.join('\n') : 'ALL SCREENS OK');
process.exit(problems.length ? 1 : 0);
