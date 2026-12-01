// Builds the System design card's preview.
// Usage: node previews/system-design/export.mjs <installed Stageshow directory>
// (the Stageshow skill folder with its dependencies installed). Writes
// src/assets/projects/system-design.html, one self-contained page with the
// website's tokens and fonts inlined.
import { build } from 'esbuild';
import { copyFile, cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { diagram } from './diagram.mjs';

const source = dirname(fileURLToPath(import.meta.url));
const site = resolve(source, '../..');
const stageshow = resolve(process.argv[2] ?? '');
const scratch = await mkdtemp(join(tmpdir(), 'system-design-stageshow-'));
await cp(join(stageshow, 'kit'), join(scratch, 'kit'), { recursive: true });
for (const name of ['scene.tsx', 'scene.css']) await copyFile(join(source, name), join(scratch, name));
await writeFile(join(scratch, 'diagram.json'), JSON.stringify({ svg: diagram() }));

await build({
  entryPoints: [join(scratch, 'scene.tsx')],
  outfile: join(scratch, 'out.js'),
  bundle: true, minify: true, jsx: 'automatic',
  nodePaths: [join(stageshow, 'node_modules')],
});

const font = async (file, family, weight) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${(await readFile(join(source, file))).toString('base64')}) format("woff2")}`;
const tokens = await readFile(join(site, 'src/styles/tokens.css'), 'utf8');
const css = tokens
  + await font('inter-latin-600-normal.woff2', 'Inter', 600)
  + await font('jetbrains-mono-latin-400-normal.woff2', 'JetBrains Mono', 400)
  + await readFile(join(scratch, 'out.css'), 'utf8');
const js = (await readFile(join(scratch, 'out.js'), 'utf8')).replaceAll('</script', '<\\/script');
// Follow the site's light/dark mode: copy data-theme from the Work page that embeds
// this preview, and keep copying it when the visitor switches. Opened on its own,
// the preview stays light.
const theme = `(()=>{const r=document.documentElement;let p;try{p=window.parent!==window&&window.parent.document.documentElement}catch(e){}if(!p)return;const s=()=>{const t=p.dataset.theme==='dark'?'dark':'light';r.dataset.theme=t;r.style.colorScheme=t};s();new MutationObserver(s).observe(p,{attributes:true,attributeFilter:['data-theme']})})()`;
const label = 'System design diagram for the SRA for MATs reporting: from the context selector and side navigation, through the trust dashboard, filters and visuals, to drilling into a centre page and exporting.';
const html = `<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>SRA for MATs reporting relationships</title><style>${css}</style><script>${theme}</script><main id="scene" role="img" aria-label="${label}"></main><script>${js}</script></html>`;
await writeFile(join(site, 'src/assets/projects/system-design.html'), html);
console.log(`system-design.html: ${(html.length / 1024).toFixed(0)} KB`);
