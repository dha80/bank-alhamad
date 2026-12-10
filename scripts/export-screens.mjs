// Exports every screen of the app as 2x PNGs (mobile + desktop, light + dark)
// so they can be dragged into Figma.
// Usage: start the dev server, then `node scripts/export-screens.mjs [baseUrl]`
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = (process.argv[2] ?? 'http://localhost:5174').replace(/\/$/, '');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'design-export');
const BROWSERS = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const executablePath = process.env.BROWSER ?? BROWSERS.find(existsSync);

const VIEWPORTS = {
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
  desktop: { width: 1440, height: 900 },
};

// Demo account that only exists in this local app.
const DEMO = { email: 'alex@example.com', password: 'riseo2026', name: 'أليكس موريسون', dob: '1995-04-12', address: 'شارع الملك فهد، الرياض' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(page, ms = 700) {
  await page.evaluate(() => document.fonts.ready);
  await sleep(ms);
}

async function go(page, route) {
  await page.evaluate((r) => { location.hash = r; }, route);
  await settle(page);
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function clickText(page, text, selector = 'button, a') {
  const ok = await page.evaluate((t, sel) => {
    const el = [...document.querySelectorAll(sel)].find((e) => e.textContent?.trim().includes(t) && e.offsetParent !== null);
    el?.click();
    return !!el;
  }, text, selector);
  if (!ok) throw new Error(`No clickable element with text "${text}"`);
  await settle(page, 500);
}

async function setValue(page, selector, value) {
  await page.evaluate((sel, v) => {
    const el = document.querySelector(sel);
    const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  }, selector, value);
}

async function run(kind, theme) {
  const dir = path.join(ROOT, kind, theme);
  await mkdir(dir, { recursive: true });
  const browser = await puppeteer.launch({ executablePath, headless: true });
  const page = await browser.newPage();
  await page.setViewport({ ...VIEWPORTS[kind], deviceScaleFactor: 2 });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);

  let n = 0;
  const shots = [];
  const shot = async (name, full = false) => {
    n += 1;
    const file = path.join(dir, `${String(n).padStart(2, '0')}-${name}.png`);
    await page.screenshot({ path: file, fullPage: full });
    shots.push(path.basename(file));
  };
  // A failed step is logged and skipped so one broken selector doesn't stop the export.
  const step = async (name, fn) => {
    try { await fn(); } catch (e) { console.warn(`  ! ${kind}/${theme} ${name}: ${e.message}`); }
  };

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await page.evaluate((t) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('alhamad:theme', t); }, theme);
  await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle0' });
  await settle(page, 300);
  await shot('splash');

  // ---- Onboarding ----
  await go(page, '/welcome');
  await shot('welcome');
  await go(page, '/signin');
  await shot('sign-in');
  await go(page, '/signup');
  await shot('sign-up');
  await page.type('input[type=email]', DEMO.email);
  await page.type('input[type=password]', DEMO.password);
  await page.click('form .btn--primary');
  await settle(page, 900);
  const otp = await page.evaluate(() => JSON.parse(sessionStorage.getItem('riseo:draft') ?? '{}').otp ?? '');
  await shot('verify-email');
  for (const [i, d] of [...otp].entries()) await page.type(`.otp__box:nth-child(${i + 1})`, d);
  await settle(page, 300);
  await page.click('.btn--primary[form=otp]').catch(() => {});
  await settle(page);
  await shot('about-you-empty');
  await page.type('input[autocomplete=name]', DEMO.name);
  await setValue(page, 'input[type=date]', DEMO.dob);
  await page.evaluate(() => {
    const s = document.querySelector('select');
    const opt = s?.querySelector('option:not([disabled])');
    if (s && opt) {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, opt.value);
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.type('input[autocomplete=street-address]', DEMO.address);
  await settle(page, 300);
  await shot('about-you');
  await page.click('.btn--primary[form=about]');
  await settle(page, 900);
  await shot('card-design');
  await step('card-design-gold', async () => {
    await page.click('.swatch--gold');
    await settle(page, 900);
    await shot('card-design-gold');
  });
  await clickText(page, 'متابعة');
  await settle(page);
  await shot('categories');
  await clickText(page, 'إنهاء الإعداد');
  await settle(page, 600);
  await shot('account-ready');
  await settle(page, 3500);

  // ---- App ----
  await go(page, '/home');
  await shot('home');
  await shot('home-full', true);
  await step('menu', async () => {
    await page.click('.home-head__user');
    await settle(page);
    await shot('side-menu');
    await page.reload({ waitUntil: 'networkidle0' });
    await go(page, '/cards');
    await go(page, '/home');
  });
  if (kind === 'mobile') {
    await step('fab', async () => {
      await page.click('.fab');
      await settle(page);
      await shot('quick-actions-menu');
      await page.click('.fab');
      await settle(page, 300);
    });
  }
  await step('send-money', async () => {
    if (kind === 'mobile') { await page.click('.fab'); await settle(page, 400); }
    await clickText(page, 'إرسال أموال');
    await shot('send-money-sheet');
    await page.reload({ waitUntil: 'networkidle0' });
    await settle(page);
  });

  await go(page, '/cards');
  await shot('cards');
  await step('card-details', async () => {
    await clickText(page, 'التفاصيل', 'button, [role=tab]');
    await shot('card-details');
  });
  await step('card-full', async () => shot('cards-full', true));

  await go(page, '/activity');
  await shot('activity');
  await shot('activity-full', true);
  await go(page, '/analytics');
  await shot('analytics');
  await shot('analytics-full', true);
  await go(page, '/notifications');
  await shot('notifications');
  await go(page, '/profile');
  await shot('profile');
  await go(page, '/settings');
  await shot('settings');
  await shot('settings-full', true);
  await go(page, '/help');
  await shot('help');
  await go(page, '/legal/terms');
  await shot('terms');

  await browser.close();
  console.log(`✓ ${kind}/${theme}: ${shots.length} screens`);
}

if (!executablePath) throw new Error('Edge/Chrome not found. Set BROWSER=path\\to\\browser.exe');
for (const kind of ['mobile', 'desktop']) for (const theme of ['light', 'dark']) await run(kind, theme);
console.log(`Saved to ${ROOT}`);
