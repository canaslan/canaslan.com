// Builds the Solar System Gradients card's preview.
// Usage: node previews/solar-system-gradients/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/playground/solar-system-gradients.html, one self-contained page with the
// planets inlined. Rebuild them with screens.mjs if the cover changes.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'solar-system-gradients-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', ...['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].map(n => `${n}.png`)]) {
  await copyFile(join(source, name), join(scratch, name));
}

await build({
  entryPoints: [join(scratch, 'scene.tsx')],
  outfile: join(scratch, 'out.js'),
  bundle: true, minify: true, jsx: 'automatic',
  loader: { '.png': 'dataurl' },
  nodePaths: [join(stageshow, 'node_modules')],
});

const css = await readFile(join(scratch, 'out.css'), 'utf8');
const js = (await readFile(join(scratch, 'out.js'), 'utf8')).replaceAll('</script', '<\\/script');
const label = 'Solar System Gradients: the Sun and nine planets, each a soft horizontal gradient, orbiting anticlockwise on black, from Mercury, the fastest, out to Pluto, the slowest.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Solar System Gradients</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/playground/solar-system-gradients.html'), html);
console.log(`solar-system-gradients.html: ${(html.length / 1024).toFixed(0)} KB`);
