// Captures real app screens from the web build and composes App Store / Google Play images,
// plus the app icon, Android adaptive icon layers, splash and a Play feature graphic.
// Usage: node tools/store-assets.mjs <baseUrl> <outDir> <assetsDir>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(process.env.SHOT_TOOLS ? path.join(process.env.SHOT_TOOLS, 'x.js') : import.meta.url);
let puppeteer, launchOpts;
try {
  const m = require('@sparticuz/chromium');
  const chromium = m.default ?? m;
  puppeteer = require('puppeteer-core');
  launchOpts = { args: chromium.args, executablePath: await chromium.executablePath() };
} catch {
  puppeteer = require('puppeteer');
  launchOpts = { args: ['--no-sandbox'] };
}

const base = process.argv[2] ?? 'http://127.0.0.1:8099';
const out = process.argv[3] ?? 'store-assets';
const assets = process.argv[4] ?? 'assets';
const raw = path.join(out, 'raw');
for (const d of [out, raw]) fs.mkdirSync(d, { recursive: true });

const CAPTIONS = [
  'Focus with a cozy little friend',
  'He naps while you get things done',
  'Finish a session, find a treasure',
  'Fill your Forage Basket',
  'Earn acorns, decorate his nook',
  'Watch your focus streak grow',
];
const BG = ['#F3E7D6', '#26233A', '#F3E7D6', '#E7ECDF', '#F4E6DC', '#E6EBEF'];
const INK = ['#2A211B', '#F7EEDC', '#2A211B', '#2A211B', '#2A211B', '#2A211B'];

const TARGETS = [
  { name: 'ios-6.9in', w: 440, h: 956, dpr: 3 }, // 1320 x 2868
  { name: 'ios-ipad-13in', w: 1032, h: 1376, dpr: 2 }, // 2064 x 2752
  { name: 'android-phone', w: 360, h: 720, dpr: 3 }, // 1080 x 2160
  { name: 'android-tablet-10in', w: 800, h: 1280, dpr: 2 }, // 1600 x 2560
];

const DAY = 86_400_000;
function seed(now) {
  const h = [];
  const finds = ['acorn', 'berry', 'oak-leaf', 'mushroom', 'feather', 'clover', 'daisy', 'snail-shell', 'pinecone', 'sea-glass', 'maple-leaf', 'pebble'];
  const plan = [[6, [25, 25]], [5, [45]], [4, [25, 25, 25]], [3, [60]], [2, [25, 45]], [1, [90]], [0, [25]]];
  let i = 0;
  for (const [ago, mins] of plan) for (const m of mins) {
    h.push({ id: `s${i}`, minutes: m, completed: true, endedAt: now - ago * DAY - (i % 3) * 3600_000, findId: finds[i % finds.length], label: ['Biology notes', 'Essay draft', 'Reading', 'Design work', 'Spanish', 'Coding'][i % 6] });
    i++;
  }
  const basket = {};
  for (const r of h) basket[r.findId] = (basket[r.findId] ?? 0) + 1;
  basket['four-leaf'] = 1;
  basket['golden-acorn'] = 1;
  return {
    version: 1, onboarded: true, petName: 'Bramble', dailyGoal: 60, acorns: 340,
    owned: { friends: ['bramble', 'clover'], nooks: ['teacup', 'basket'], scenes: ['study', 'lamp'] },
    equipped: { friend: 'bramble', nook: 'teacup', scene: 'study' },
    basket, history: h, lastMinutes: 25,
    settings: { haptics: true, notifications: false, strictMode: false, autoBreak: false, keepAwake: true },
    completedCount: 12, paywallSeenAfterThird: true, reviewAsked: true,
  };
}

const fontFace = (() => {
  const f = (pkg, file) => fs.readFileSync(path.join('node_modules/@expo-google-fonts', pkg, file)).toString('base64');
  return `<style>@font-face{font-family:Fraunces;src:url(data:font/ttf;base64,${f('fraunces', '500Medium/Fraunces_500Medium.ttf')})}@font-face{font-family:Inter;src:url(data:font/ttf;base64,${f('inter', '500Medium/Inter_500Medium.ttf')})}</style>`;
})();
const browser = await puppeteer.launch({ ...launchOpts, headless: true, protocolTimeout: 120000 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function appPage(t, state) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: t.w, height: t.h, deviceScaleFactor: t.dpr, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument((st) => {
    const realNow = Date.now.bind(Date);
    window.__offset = 0;
    Date.now = () => realNow() + window.__offset;
    const realRand = Math.random;
    window.__rand = [];
    Math.random = () => (window.__rand.length ? window.__rand.shift() : realRand());
    if (st) localStorage.setItem('bramble:state:v1', JSON.stringify(st));
  }, state);
  await page.goto(base, { waitUntil: 'networkidle0' });
  return { page, ctx };
}
const click = async (page, id) => {
  await page.waitForSelector(`[data-testid="${id}"]`, { timeout: 10000 });
  await page.click(`[data-testid="${id}"]`);
  await sleep(400);
};

const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`timeout: ${what}`)), ms))]);

/** Each screenshot runs in its own fresh browser context, with a timeout and retries (headless Chrome can stall at 3x). */
async function step(t, i, state, actions) {
  const f = path.join(raw, `${t.name}-${i + 1}.png`);
  if (fs.existsSync(f)) return f;
  for (let attempt = 1; attempt <= 3; attempt++) {
    let ctx;
    try {
      await withTimeout((async () => {
        const r = await appPage(t, state);
        ctx = r.ctx;
        await r.page.waitForSelector('[data-testid="focus-screen"]', { timeout: 15000 });
        await actions(r.page);
        await r.page.screenshot({ path: f });
      })(), 90000, `${t.name} #${i + 1}`);
      await ctx?.close().catch(() => {});
      return f;
    } catch (e) {
      console.log(`retry ${t.name} #${i + 1}: ${e.message}`);
      await ctx?.close().catch(() => {});
    }
  }
  throw new Error(`could not capture ${t.name} #${i + 1}`);
}

async function captureSet(t) {
  const now = Date.now();
  const st = seed(now);
  const night = { ...st, equipped: { friend: 'bramble', nook: 'basket', scene: 'lamp' } };
  const shots = [];
  shots[0] = await step(t, 0, st, async (page) => {
    await click(page, 'add-label');
    await page.type('[data-testid="label-input"]', 'Biology notes');
    await click(page, 'preset-25');
    await click(page, 'start');
    await page.evaluate(() => (window.__offset = 6 * 60_000 + 18_000));
    await sleep(1600);
  });
  shots[1] = await step(t, 1, night, async (page) => {
    await click(page, 'preset-45');
    await click(page, 'start');
    await page.evaluate(() => (window.__offset = 12 * 60_000 + 41_000));
    await sleep(1600);
  });
  shots[2] = await step(t, 2, night, async (page) => {
    await click(page, 'open-settings');
    await click(page, 'settings-pro');
    await click(page, 'plan-lifetime');
    await click(page, 'paywall-buy');
    await sleep(1500);
    await click(page, 'settings-close');
    await click(page, 'preset-25');
    await click(page, 'start');
    await page.evaluate(() => { window.__rand = [0.06, 0.1, 0.99]; window.__offset += 26 * 60_000; });
    await page.waitForSelector('[data-testid="reward-sheet"]');
    await sleep(1200);
  });
  for (const [tab, i] of [['basket', 3], ['shop', 4], ['journal', 5]]) {
    shots[i] = await step(t, i, st, async (page) => {
      await click(page, `tab-${tab}`);
      await sleep(800);
    });
  }
  return shots;
}

async function compose(t, shots) {
  const dir = path.join(out, t.name);
  fs.mkdirSync(dir, { recursive: true });
  const W = t.w * t.dpr, H = t.h * t.dpr;
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  for (let i = 0; i < shots.length; i++) {
    const img = fs.readFileSync(shots[i]).toString('base64');
    const cap = Math.round(W * 0.075);
    const frameW = Math.round(W * 0.8);
    const html = `<!doctype html><html><head>${fontFace}</head><body style="margin:0;width:${W}px;height:${H}px;background:${BG[i]};font-family:Fraunces,serif;overflow:hidden;display:flex;flex-direction:column;align-items:center">
      <div style="margin-top:${Math.round(H * 0.06)}px;width:${Math.round(W * 0.84)}px;text-align:center;color:${INK[i]};font-weight:500;font-size:${cap}px;line-height:1.12;letter-spacing:-1px">${CAPTIONS[i]}</div>
      <div style="margin-top:${Math.round(H * 0.045)}px;width:${frameW}px;border-radius:${Math.round(W * 0.07)}px;overflow:hidden;box-shadow:0 ${Math.round(W * 0.02)}px ${Math.round(W * 0.06)}px rgba(60,35,15,.28);border:${Math.round(W * 0.012)}px solid #fff">
        <img src="data:image/png;base64,${img}" style="display:block;width:100%"/>
      </div></body></html>`;
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(dir, `${i + 1}.png`) });
  }
  await page.close();
}

async function grabSvg(pose) {
  const { page, ctx } = await appPage({ w: 400, h: 800, dpr: 1 }, null);
  await page.waitForSelector('[data-testid="onboarding"]');
  if (pose === 'happy') { await click(page, 'onboarding-next'); await click(page, 'onboarding-next'); }
  const svg = await page.evaluate(() => {
    const el = [...document.querySelectorAll('svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    return el.outerHTML;
  });
  await ctx.close();
  return svg.replace(/width="[^"]*"/, 'width="100%"').replace(/height="[^"]*"/, 'height="100%"');
}

async function render(html, w, h, file, transparent = false) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><head>${fontFace}</head><body style="margin:0;width:${w}px;height:${h}px;${transparent ? 'background:transparent' : ''}">${html}</body></html>`, { waitUntil: 'load' });
  await page.screenshot({ path: file, omitBackground: transparent });
  await page.close();
}

const only = process.env.ONLY;
if (!only || only === 'icons') {
  const awake = await grabSvg('awake');
  const happy = await grabSvg('happy');
  const box = (svg, size, pct, dy = 0) => `<div style="position:absolute;left:${(size * (1 - pct)) / 2}px;top:${(size * (1 - pct)) / 2 + dy}px;width:${size * pct}px;height:${size * pct}px">${svg}</div>`;
  const iconBg = 'background:radial-gradient(circle at 50% 35%,#FFF3DE 0%,#F6E3C6 55%,#EDCFA6 100%)';
  await render(`<div style="position:relative;width:1024px;height:1024px;${iconBg}">${box(awake, 1024, 0.86, 30)}</div>`, 1024, 1024, path.join(assets, 'icon.png'));
  await render(`<div style="position:relative;width:1024px;height:1024px">${box(awake, 1024, 0.6, 20)}</div>`, 1024, 1024, path.join(assets, 'android-icon-foreground.png'), true);
  await render(`<div style="width:1024px;height:1024px;${iconBg}"></div>`, 1024, 1024, path.join(assets, 'android-icon-background.png'));
  await render(`<div style="position:relative;width:1024px;height:1024px;filter:brightness(0)">${box(awake, 1024, 0.6, 20)}</div>`, 1024, 1024, path.join(assets, 'android-icon-monochrome.png'), true);
  await render(`<div style="position:relative;width:1024px;height:1024px">${box(awake, 1024, 0.8)}</div>`, 1024, 1024, path.join(assets, 'splash-icon.png'), true);
  await render(`<div style="position:relative;width:48px;height:48px;${iconBg}">${box(awake, 48, 0.95)}</div>`, 48, 48, path.join(assets, 'favicon.png'));
  fs.mkdirSync(out, { recursive: true });
  await render(`<div style="position:relative;width:512px;height:512px;${iconBg}">${box(awake, 512, 0.86, 15)}</div>`, 512, 512, path.join(out, 'play-icon-512.png'));
  await render(`<div style="position:relative;width:1024px;height:500px;background:linear-gradient(120deg,#F6E3C6,#EDCFA6);overflow:hidden">
      <div style="position:absolute;left:64px;top:130px;width:560px;color:#2A211B"><div style="font-family:Fraunces,serif;font-size:92px;letter-spacing:-2px">Bramble</div><div style="font-family:Inter,sans-serif;font-size:36px;margin-top:8px;color:#6F6359">A cozy hedgehog focus timer</div></div>
      <div style="position:absolute;right:40px;top:30px;width:440px;height:440px">${happy}</div></div>`, 1024, 500, path.join(out, 'play-feature-graphic.png'));
  fs.writeFileSync(path.join(out, 'hedgehog.svg'), awake.replace('width="100%"', 'width="400"').replace('height="100%"', 'height="400"'));
  console.log('icons done');
}
if (!only || only === 'screens') {
  for (const t of TARGETS) {
    const shots = await captureSet(t);
    await compose(t, shots);
    console.log('screens done', t.name);
  }
}
await browser.close();
