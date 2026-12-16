// Cuts the MacBook campaign poster (600 × 848) into the layers the card animates:
// the two headline lines, the MacBook and the Apple logo, each a full-width strip
// of the poster on its white. The scene multiplies them onto white, so each strip's
// white disappears and strips can pass over one another.
// Usage: node previews/macbook-campaign/screens.mjs <poster image>
import sharp from 'sharp';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const poster = process.argv[2];
// Bands found by scanning the poster's rows for ink, with a few px to spare.
const layers = { line1: [170, 252], line2: [257, 340], macbook: [356, 677], logo: [765, 821] };
for (const [name, [top, bottom]] of Object.entries(layers)) {
  await sharp(poster).extract({ left: 0, top, width: 600, height: bottom - top }).png().toFile(join(here, `${name}.png`));
}
console.log('Wrote', Object.keys(layers).map(n => `${n}.png`).join(', '));
