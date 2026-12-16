// Builds the Acem takeaway cup card's preview.
// Usage: node previews/acem-tea-cup/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/playground/acem-tea-cup.html, one self-contained page with the
// render layers inlined. Rebuild them with screens.mjs if the render changes.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'acem-tea-cup-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'set.webp', 'lid.webp']) {
  await copyFile(join(source, name), join(scratch, name));
}

await build({
  entryPoints: [join(scratch, 'scene.tsx')],
  outfile: join(scratch, 'out.js'),
  bundle: true, minify: true, jsx: 'automatic',
  loader: { '.webp': 'dataurl' },
  nodePaths: [join(stageshow, 'node_modules')],
});

const css = await readFile(join(scratch, 'out.css'), 'utf8');
const js = (await readFile(join(scratch, 'out.js'), 'utf8')).replaceAll('</script', '<\\/script');
const label = 'Acem Takeaway Tea Cup: three stacked white paper cups with red rims and a matching saucer, decorated with red and gold ornaments. A white lid floats above the cups, drifting down towards them and back up.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Acem Takeaway Tea Cup</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/playground/acem-tea-cup.html'), html);
console.log(`acem-tea-cup.html: ${(html.length / 1024).toFixed(0)} KB`);
