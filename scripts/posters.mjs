/**
 * Renders the still images that stand in for the 3D scenes (no WebGL, reduced motion, small
 * devices). Run after changing a portrait or the 3D code:  npm run build && npm run posters
 */
import sharp from 'sharp';
import { chromium } from 'playwright';
import { SOFTWARE_GL, serve } from './serve.mjs';

const site = await serve(4311);
const browser = await chromium.launch({
  channel: process.env.QA_CHANNEL ?? 'chrome',
  args: SOFTWARE_GL,
});
const page = await browser.newPage({
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 1.5,
});
await page.goto(`${site.url}?stage=still`);
await page.waitForSelector('html.stage-live', { timeout: 60000 });
await page.addStyleTag({
  content: `html, body { background: none !important } body::before, app-header { display: none !important }
    main *, main *::before, main *::after, footer { visibility: hidden !important }`,
});
for (const [slot, at] of [
  ['hero', () => 2],
  ['about', () => document.querySelector('#about').offsetTop],
  [
    'stack',
    () => document.querySelectorAll('[data-layer]')[1].getBoundingClientRect().top + scrollY,
  ],
  ['contact', () => document.body.scrollHeight],
]) {
  const top = Math.round(await page.evaluate(at));
  await page.evaluate((y) => {
    delete document.documentElement.dataset.stage;
    scrollTo({ top: y, behavior: 'instant' });
  }, top);
  await page.waitForSelector('html[data-stage="settled"]', { timeout: 60000 });
  await page.waitForTimeout(500);
  // The first capture can still show the previous scene: the canvas belongs to a worker.
  await page.screenshot({ omitBackground: true });
  await page.waitForTimeout(300);
  const image = await page.screenshot({ omitBackground: true });
  const file = `public/portrait/${slot}-poster.webp`;
  // The slots crop nothing: trim the empty canvas and let CSS stand the figure on the slot's floor.
  const info = await sharp(image)
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 })
    .resize({ width: 960, height: 1200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80, alphaQuality: 85 })
    .toFile(file);
  console.log(
    file,
    `at ${top},`,
    `${info.width} x ${info.height}, ${Math.round(info.size / 1024)} KB`,
  );
}
await browser.close();
site.close();
