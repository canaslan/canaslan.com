// Cuts the #stayhome card's layers from Can's six campaign frames (1136 × 852).
// Usage: node previews/stayhome-microsoft/screens.mjs <folder with the six frames, in order, as .png>
// Only the lit window differs between the frames, so this writes one poster with
// the window empty (every pane lit) and, for each frame, the people in the
// window as a black layer with transparency (the window's 144px square, saved
// at 2× so it stays sharp when the card is large).
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const folder = process.argv[2];
const files = (await readdir(folder)).filter(f => f.endsWith('.png')).sort((a, b) => parseInt(a) - parseInt(b));
const W = { left: 496, top: 354, width: 144, height: 144 };

const frames = await Promise.all(files.map(f => sharp(join(folder, f)).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
const { width, height } = frames[0].info;
// The empty window: each pixel at its brightest across the frames (a person
// covers a pane in one frame, never in all six).
const lit = Buffer.from(frames[0].data);
for (const { data } of frames) for (let i = 0; i < data.length; i++) lit[i] = Math.max(lit[i], data[i]);
await sharp(lit, { raw: { width, height, channels: 3 } }).png().toFile(join(here, 'poster.png'));

const lum = (b, i) => 0.2126 * b[i] + 0.7152 * b[i + 1] + 0.0722 * b[i + 2];
for (const [n, { data }] of frames.entries()) {
  const layer = Buffer.alloc(W.width * W.height * 4);
  for (let y = 0; y < W.height; y++) for (let x = 0; x < W.width; x++) {
    const i = ((W.top + y) * width + W.left + x) * 3;
    const base = lum(lit, i);
    const alpha = base > 30 ? Math.min(1, Math.max(0, 1 - lum(data, i) / base)) : 0;
    layer[(y * W.width + x) * 4 + 3] = Math.round(alpha * 255);
  }
  await sharp(layer, { raw: { width: W.width, height: W.height, channels: 4 } })
    .resize({ width: W.width * 2, kernel: 'lanczos3' }).png().toFile(join(here, `people-${n + 1}.png`));
}
console.log(`Wrote poster.png and people-1…${frames.length}.png`);
