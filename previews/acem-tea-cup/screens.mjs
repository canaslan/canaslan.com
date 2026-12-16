// Cuts the Acem card's two layers from Can's full-set render on Behance (1600 × 900,
// on white): the lid, and everything else with the lid painted out. The frame is
// cropped to 1152 × 900 (the card's shape) so the saucer and cups sit centred,
// 314px of white either side.
// Usage: node previews/acem-tea-cup/screens.mjs <full-set render>
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const render = process.argv[2];
const CROP = 131; // left edge of the 1152px frame in the render
const LID = { left: 690, top: 36, width: 270, height: 272 }; // the lid's box, with white to spare
const flat = sharp(render).flatten({ background: '#fff' });
const white = await sharp({ create: { width: LID.width, height: LID.height, channels: 3, background: '#fff' } }).png().toBuffer();
const base = await flat.clone().composite([{ input: white, left: LID.left, top: LID.top }]).toBuffer();
await sharp(base).extract({ left: CROP, top: 0, width: 1152, height: 900 }).webp({ quality: 90 }).toFile(join(here, 'set.webp'));
await flat.clone().extract(LID).webp({ quality: 92 }).toFile(join(here, 'lid.webp'));
console.log(`Wrote set.webp and lid.webp; the lid sits at ${LID.left - CROP}, ${LID.top} in the frame`);
