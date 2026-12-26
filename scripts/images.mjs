/** Regenerates the social preview and the touch icon. Run: npm run images */
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { chromium } from 'playwright';

await sharp('public/favicon.svg', { density: 300 })
  .resize(180, 180)
  .flatten({ background: '#b3231a' })
  .png()
  .toFile('public/apple-touch-icon.png');

const font = (await readFile('public/fonts/anek-latin.woff2')).toString('base64');
const figure = (await readFile('public/portrait/hero-poster.webp')).toString('base64');
const html = `<style>
@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 800;font-stretch:75% 125%}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:radial-gradient(ellipse 60% 90% at 50% 50%,#d03523,#b3231a);font-family:A;color:#fffaf6;position:relative;overflow:hidden}
h1{position:absolute;inset:92px 48px auto;display:flex;justify-content:space-between;font-size:176px;line-height:.8;letter-spacing:-.03em;font-weight:800;font-stretch:75%}
img{position:absolute;height:818px;bottom:-76px;left:50%;transform:translateX(-45.2%)}
p{position:absolute;bottom:52px;font-size:34px;line-height:1.12;font-weight:700;letter-spacing:-.02em}
</style><h1><span>Harshad</span><span>Sendhav</span></h1><img src="data:image/webp;base64,${figure}">
<p style="left:52px">Full-Stack<br>Software Engineer</p><p style="right:52px;text-align:right">Angular, .NET, C#<br>6+ years</p>`;
const browser = await chromium.launch({ channel: process.env.QA_CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();
