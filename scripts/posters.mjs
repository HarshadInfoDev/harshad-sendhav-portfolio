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
  viewport: { width: 1700, height: 1100 },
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
  [
    'contact',
    () =>
      document.querySelector('[data-slot="contact"]').getBoundingClientRect().bottom +
      scrollY -
      innerHeight,
  ],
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
  // The same box that stage/wall.ts fits into the slot, plus 10% on every side (see .slot img).
  const [w, h] = slot === 'stack' ? [58 * 1.72, 17 * 4 + 58 * 0.8] : [72, 90];
  const box = await page.evaluate((name) => {
    const r = document.querySelector(`[data-slot="${name}"]`).getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
  }, slot);
  const scale = Math.min(box.w / w, box.h / h) * 1.2 * 1.5;
  const size = [Math.round(w * scale), Math.round(h * scale)];
  const edge = 1600;
  const none = { r: 0, g: 0, b: 0, alpha: 0 };
  const padded = await sharp(image)
    .extend({ top: edge, bottom: edge, left: edge, right: edge, background: none })
    .toBuffer();
  const info = await sharp(padded)
    .extract({
      left: Math.round(box.x * 1.5 + edge - size[0] / 2),
      top: Math.round(box.y * 1.5 + edge - size[1] / 2),
      width: size[0],
      height: size[1],
    })
    .resize({ height: 1200, withoutEnlargement: true })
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
