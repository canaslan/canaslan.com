import { Marked } from 'marked';
import releases from './releases.json';

// The release notes from GitHub Releases, prepared for the Changelog page.
// releases.json is written by `npm run changelog:sync`; edit the notes on GitHub, not here.

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const marked = new Marked({
  renderer: {
    // Versions are h2 on the page, so headings inside the notes start at h3.
    heading({ tokens, depth }) {
      const level = Math.min(Math.max(depth, 2) + 1, 6);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:/.test(href) && new URL(href).hostname !== 'canaslan.com';
      return external
        ? `<a class="inline-link" href="${href}" target="_blank" rel="noopener noreferrer">${text}<span class="link__sr"> (opens in a new tab)</span></a>`
        : `<a class="inline-link" href="${href}">${text}</a>`;
    },
  },
});

/** The site uses curly quotes; notes written on GitHub usually have straight ones. */
const curlQuotes = (text: string) =>
  text.replace(/(\w)'(\w)/g, '$1’$2').replace(/"([^"\n]+)"/g, '“$1”');

export const changelog = releases.map(({ version, name, date, notes }) => {
  const title = name.replace(version, '').replace(/^\s*[—–:-]\s*/, '');
  // Most notes open by repeating the release's name as a heading; the page already shows it.
  const [firstLine, ...rest] = notes.split('\n');
  const repeatsName = /^#+\s/.test(firstLine) && firstLine.endsWith(title);
  return {
    version,
    title: curlQuotes(title),
    date,
    dateLabel: dateFormat.format(new Date(date)),
    html: marked.parse(curlQuotes(repeatsName ? rest.join('\n').trim() : notes), { async: false }),
  };
});
