// Builds the Open shift card's preview.
// Usage: node previews/open-shift/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/projects/open-shift.html, one self-contained page with the screens inlined.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'open-shift-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'schedule.webp', 'dialog.webp']) await copyFile(join(source, name), join(scratch, name));

await build({
  entryPoints: [join(scratch, 'scene.tsx')],
  outfile: join(scratch, 'out.js'),
  bundle: true, minify: true, jsx: 'automatic',
  loader: { '.webp': 'dataurl' },
  nodePaths: [join(stageshow, 'node_modules')],
});

const css = await readFile(join(scratch, 'out.css'), 'utf8');
const js = (await readFile(join(scratch, 'out.js'), 'utf8')).replaceAll('</script', '<\\/script');
const label = 'Kolay IK shift management: an open shift on the weekly schedule is opened in the Open Shift dialog and saved.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Kolay IK open shift</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/projects/open-shift.html'), html);
console.log(`open-shift.html: ${(html.length / 1024).toFixed(0)} KB`);
