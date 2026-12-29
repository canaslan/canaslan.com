/**
 * Renders the social card (the image shown when a link to the site is shared):
 *   node previews/social-card/export.mjs
 *
 * Uses the site's own tokens and skyline script, in the skyline's still (reduced motion)
 * frame, so the card always matches the home page. Needs Google Chrome (set CHROME to use
 * another Chromium) and a connection for the fonts.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const html = read('previews/social-card/card.html')
  .replace('/*TOKENS*/', () => read('src/styles/tokens.css'))
  .replace('/*SKYLINE*/', () => stripTypeScriptTypes(read('src/scripts/skyline.ts')));

const work = mkdtempSync(join(tmpdir(), 'social-card-'));
try {
  const page = join(work, 'card.html');
  writeFileSync(page, html);
  for (const [scale, out] of [[1, 'public/social-card.png'], [2, 'src/assets/social-card-x2.png']]) {
    execFileSync(chrome, [
      '--headless=new',
      `--user-data-dir=${join(work, `profile-${scale}`)}`,
      '--no-first-run',
      '--hide-scrollbars',
      '--force-prefers-reduced-motion',
      `--force-device-scale-factor=${scale}`,
      '--window-size=1200,630',
      '--virtual-time-budget=8000',
      `--screenshot=${join(root, out)}`,
      pathToFileURL(page).href,
    ], { stdio: 'ignore', timeout: 60_000 });
    console.log(`Wrote ${out}`);
  }
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
