// Captures the README and rationale screenshots from the running app (live tiles, so it needs internet).
//   npm start            (in one terminal, with the Django API on :8000)
//   node scripts/screenshots.mjs
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve(process.cwd(), '../docs/screenshots');
mkdirSync(OUT, { recursive: true });
const BASE = process.env.BASE_URL ?? 'http://localhost:4200';

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL ?? 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function open({ width, height, scale, theme, lang = 'en' }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  await context.addInitScript(
    ([t, l]) => {
      localStorage.setItem('brasov-map-theme', t);
      localStorage.setItem('brasov-map-lang', l);
      localStorage.setItem('brasov-map-hint-dismissed', '1');
    },
    [theme, lang],
  );
  const page = await context.newPage();
  await page.goto(BASE);
  await page.locator('app-map-controls').waitFor({ timeout: 60_000 });
  await settle(page);
  return { page, context };
}

/** Waits until the map has finished drawing, then a moment for labels and the building tiles. */
async function settle(page, extra = 2500) {
  await page.waitForFunction(() => window.__map && window.__map.loaded() && !window.__map.isMoving(), null, { timeout: 60_000 });
  await page.waitForTimeout(extra);
}

async function select(page, name) {
  await page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');
  await page.getByRole('dialog').waitFor();
  await settle(page, 3500);
}

const shot = (page, file) => page.screenshot({ path: `${OUT}/${file}`, type: 'png' });

{
  const { page, context } = await open({ width: 1440, height: 900, scale: 1, theme: 'day' });
  await shot(page, '01-overview-day.png');
  await select(page, 'Transilvania University');
  await shot(page, '03-popup-day.png');
  await context.close();
}
{
  const { page, context } = await open({ width: 1440, height: 900, scale: 1, theme: 'night' });
  await shot(page, '02-overview-night.png');
  await page.getByRole('button', { name: 'Tilt to 3D view' }).click();
  await settle(page, 3000);
  await shot(page, '04-tilt-night.png');
  await context.close();
}
{
  const { page, context } = await open({ width: 1440, height: 900, scale: 1, theme: 'night', lang: 'ro' });
  await page.getByRole('button', { name: /locuri/i }).click();
  await page.waitForTimeout(500);
  await select(page, 'Biserica Neagră').catch(() => undefined);
  await shot(page, '05-list-popup-ro.png');
  await context.close();
}
{
  const { page, context } = await open({ width: 390, height: 844, scale: 2, theme: 'day' });
  await select(page, 'Council House');
  await shot(page, '06-mobile-popup-day.png');
  await context.close();
}
{
  const { page, context } = await open({ width: 390, height: 844, scale: 2, theme: 'night', lang: 'ro' });
  await shot(page, '07-mobile-overview-night-ro.png');
  await context.close();
}

await browser.close();
console.log('screenshots written to', OUT);
