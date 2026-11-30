// Cuts the before and after weekly views from Can's case-study slide.
// Usage: node previews/scheduling-overhaul/screens.mjs <slide image (1440 × 900)>
// Both screens are cut to the same size from inside their grey frames, so the
// sweep compares them in the same place.
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const slide = process.argv[2];
const size = { width: 868, height: 315 };
await sharp(slide).extract({ left: 501, top: 170, ...size }).webp({ quality: 90, smartSubsample: true }).toFile(join(here, 'before.webp'));
await sharp(slide).extract({ left: 502, top: 520, ...size }).webp({ quality: 90, smartSubsample: true }).toFile(join(here, 'after.webp'));
