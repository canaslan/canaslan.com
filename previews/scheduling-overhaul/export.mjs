// Builds the scheduling overhaul card's before/after preview.
// Usage: node previews/scheduling-overhaul/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/projects/scheduling-overhaul.html, one self-contained page with the
// screens, the website's tokens and the label font inlined.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'scheduling-overhaul-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'before.webp', 'after.webp']) await copyFile(join(source, name), join(scratch, name));

await build({
  entryPoints: [join(scratch, 'scene.tsx')],
  outfile: join(scratch, 'out.js'),
  bundle: true, minify: true, jsx: 'automatic',
  loader: { '.webp': 'dataurl' },
  nodePaths: [join(stageshow, 'node_modules')],
});

const mono = (await readFile(join(source, '../system-design/jetbrains-mono-latin-400-normal.woff2'))).toString('base64');
const css = await readFile(join(site, 'src/styles/tokens.css'), 'utf8')
  + `@font-face{font-family:"JetBrains Mono";font-weight:400;font-display:block;src:url(data:font/woff2;base64,${mono}) format("woff2")}`
  + await readFile(join(scratch, 'out.css'), 'utf8');
const js = (await readFile(join(scratch, 'out.js'), 'utf8')).replaceAll('</script', '<\\/script');
const label = 'Kolay IK weekly shift schedule, before and after the redesign. Before: shifts are unlabelled coloured blocks. After: each shift card shows its start and end times.';
const html = `<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Kolay IK weekly schedule, before and after</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/projects/scheduling-overhaul.html'), html);
console.log(`scheduling-overhaul.html: ${(html.length / 1024).toFixed(0)} KB`);
