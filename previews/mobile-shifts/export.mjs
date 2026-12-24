// Builds the Mobile shifts card's preview.
// Usage: node previews/mobile-shifts/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/projects/mobile-shifts.html, one self-contained page with the screens inlined.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'mobile-shifts-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'phone.webp', 'details-header.webp', 'details-content.webp', 'store-header.webp', 'store-content.webp']) await copyFile(join(source, name), join(scratch, name));

await build({
  entryPoints: [join(scratch, 'scene.tsx')],
  outfile: join(scratch, 'out.js'),
  bundle: true, minify: true, jsx: 'automatic',
  loader: { '.webp': 'dataurl' },
  nodePaths: [join(stageshow, 'node_modules')],
});

const css = await readFile(join(scratch, 'out.css'), 'utf8');
const js = (await readFile(join(scratch, 'out.js'), 'utf8')).replaceAll('</script', '<\\/script');
const label = 'Two phones side by side in the Kolay IK mobile app. The first scrolls through a shift’s details, from its times, break and location to the colleagues working on it. The second scrolls through a store’s schedule, from this week’s shifts to the weeks after.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Kolay IK mobile shifts</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/projects/mobile-shifts.html'), html);
console.log(`mobile-shifts.html: ${(html.length / 1024).toFixed(0)} KB`);
