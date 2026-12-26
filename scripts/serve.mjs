/** Serves the production build under the same path as GitHub Pages. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';

const BASE = '/harshad-sendhav-portfolio/';
const ROOT = 'dist/harshad-sendhav-portfolio/browser';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

export async function serve(port) {
  const server = createServer(async (req, res) => {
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
  await new Promise((done) => server.listen(port, done));
  return { url: `http://localhost:${port}${BASE}`, close: () => server.close() };
}

/** Lets Chrome draw WebGL without a graphics card. */
export const SOFTWARE_GL = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
];
