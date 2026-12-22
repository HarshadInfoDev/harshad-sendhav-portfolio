/**
 * End-to-end checks in a real browser. Run after `npm run build`:  npm run qa
 * Set QA_URL to test the live site instead of the local build.
 */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const BASE = '/harshad-sendhav-portfolio/';
const ROOT = 'dist/harshad-sendhav-portfolio/browser';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};
const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

let server;
let url = process.env.QA_URL;
if (!url) {
  server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      if (!path.startsWith(BASE)) throw new Error('outside base');
      const rel = normalize(path.slice(BASE.length) || 'index.html');
      const body = await readFile(join(ROOT, rel));
      const type = TYPES[extname(rel)] ?? 'application/octet-stream';
      const zip = /text|javascript|xml|svg/.test(type);
      res.writeHead(200, { 'content-type': type, ...(zip && { 'content-encoding': 'gzip' }) });
      res.end(zip ? gzipSync(body) : body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  await new Promise((r) => server.listen(4310, r));
  url = `http://localhost:4310${BASE}`;
}

const browser = await chromium.launch({ channel: process.env.QA_CHANNEL ?? 'chrome' });
await mkdir('qa-output', { recursive: true });
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

for (const [name, width, height] of [
  ['mobile-small', 320, 640],
  ['mobile', 390, 844],
  ['tablet', 768, 1024],
  ['laptop', 1280, 800],
  ['desktop', 1440, 900],
]) {
  for (const colorScheme of ['light', 'dark']) {
    const page = await browser.newPage({
      viewport: { width, height },
      colorScheme,
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.goto(url, { waitUntil: 'networkidle' });
    const height0 = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height0; y += height) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    await page.waitForLoadState('networkidle');
    const state = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      theme: document.documentElement.dataset.theme,
      images: [...document.images].every((i) => i.complete && i.naturalWidth > 0),
      small: [...document.querySelectorAll('button, a.btn')].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width && (r.height < 44 || r.width < 44);
      }).length,
    }));
    check(
      `${name} ${colorScheme}: one theme icon shows`,
      (await page.locator('.theme app-icon:visible').count()) === 1,
    );
    await page.evaluate(() => scrollTo(0, 0));
    await page.addScriptTag({ content: axe });
    const audit = await page.evaluate(() => axe.run());
    const bad = audit.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).slice(0, 3)}`);
    const label = `${name} ${width}px ${colorScheme}`;
    check(
      `${label}: no sideways scroll, images load, theme follows system, 44px buttons`,
      state.overflow <= 0 && state.images && state.theme === colorScheme && !state.small,
      JSON.stringify(state),
    );
    check(`${label}: no console errors`, !errors.length, errors.join(' | '));
    check(
      `${label}: accessibility (axe, ${audit.passes.length} rules passed)`,
      !bad.length,
      bad.join(' | '),
    );
    await page.screenshot({ path: `qa-output/${name}-${colorScheme}.png`, fullPage: true });
    await page.close();
  }
}

// Interactions
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  colorScheme: 'light',
  acceptDownloads: true,
  permissions: ['clipboard-read', 'clipboard-write'],
});
let page = await ctx.newPage();
await page.goto(url, { waitUntil: 'networkidle' });
await page.click('.theme');
check('theme switch changes to dark', (await page.getAttribute('html', 'data-theme')) === 'dark');
await page.reload({ waitUntil: 'networkidle' });
check(
  'theme is remembered after reload',
  (await page.getAttribute('html', 'data-theme')) === 'dark',
);

for (const id of [
  'about',
  'skills',
  'experience',
  'projects',
  'education',
  'approach',
  'contact',
]) {
  await page.click(`#site-nav a[href="#${id}"]`);
  await page.waitForTimeout(1100);
  const top = await page.evaluate(
    (i) => document.getElementById(i).getBoundingClientRect().top,
    id,
  );
  const current = await page.getAttribute(`#site-nav a[href="#${id}"]`, 'aria-current');
  check(
    `navigation: ${id}`,
    page.url() === `${url}#${id}` &&
      top >= -2 &&
      top < 500 &&
      (current === 'true' || id === 'approach'),
    `top ${Math.round(top)}, current ${current}`,
  );
}
await page.click('.mail button');
await page.waitForTimeout(200);
check(
  'copy email button',
  (await page.evaluate(() => navigator.clipboard.readText())) === 'hrshd.169@gmail.com',
);
await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
await page.click('app-stack-trace li:nth-child(5) button');
await page.waitForTimeout(150);
check(
  'stack illustration responds',
  (await page.textContent('.detail')).includes('Real-time chat'),
);
await page.click('app-hero a[href="#contact"]');
await page.waitForTimeout(1100);
check('Contact me button', page.url().endsWith('#contact'));

const cvLinks = await page.locator('a[download]').count();
await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
for (let i = 0; i < cvLinks; i++) {
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('a[download]').nth(i).click(),
  ]);
  const file = await readFile(await dl.path());
  check(
    `CV download ${i + 1} of ${cvLinks}`,
    dl.suggestedFilename() === 'Harshad_Sendhav_CV.pdf' &&
      file.subarray(0, 5).toString() === '%PDF-' &&
      file.length > 50000,
    `${file.length} bytes`,
  );
}

const links = await page.$$eval('a[href]', (as) =>
  as.map((a) => ({ href: a.href, blank: a.target === '_blank', rel: a.rel })),
);
check(
  'new-tab links are safe',
  links.every((l) => !l.blank || l.rel.includes('noopener')),
);
const local = [
  ...new Set(links.map((l) => l.href).filter((h) => h.startsWith(url) && !h.includes('#'))),
];
for (const extra of [
  'sitemap.xml',
  'robots.txt',
  'og-image.png',
  'favicon.svg',
  'apple-touch-icon.png',
  '404.html',
])
  local.push(url + extra);
for (const href of local)
  check(`resolves: ${href.replace(url, './')}`, (await ctx.request.get(href)).ok());
console.log(
  'External links:',
  [...new Set(links.map((l) => l.href).filter((h) => !h.startsWith(url)))].join('\n  '),
);

// Mobile menu, keyboard and no-JavaScript
page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(url, { waitUntil: 'networkidle' });
await page.click('.toggle');
await page.waitForTimeout(150);
check('mobile menu opens', await page.isVisible('#site-nav'));
await page.keyboard.press('Escape');
await page.waitForTimeout(150);
check(
  'Escape closes the menu and returns focus',
  !(await page.isVisible('#site-nav')) &&
    (await page.evaluate(() => document.activeElement.classList.contains('toggle'))),
);
await page.click('.toggle');
await page.click('#site-nav a[href="#projects"]');
await page.waitForTimeout(1000);
check(
  'menu link navigates and closes',
  !(await page.isVisible('#site-nav')) && page.url().endsWith('#projects'),
);
const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
await plain.goto(url);
const text = await plain.innerText('main');
check(
  'all sections readable without JavaScript',
  [
    'About me',
    'Kendo UI',
    'BDO India LLP',
    'Hospital Management System',
    'S K Patel',
    'hrshd.169@gmail.com',
  ].every((t) => text.includes(t)),
);

// SEO
const seo = await plain.evaluate(() => ({
  title: document.title,
  desc: document.querySelector('meta[name=description]').content,
  canonical: document.querySelector('link[rel=canonical]').href,
  h1: document.querySelectorAll('h1').length,
  og: ['title', 'description', 'image', 'url', 'type'].every(
    (p) => document.querySelector(`meta[property="og:${p}"]`)?.content,
  ),
  twitter: document.querySelector('meta[name="twitter:card"]')?.content,
  ld: JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type'],
}));
check(
  'SEO metadata',
  seo.title.length <= 65 &&
    seo.desc.length <= 160 &&
    seo.h1 === 1 &&
    seo.og &&
    seo.twitter === 'summary_large_image' &&
    seo.ld === 'ProfilePage' &&
    seo.canonical.endsWith(BASE),
  `title ${seo.title.length}, description ${seo.desc.length} characters`,
);
const html = (await plain.content()).replace(/data:font[^)]*/g, '');
check('excluded terms are absent', !/python|\bRAG\b|power bi|tableau|diamond|sbs/i.test(html));

// Loading speed on a mid-range phone: 4x CPU slowdown, fast 3G to slow 4G network
const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
const cdp = await phone.context().newCDPSession(phone);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 150,
  downloadThroughput: 200000,
  uploadThroughput: 90000,
});
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
let bytes = 0;
cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
await phone.addInitScript(() => {
  window.__v = { lcp: 0, cls: 0, long: 0, moved: [] };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (__v.lcp = e.startTime))).observe({
    type: 'largest-contentful-paint',
    buffered: true,
  });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      if (e.hadRecentInput) return;
      __v.cls += e.value;
      __v.moved.push(
        `${Math.round(e.startTime)} ms ${e.value.toFixed(3)}: ` +
          e.sources
            .map(
              (s) =>
                `${s.node?.nodeName} ${(s.node?.textContent ?? '').trim().slice(0, 24)} [${Math.round(s.previousRect.y)},${Math.round(s.previousRect.height)} > ${Math.round(s.currentRect.y)},${Math.round(s.currentRect.height)}]`,
            )
            .join('; '),
      );
    }),
  ).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => (__v.long += Math.max(0, e.duration - 50))),
  ).observe({ type: 'longtask', buffered: true });
});
await phone.goto(url, { waitUntil: 'networkidle' });
await phone.waitForTimeout(1500);
const v = await phone.evaluate(() => __v);
await phone.screenshot({ path: 'qa-output/phone-first-visit.png' });
const usedFonts = await (async () => {
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: 'h1 span' });
  return (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.map((f) => f.familyName);
})();
check('web font is used on a slow first visit', usedFonts.some((f) => f.includes('Hanken')), usedFonts.join());
check(
  'Core Web Vitals on a throttled phone (LCP < 2.5 s, CLS < 0.1, blocking < 200 ms)',
  v.lcp < 2500 && v.cls < 0.1 && v.long < 200,
  `LCP ${Math.round(v.lcp)} ms, CLS ${v.cls.toFixed(3)}, blocking ${Math.round(v.long)} ms, ${Math.round(bytes / 1024)} KB transferred${v.moved.length ? `, moved: ${v.moved.join(' | ')}` : ''}`,
);

await browser.close();
server?.close();
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
