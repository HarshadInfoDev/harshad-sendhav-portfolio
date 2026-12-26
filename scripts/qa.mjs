/**
 * End-to-end checks in a real browser. Run after `npm run build`:  npm run qa
 * Set QA_URL to test the live site instead of the local build, and QA_BROWSER to firefox or webkit
 * for the other engines (npx playwright install firefox webkit).
 */
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import playwright from 'playwright';
import { SOFTWARE_GL, serve } from './serve.mjs';

const BASE = '/harshad-sendhav-portfolio/';
const NAME = process.env.QA_BROWSER ?? 'chrome';
const CHROME = NAME === 'chrome';
const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const server = process.env.QA_URL ? undefined : await serve(4310);
const url = process.env.QA_URL ?? server.url;
const browser = CHROME
  ? await playwright.chromium.launch({
      channel: process.env.QA_CHANNEL ?? 'chrome',
      args: SOFTWARE_GL,
    })
  : await playwright[NAME].launch();
console.log(`${NAME} ${browser.version()}`);
/** Waits until smooth scrolling has come to rest. */
const rest = (page) =>
  page.evaluate(
    () =>
      new Promise((done) => {
        let last = -1;
        let same = 0;
        const look = () => {
          same = scrollY === last ? same + 1 : 0;
          last = scrollY;
          if (same > 12) done();
          else requestAnimationFrame(look);
        };
        setTimeout(look, 120);
      }),
  );
await mkdir('qa-output', { recursive: true });
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

for (const [name, width, height] of [
  ['mobile-small', 320, 640],
  ['mobile', 390, 844],
  ['tablet', 768, 1024],
  ['laptop', 1280, 800],
  ['desktop', 1440, 900],
]) {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.addInitScript((t) => t === 'light' && localStorage.setItem('theme', t), theme);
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
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
    }
    // Lazy images may still be on their way; give up only after five seconds.
    await page
      .waitForFunction(
        () => [...document.images].every((i) => i.complete && i.naturalWidth > 0),
        null,
        { timeout: 5000 },
      )
      .catch(() => {});
    const state = await page.evaluate(() => ({
      overflow: (scrollTo({ left: 60, behavior: 'instant' }), Math.round(scrollX)),
      theme: document.documentElement.dataset.theme,
      images: [...document.images].every((i) => i.complete && i.naturalWidth > 0),
      small: [...document.querySelectorAll('button, a.btn')].filter((e) => {
        const r = e.getBoundingClientRect();
        // The loom's column headings are tall and narrow on phones: 24px is the accessible minimum.
        if (e.closest('app-loom thead')) return r.width < 24 || r.height < 44;
        // Pins on the upload slab repeat the full-size row buttons below it.
        if (e.matches('app-demo-validate .pin')) return false;
        // Buttons standing on tilted 3D blocks are measured flat.
        return (
          r.width &&
          (Math.max(r.height, e.offsetHeight) < 43.5 || Math.max(r.width, e.offsetWidth) < 43.5)
        );
      }).length,
    }));
    await page.evaluate(() => scrollTo(0, 0));
    await page.addStyleTag({ content: '.demo > * { content-visibility: visible !important }' });
    await page.addScriptTag({ content: axe });
    const audit = await page.evaluate(() => axe.run());
    const bad = audit.violations.map(
      (v) =>
        `${v.id}: ${v.nodes
          .slice(0, 3)
          .map((n) => `${n.target} ${n.any[0]?.message ?? ''}`)
          .join('; ')}`,
    );
    const label = `${name} ${width}px ${theme}`;
    // Off-screen previews are not laid out until they come near. Judge them as a visitor sees them.
    const covered = await page.evaluate(() =>
      [...document.querySelectorAll('#projects article')].flatMap((a) => {
        const texts = [...a.querySelectorAll('.text > *')].map((e) => e.getBoundingClientRect());
        return [...a.querySelectorAll('.demo button, .demo input, .demo p')].flatMap((e) => {
          const r = e.getBoundingClientRect();
          const hit =
            r.width > 1 &&
            texts.some(
              (t) =>
                r.left < t.right - 4 &&
                r.right > t.left + 4 &&
                r.top < t.bottom - 4 &&
                r.bottom > t.top + 4,
            );
          return hit ? [`${a.querySelector('h4').textContent}: ${e.className || e.tagName}`] : [];
        });
      }),
    );
    check(
      `${label}: previews stay clear of the text`,
      !covered.length,
      covered.slice(0, 4).join(', '),
    );
    check(
      `${label}: no sideways scroll, posters load, right theme, 44px buttons`,
      state.overflow <= 0 && state.images && state.theme === theme && !state.small,
      JSON.stringify(state),
    );
    check(`${label}: no console errors`, !errors.length, errors.join(' | '));
    check(
      `${label}: accessibility (axe, ${audit.passes.length} rules passed)`,
      !bad.length,
      bad.join(' | '),
    );
    await page.screenshot({ path: `qa-output/${name}-${theme}.png`, fullPage: true });
    await page.close();
  }
}

// Interactions
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  acceptDownloads: true,
  ...(CHROME && { permissions: ['clipboard-read', 'clipboard-write'] }),
});
let page = await ctx.newPage();
const faults = [];
page.on('pageerror', (e) => faults.push(e.message));
await page.goto(url, { waitUntil: 'networkidle' });
check('starts dark', (await page.getAttribute('html', 'data-theme')) === 'dark');
await page.click('.theme');
check('lamp switches to light', (await page.getAttribute('html', 'data-theme')) === 'light');
await page.reload({ waitUntil: 'networkidle' });
check(
  'theme is remembered after reload',
  (await page.getAttribute('html', 'data-theme')) === 'light',
);
await page.click('.theme');

for (const id of [
  'about',
  'stack',
  'skills',
  'experience',
  'education',
  'projects',
  'approach',
  'contact',
]) {
  if (!(await page.isVisible('#site-nav'))) await page.click('.toggle');
  await page.click(`#site-nav a[href="#${id}"]`);
  await rest(page);
  const top = await page.evaluate(
    (i) => document.getElementById(i).getBoundingClientRect().top,
    id,
  );
  const current = await page.getAttribute(`#site-nav a[href="#${id}"]`, 'aria-current');
  check(
    `navigation: ${id}`,
    page.url() === `${url}#${id}` && top >= -2 && top < 500 && current === 'true',
    `top ${Math.round(top)}, current ${current}`,
  );
}
await page.click('.mail button');
await page.waitForTimeout(300);
check(
  'copy email button answers',
  CHROME
    ? (await page.evaluate(() => navigator.clipboard.readText())) === 'hrshd.169@gmail.com'
    : /Copied|Select/.test(await page.textContent('.mail button')),
);

// Interactive sections. Each hydrates when it comes into view.
const show = async (selector) => {
  const el = page.locator(selector);
  await el.evaluate((e) =>
    scrollTo({ top: e.getBoundingClientRect().top + scrollY - 120, behavior: 'instant' }),
  );
  await page.waitForTimeout(700);
  return el;
};
const loom = await show('app-loom');
await loom.getByRole('button', { name: 'PostgreSQL' }).click();
check(
  'loom: picking a technology explains it',
  (await loom.locator('.note').textContent()).includes('Global Accounts Receivable'),
);
const role = await show('#experience article >> nth=0');
await role.locator('summary').nth(1).click();
check(
  'experience: entries open',
  (await role.locator('details').nth(1).getAttribute('open')) !== null,
);

const settle = await show('app-demo-settle');
const before = await settle.innerText();
await settle.locator('button').last().click();
await page.waitForTimeout(400);
check('SplitSmart: transfers follow the amounts', (await settle.innerText()) !== before);
const chat = await show('app-demo-offline');
await chat.getByRole('button', { name: /cut the connection/i }).click();
await chat.getByRole('button', { name: /^send/i }).click();
await page.waitForTimeout(300);
const waiting = /waiting/i.test(await chat.innerText());
await chat.getByRole('button', { name: /reconnect/i }).click();
await page.waitForTimeout(3000);
check(
  'Chat: offline message waits, then arrives',
  waiting && !/\bwaiting\b/i.test(await chat.innerText()),
);
const game = await show('app-demo-game');
const score = await game.innerText();
for (const key of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) {
  await game.locator('[tabindex="0"]').first().focus();
  await page.keyboard.press(key);
  await page.waitForTimeout(250);
}
check('Game Hub: arrow keys play', (await game.innerText()) !== score);
const upload = await show('app-demo-validate');
check('India AR: sample upload shows its problems', /row/i.test(await upload.innerText()));

await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
await page.click('app-hero a[href="#contact"]');
await rest(page);
check('Contact me button', page.url().endsWith('#contact'));
check('no script errors while using the page', !faults.length, faults.join(' | '));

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
  ...['hero', 'about', 'contact'].flatMap((n) => [
    `portrait/${n}.webp`,
    `portrait/${n}-depth.webp`,
  ]),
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
await page.waitForTimeout(250);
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
await rest(page);
check(
  'menu link navigates and closes',
  !(await page.isVisible('#site-nav')) && page.url().endsWith('#projects'),
);

// Shared links: straight to a section, and with a tracking query that must not reload the page.
page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const topOf = (id) =>
  page.evaluate((i) => Math.abs(document.getElementById(i).getBoundingClientRect().top), id);
await page.goto(`${url}?utm_source=qa#projects`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
check('a shared section link lands on its section', (await topOf('projects')) < 120);
check(
  'and wears the colours of its chapter',
  (await page.evaluate(() => document.documentElement.dataset.scene)) === 'night',
);
await page.goto(`${url}?utm_source=other`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.evaluate(() => (window.same = true));
await page.click('#site-nav a[href="#contact"]');
await page.waitForTimeout(2500);
check(
  'menu links work on a tagged link without reloading',
  (await page.evaluate(() => window.same === true)) && (await topOf('contact')) < 200,
);
await page.mouse.wheel(0, -2500);
await page.waitForTimeout(500);
await page.click('#site-nav a[href="#contact"]');
await page.waitForTimeout(2500);
check('the same menu link works again after scrolling away', (await topOf('contact')) < 200);
await page.goto(url, { waitUntil: 'load' });
await page.click('#site-nav a[href="#skills"]');
await page.waitForTimeout(3000);
check('a menu link clicked straight after loading arrives', (await topOf('skills')) < 120);
// Frames that never come, as while a graphics card is busy: the menu must work all the same.
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => {
  document.documentElement.style.scrollBehavior = 'smooth';
  window.requestAnimationFrame = () => 0;
  document.querySelector('#site-nav a[href="#skills"]').click();
});
await page.waitForTimeout(3000);
check('the menu does not depend on animation frames', (await topOf('skills')) < 120);

// The live 3D scene. Engines that cannot draw it must fall back to the posters.
page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const stageErrors = [];
page.on('pageerror', (e) => stageErrors.push(e.message));
page.on('console', (m) => m.type() === 'error' && stageErrors.push(m.text()));
await page.goto(`${url}?stage=still`, { waitUntil: 'load' });
await page.waitForFunction(
  () => {
    const c = document.documentElement.classList;
    return c.contains('stage-live') || !c.contains('js3d');
  },
  null,
  { timeout: 90000 },
);
const live = await page.evaluate(() => document.documentElement.classList.contains('stage-live'));
if (live) {
  for (const [scene, selector] of [
    ['hero', 'app-hero'],
    ['about', '#about'],
    ['stack', '[data-layer]:nth-child(2)'],
    ['contact', '#contact'],
  ]) {
    await page.evaluate((s) => {
      delete document.documentElement.dataset.stage;
      const y = document.querySelector(s).getBoundingClientRect().top + scrollY;
      scrollTo({ top: Math.max(2, y), behavior: 'instant' });
    }, selector);
    await page.waitForSelector('html[data-stage="settled"]', { timeout: 60000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `qa-output/${NAME}-3d-${scene}.png` });
    // Compare against the same view without the canvas: the difference is what the 3D drew.
    const drawn = await page.screenshot();
    await page
      .addStyleTag({ content: 'app-stage{visibility:hidden}' })
      .then((t) => t.evaluate((n) => (n.id = 'hide')));
    const empty = await page.screenshot();
    await page.evaluate(() => document.getElementById('hide').remove());
    check(
      `3D scene draws: ${scene}`,
      Math.abs(drawn.length - empty.length) > 20000,
      `${Math.round((drawn.length - empty.length) / 1024)} KB of picture`,
    );
  }
} else {
  await page.waitForTimeout(800);
  check(
    '3D unavailable in this engine: the poster shows instead',
    await page.evaluate(() => document.querySelector('app-hero .slot img').naturalWidth > 0),
  );
  await page.screenshot({ path: `qa-output/${NAME}-poster.png` });
}
check('3D: no errors', !stageErrors.length, stageErrors.join(' | '));
await page.close();

const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
await plain.goto(url);
const text = await plain.innerText('main');
check(
  'all sections readable without JavaScript',
  [
    'About me',
    'SplitSmart',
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

if (CHROME) {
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
    const { nodeId } = await cdp.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: 'h1 span',
    });
    return (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.map(
      (f) => f.familyName,
    );
  })();
  check(
    'web font is used on a slow first visit',
    usedFonts.some((f) => f.includes('Anek')),
    usedFonts.join(),
  );
  check(
    'Core Web Vitals on a throttled phone (LCP < 2.5 s, CLS < 0.1, blocking < 200 ms)',
    v.lcp < 2500 && v.cls < 0.1 && v.long < 200,
    `LCP ${Math.round(v.lcp)} ms, CLS ${v.cls.toFixed(3)}, blocking ${Math.round(v.long)} ms, ${Math.round(bytes / 1024)} KB transferred${v.moved.length ? `, moved: ${v.moved.join(' | ')}` : ''}`,
  );
}

await browser.close();
server?.close();
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
