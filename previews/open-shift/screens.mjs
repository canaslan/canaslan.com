// Rebuilds the Open shift card's screens from Can's design reference.
// Usage: node previews/open-shift/screens.mjs <reference image (2000 × 1034)>
// Cuts the schedule (app only, no browser bar) and the Open Shift dialog, and
// swaps the reference's placeholder logo for the Kolay IK logo taken from the
// compensation review preview (its grey sidebar background turned white).
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const reference = process.argv[2];

// The Kolay IK logo: 124 × 30 at (41, 29) on a #f0f2f5 sidebar, cut with a 3px margin.
const { data, info } = await sharp(join(here, '../compensation-review/proposal.png'))
  .extract({ left: 38, top: 26, width: 130, height: 36 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const bg = [240, 242, 245];
for (let i = 0; i < data.length; i += 3) {
  // How much of the pixel is logo (1) rather than sidebar (0), then lift the
  // sidebar share to white so edges stay smooth on the white schedule sidebar.
  const cover = Math.min(1, Math.max(...bg.map((c, k) => c - data[i + k])) / 60);
  for (let k = 0; k < 3; k++) data[i + k] = Math.min(255, Math.round(data[i + k] + (255 - bg[k]) * (1 - Math.max(0, cover))));
}
// Match the old logo's height (28px for 30px), placed at its left edge.
const logo = await sharp(data, { raw: info }).resize({ height: Math.round(36 * 28 / 30) }).png().toBuffer();
const cover = await sharp({ create: { width: 80, height: 38, channels: 3, background: '#ffffff' } }).png().toBuffer();

await sharp(reference).extract({ left: 67, top: 180, width: 1225, height: 773 })
  .composite([{ input: cover, left: 22, top: 23 }, { input: logo, left: 26, top: 25 }])
  .webp({ quality: 88, smartSubsample: true }).toFile(join(here, 'schedule.webp'));
await sharp(reference).extract({ left: 1360, top: 81, width: 572, height: 478 })
  .webp({ quality: 88, smartSubsample: true }).toFile(join(here, 'dialog.webp'));
