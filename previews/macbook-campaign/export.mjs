// Builds the MacBook campaign card's preview.
// Usage: node previews/macbook-campaign/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/playground/macbook-campaign.html, one self-contained page with the
// poster layers inlined. Rebuild them with screens.mjs if the poster changes.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'macbook-campaign-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'line1.png', 'line2.png', 'macbook.png', 'logo.png']) {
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
const label = 'Apple MacBook campaign poster: the headline “All you need to change the world” comes into focus line by line, a MacBook Pro seen from above rises into place beneath it, and the Apple logo fades in at the bottom.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>MacBook campaign</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/playground/macbook-campaign.html'), html);
console.log(`macbook-campaign.html: ${(html.length / 1024).toFixed(0)} KB`);
