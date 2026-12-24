// Rebuilds the Desktop and mobile card's pictures from Can's design references.
// Usage: node previews/desktop-and-mobile/screens.mjs <mockup image (1183 × 728)> <store schedule image (1893 × 2000)>
// devices.webp: the computer and phone from the mockup, without its
// border, with the background tinted to the #eeedeb of the other app previews.
// logo.webp: the Kolay IK logo from the open shift preview's schedule.
// store-header.webp: the top of the phone's screen; the list below it is drawn in store.tsx.
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const webp = { quality: 92, smartSubsample: true };
const [mockup, store] = process.argv.slice(2);
const ground = [238, 237, 235], was = 245;
const { data, info } = await sharp(mockup).flatten({ background: '#f5f5f5' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const inside = (x, y) => {
  const inset = 3, r = 20;
  const dx = Math.max(inset + r - x, x - (W - 1 - inset - r), 0), dy = Math.max(inset + r - y, y - (H - 1 - inset - r), 0);
  return dx * dx + dy * dy <= r * r;
};
// The phone's status bar keeps its white, to match the screen drawn below it.
const statusBar = (x, y) => x >= 161 && x <= 296 && y >= 372 && y <= 395;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!statusBar(x, y)) for (let k = 0; k < 3; k++) {
  const i = (y * W + x) * 3 + k;
  data[i] = inside(x, y) ? Math.round(data[i] * ground[k] / was) : ground[k];
}
await sharp(data, { raw: info }).webp({ ...webp, quality: 95 }).toFile(join(here, 'devices.webp'));
await sharp(join(here, '../open-shift/schedule.webp')).extract({ left: 22, top: 22, width: 128, height: 40 }).webp(webp).toFile(join(here, 'logo.webp'));

await sharp(store).extract({ left: 1072, top: 323, width: 532, height: 153 }).webp(webp).toFile(join(here, 'store-header.webp'));
