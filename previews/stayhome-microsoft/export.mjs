// Builds the #stayhome card's preview.
// Usage: node previews/stayhome-microsoft/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/playground/stayhome-microsoft.html, one self-contained page with the
// poster and people inlined. Rebuild them with screens.mjs if the frames change.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'stayhome-microsoft-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css', 'poster.png', ...[1, 2, 3, 4, 5, 6].map(n => `people-${n}.png`)]) {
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
const label = '#stayhome, an unofficial Microsoft campaign: the Windows logo drawn as a lit yellow window at night above the words #stayhome and the Microsoft logo. Silhouettes of people at home take turns in the window: a parent lifting a child, someone working at a desk, an older person with a cane, three people dancing, two people playing, and a person in a wheelchair.';
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>#stayhome</title><style>${css}</style><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/playground/stayhome-microsoft.html'), html);
console.log(`stayhome-microsoft.html: ${(html.length / 1024).toFixed(0)} KB`);
