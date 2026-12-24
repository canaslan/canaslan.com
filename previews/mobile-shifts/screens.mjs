// Rebuilds the Mobile shifts card's phone and screens from Can's design references.
// Usage: node previews/mobile-shifts/screens.mjs <shift details image> <store schedule image>
// (both 1893 × 2000: a phone mockup on the left, the full screen on the right).
// Each full screen is cut in two: the header that stays put, and the content that scrolls.
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [details, store] = process.argv.slice(2);
const webp = { quality: 90, smartSubsample: true };
const cut = (image, left, top, width, height, name) =>
  sharp(image).extract({ left, top, width, height }).webp(webp).toFile(join(here, name));

// The phone, without the reference's square corners: its body plus the two side buttons.
const phone = { left: 309, top: 247, width: 598, height: 1220 };
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="598" height="1220"><rect x="1" y="1" width="592" height="1218" rx="65"/><rect x="585" y="323" width="13" height="77" rx="2"/><rect x="585" y="477" width="13" height="166" rx="2"/></svg>`);
await sharp(store).extract(phone).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }])
  .webp({ ...webp, alphaQuality: 100 }).toFile(join(here, 'phone.webp'));

await cut(details, 1071, 248, 511, 102, 'details-header.webp');
await cut(details, 1071, 350, 511, 1296, 'details-content.webp');
await cut(store, 1072, 295, 532, 181, 'store-header.webp');
await cut(store, 1072, 476, 532, 970, 'store-content.webp');
