import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Copies the brand repo's token files into src/tokens/brand/ and records the commit they came from.
// Usage: npm run tokens:sync -- [path/to/brand]   (defaults to $BRAND_DIR, then ../brand)

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const brand = path.resolve(process.argv[2] || process.env.BRAND_DIR || path.join(root, '../brand'));
const files = {
  'colors.tokens.json': 'identity/color/colors.tokens.json',
  'typography.tokens.json': 'identity/typography/typography.tokens.json',
  'layout.tokens.json': 'identity/layout/layout.tokens.json',
};
const dest = path.join(root, 'src/tokens/brand');

if (!fs.existsSync(path.join(brand, 'identity'))) {
  console.error(`No brand repo checkout at ${brand}. Pass its path, or set BRAND_DIR.`);
  process.exit(1);
}
fs.mkdirSync(dest, { recursive: true });
for (const [name, rel] of Object.entries(files)) fs.copyFileSync(path.join(brand, rel), path.join(dest, name));

const git = (...args) => execFileSync('git', ['-C', brand, ...args], { encoding: 'utf8' }).trim();
const source = {
  repo: 'canaslan/brand',
  commit: git('rev-parse', '--short', 'HEAD'),
  branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
  dirty: git('status', '--porcelain', '--', 'identity').length > 0,
  syncedAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(dest, 'SOURCE.json'), `${JSON.stringify(source, null, 2)}\n`);
console.log(`Synced brand tokens from ${source.repo}@${source.commit}${source.dirty ? ' (with uncommitted changes)' : ''}. Run npm run tokens next.`);
