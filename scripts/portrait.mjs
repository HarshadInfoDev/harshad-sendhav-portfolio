/**
 * Turns a photograph into the two files the 3D wall needs.
 *
 *   npm run portrait -- hero  path/to/cutout.png
 *   npm run portrait -- about path/to/cutout.png [path/to/depth.png]
 *   npm run portrait -- contact path/to/cutout.png
 *
 * The input must be a PNG or WebP with a transparent background. Empty edges are trimmed, then it
 * is fitted to 4:5, standing on the bottom edge. Without a depth image, depth is estimated: the silhouette is inflated like a
 * cushion and the light in the photo adds the finer relief.
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const [name, photo, depthFile] = process.argv.slice(2);
if (!['hero', 'about', 'contact'].includes(name) || !photo) {
  console.error('Usage: npm run portrait -- <hero|about|contact> <cutout.png> [depth.png]');
  process.exit(1);
}
const W = 960;
const H = 1200;
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const fit = { width: W, height: H, fit: 'contain', position: 'bottom', background: clear };
await mkdir('public/portrait', { recursive: true });

const input = sharp(
  await sharp(photo).rotate().toColourspace('srgb').ensureAlpha().png().toBuffer(),
);
if ((await input.clone().stats()).isOpaque) {
  console.error('This photo has no transparent background. Remove the background first.');
  process.exit(1);
}
const trimmed = await input.trim({ background: clear, threshold: 24 }).toBuffer();
const colour = await sharp(trimmed).resize(fit).png().toBuffer();
await sharp(colour).webp({ quality: 84, alphaQuality: 90 }).toFile(`public/portrait/${name}.webp`);

// Work small: the wall has at most 90 rows of blocks.
const w = 240;
const h = 300;
const alpha = await sharp(colour).resize(w, h).extractChannel(3).raw().toBuffer();
const inside = (i) => alpha[i] > 127;
let depth;
if (depthFile) {
  depth = Float32Array.from(
    await sharp(depthFile)
      .resize(w, h, { fit: 'contain', position: 'bottom', background: '#000' })
      .greyscale()
      .raw()
      .toBuffer(),
  );
} else {
  // Distance to the silhouette (two-pass chamfer). The bottom edge is a crop, not an outline.
  const d = new Float32Array(w * h).map((_, i) => (inside(i) ? 1e6 : 0));
  const at = (x, y) => (y >= h ? 1e6 : x < 0 || y < 0 || x >= w ? 0 : d[y * w + x]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      d[y * w + x] = Math.min(
        at(x, y),
        at(x - 1, y) + 1,
        at(x, y - 1) + 1,
        at(x - 1, y - 1) + 1.41,
        at(x + 1, y - 1) + 1.41,
      );
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--)
      d[y * w + x] = Math.min(
        at(x, y),
        at(x + 1, y) + 1,
        at(x, y + 1) + 1,
        at(x - 1, y + 1) + 1.41,
        at(x + 1, y + 1) + 1.41,
      );
  const light = await sharp(colour)
    .resize(w, h)
    .flatten({ background: '#777' })
    .greyscale()
    .blur(3)
    .raw()
    .toBuffer();
  const cap = 34;
  const cushion = d.map((v) => Math.sqrt(1 - (1 - Math.min(v, cap) / cap) ** 2));
  depth = cushion.map((v, i) => v * 215 + (light[i] / 255) * 40);
}
const values = [...depth].filter((_, i) => inside(i)).sort((a, b) => a - b);
const lo = values[Math.floor(values.length * 0.02)];
const hi = values[Math.floor(values.length * 0.995)];
const out = Buffer.from(
  depth.map((v, i) =>
    inside(i) ? 20 + 235 * Math.min(1, Math.max(0, (v - lo) / (hi - lo || 1))) : 0,
  ),
);
await sharp(out, { raw: { width: w, height: h, channels: 1 } })
  .blur(3.2)
  .webp({ quality: 90 })
  .toFile(`public/portrait/${name}-depth.webp`);
console.log(
  `public/portrait/${name}.webp and ${name}-depth.webp are ready. Now run: npm run posters`,
);
