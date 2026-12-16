// Builds the Windows Ambience card's preview.
// Usage: node previews/windows-ambience/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/playground/windows-ambience.html, one self-contained page with the
// photos inlined. Rebuild the photos first with screens.mjs if the mock changes.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'windows-ambience-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'campus.webp', 'soundscapes.webp', 'wind-farm.webp', 'station.webp', 'wallpaper.webp']) {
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
const label = 'Windows Ambience, a Windows 10 concept: the volume flyout opens from the taskbar with ambient soundscapes above the device volume. Wind Farm is played and the headphones are turned down.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Windows Ambience</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;600&display=swap"><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/playground/windows-ambience.html'), html);
console.log(`windows-ambience.html: ${(html.length / 1024).toFixed(0)} KB`);
