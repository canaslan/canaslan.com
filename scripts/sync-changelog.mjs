import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Copies the notes of every published GitHub release into src/data/releases.json, which the
// Changelog page reads. A draft release is included only when it is for the version in
// siteVersion, so a new version ships with its own notes: the release itself is published
// after the site is live. Needs the GitHub CLI, signed in.
// Usage: npm run changelog:sync

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dest = path.join(root, 'src/data/releases.json');
const siteVersion = fs
  .readFileSync(path.join(root, 'src/data/navigation.ts'), 'utf8')
  .match(/siteVersion = '([^']+)'/)?.[1];

const pages = JSON.parse(
  execFileSync('gh', ['api', '--paginate', '--slurp', 'repos/canaslan/canaslan.com/releases?per_page=100'], {
    encoding: 'utf8',
  }),
);

const releases = pages
  .flat()
  .filter((release) => !release.prerelease && (!release.draft || release.tag_name === siteVersion))
  .map((release) => ({
    version: release.tag_name,
    name: release.name,
    // A draft has no publishing date yet, so it takes today's. Syncing again later corrects it.
    date: (release.published_at ?? new Date().toISOString()).slice(0, 10),
    notes: release.body.replace(/\r\n/g, '\n').trim(),
  }))
  .sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }));

if (!releases.some(({ version }) => version === siteVersion)) {
  console.error(`No GitHub release or draft for ${siteVersion}, the version shown in the navigation. Draft it first.`);
  process.exit(1);
}

fs.writeFileSync(dest, `${JSON.stringify(releases, null, 2)}\n`);
console.log(`Synced ${releases.length} releases, up to ${releases[0].version}.`);
