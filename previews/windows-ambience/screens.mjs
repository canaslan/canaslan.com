// Cuts the Windows Ambience card's four soundscape photos from Can's mock.
// Usage: node previews/windows-ambience/screens.mjs <mock image (1080 × 1080)> [wallpaper]
// The optional wallpaper is the Windows 10 default (hero) wallpaper Can supplied;
// it is saved 1600px wide as wallpaper.webp.
// Everything else in the scene (wallpaper, taskbar, flyout, icons, text) is drawn
// in code, so only the photos come from the mock, each at its full 387 × 130. The
// mock shows Wind Farm hovered, its play bar covering the photo's last 30px, so
// that strip is finished by extending its bottom edge down (the turbine poles run on).
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mock = process.argv[2];
const strips = { campus: 128, soundscapes: 295, 'wind-farm': 462, station: 629 };
const save = (image, name) => image.webp({ quality: 90, smartSubsample: true }).toFile(join(here, `${name}.webp`));
for (const [name, top] of Object.entries(strips)) {
  if (name === 'wind-farm') continue;
  await save(sharp(mock).extract({ left: 275, top, width: 387, height: 130 }), name);
}
// A soft dusk ground over the extension, so its streaks read as land at sunset.
const extended = await sharp(mock).extract({ left: 275, top: 462, width: 387, height: 100 })
  .extend({ bottom: 30, extendWith: 'copy' }).toBuffer();
const ground = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="387" height="34"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1d0e" stop-opacity="0"/><stop offset="0.45" stop-color="#3a1d0e" stop-opacity="0.75"/><stop offset="1" stop-color="#24120a" stop-opacity="0.95"/></linearGradient></defs><rect width="387" height="34" fill="url(#g)"/></svg>');
await save(sharp(extended).composite([{ input: ground, top: 96, left: 0 }]), 'wind-farm');
const wallpaper = process.argv[3];
if (wallpaper) {
  await sharp(wallpaper).resize({ width: 1600 }).webp({ quality: 82 }).toFile(join(here, 'wallpaper.webp'));
  console.log('Wrote wallpaper.webp');
}
console.log('Wrote', Object.keys(strips).map(n => `${n}.webp`).join(', '));
