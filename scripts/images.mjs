/** Regenerates project images, the social preview and the touch icon. Run: npm run images */
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { chromium } from 'playwright';

const crops = {
  'diamond-api-manager': {
    file: 'diamond-api-manager.png',
    left: 8,
    top: 8,
    width: 1024,
    height: 672,
  },
  'sbs-projects': { file: 'sbs-projects.jpg', left: 0, top: 0, width: 1370, height: 868 },
};
for (const [name, { file, ...area }] of Object.entries(crops)) {
  for (const width of [600, 1000]) {
    const img = sharp(`scripts/source/${file}`).extract(area).resize({ width });
    await img.clone().webp({ quality: 80 }).toFile(`public/images/${name}-${width}.webp`);
    await img.clone().avif({ quality: 58 }).toFile(`public/images/${name}-${width}.avif`);
  }
}
await sharp('public/favicon.svg', { density: 300 })
  .resize(180, 180)
  .flatten({ background: '#083743' })
  .png()
  .toFile('public/apple-touch-icon.png');

const font = (await readFile('public/fonts/hanken-grotesk.woff2')).toString('base64');
const plate = (y, top, side) =>
  `<g transform="translate(0 ${y})"><path fill="${side}" d="M0 90v22l170 86 170-86V90L170 176z"/><path fill="${top}" d="M170 4l170 86-170 86L0 90z"/></g>`;
const html = `<style>
@font-face{font-family:H;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#083743;font-family:H;color:#d5e6eb;position:relative;overflow:hidden}
.t{position:absolute;left:76px;top:0;height:630px;display:flex;flex-direction:column;justify-content:center;width:720px}
h1{font-size:102px;line-height:.96;letter-spacing:-.045em;font-weight:750;color:#fff}
.r{margin-top:30px;font-size:42px;font-weight:650;letter-spacing:-.02em;color:#f3b93f}
.s{margin-top:12px;font-size:30px;font-weight:550}
svg{position:absolute;right:64px;top:84px}
</style><div class="t"><h1>Harshad<br>Sendhav</h1><p class="r">Full-Stack Software Engineer</p><p class="s">Angular, .NET, C#, REST APIs, SQL<br>6+ years of enterprise development</p></div>
<svg width="340" height="470" viewBox="0 0 340 470">${plate(260, '#11505f', '#06303b')}${plate(174, '#2c7d90', '#0f4a58')}${plate(88, '#74cbdf', '#3a8da1')}${plate(2, '#f3b93f', '#b98214')}</svg>`;
const browser = await chromium.launch({ channel: process.env.QA_CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();
