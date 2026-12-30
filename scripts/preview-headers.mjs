// Embedded previews (dist/_astro/*.html) are parts of a page, not pages: after the
// build, tell search engines to keep them out of results. Their names change with
// their content, so the rules are written at build time.
import { appendFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export default function previewHeaders() {
  return {
    name: 'preview-headers',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const files = (await readdir(join(distDir, '_astro'))).filter((name) => name.endsWith('.html')).sort();
        if (!files.length) return;
        // Cloudflare serves these files without the .html extension.
        const rules = files.map((name) => `/_astro/${name.replace(/\.html$/, '')}\n  X-Robots-Tag: noindex`);
        await appendFile(join(distDir, '_headers'), [
          '',
          '# Embedded previews: not for search results (added at build time).',
          ...rules,
          '',
        ].join('\n\n'));
        logger.info(`Kept ${files.length} embedded previews out of search`);
      },
    },
  };
}
