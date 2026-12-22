/**
 * Runs after `ng build`. Embeds the web font in the page so the first paint
 * already uses it: no font request, no text moving while it loads.
 */
import { readFile, rm, writeFile } from 'node:fs/promises';

const root = 'dist/harshad-sendhav-portfolio/browser';
const file = 'fonts/hanken-grotesk.woff2';
const font = (await readFile(`${root}/${file}`)).toString('base64');
const html = await readFile(`${root}/index.html`, 'utf8');
const result = html
  .replace(/<link rel="preload" href="fonts\/hanken-grotesk\.woff2"[^>]*>/, '')
  .replace(/url\(['"]?fonts\/hanken-grotesk\.woff2['"]?\)/, `url(data:font/woff2;base64,${font})`);
if (result.includes(file)) throw new Error('The font was not embedded. Check src/index.html.');
await writeFile(`${root}/index.html`, result);
await rm(`${root}/${file}`);
console.log('Font embedded in index.html');
