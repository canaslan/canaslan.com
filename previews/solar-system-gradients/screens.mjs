// Cuts the Sun and the nine planets out of the Solar System Gradients cover
// (src/assets/playground/solar-system-gradients.jpg, 2424 × 1896), so the orbit
// preview uses Can's own gradients. Each body is found as a run of lit columns
// along the row, cropped square and masked round, and saved as <name>.png.
// Usage: node previews/solar-system-gradients/screens.mjs
import sharp from 'sharp';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cover = resolve(here, '../../src/assets/playground/solar-system-gradients.jpg');
const names = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const { data, info } = await sharp(cover).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const lit = (x, y) => { const i = (y * width + x) * 3; return data[i] + data[i + 1] + data[i + 2] > 60; };

// Lit columns, grouped into runs: one run per body.
const runs = [];
let start = -1;
for (let x = 0; x <= width; x++) {
  let on = false;
  if (x < width) for (let y = 0; y < height; y += 2) if (lit(x, y)) { on = true; break; }
  if (on && start < 0) start = x;
  if (!on && start >= 0) { runs.push([start, x - 1]); start = -1; }
}
if (runs.length !== names.length) throw new Error(`found ${runs.length} bodies, expected ${names.length}`);
const sizes = {};
for (const [n, [x0, x1]] of runs.entries()) {
  let y0 = height, y1 = 0;
  for (let y = 0; y < height; y++) for (let x = x0; x <= x1; x++) if (lit(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); break; }
  const d = Math.max(x1 - x0, y1 - y0) + 1;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const left = Math.round(cx - d / 2), top = Math.round(cy - d / 2);
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2 - 0.5}" fill="#fff"/></svg>`);
  await sharp(cover).extract({ left, top, width: d, height: d }).ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }]).png().toFile(join(here, `${names[n]}.png`));
  sizes[names[n]] = d;
}
console.log(sizes);
