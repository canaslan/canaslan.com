// Markdown for agents: after the build, write a Markdown copy of each indexable
// page next to its HTML (dist/readme/index.html -> dist/readme/index.md).
// worker/index.js serves these copies to requests that send Accept: text/markdown.
// turndown is a build-time dependency only; nothing here ships to visitors.
import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import TurndownService from 'turndown';

// Elements that carry no reading content for an agent.
const REMOVE = [
  'script', 'style', 'noscript', 'template', 'svg', 'iframe', 'button', 'canvas',
  'video', 'audio', 'form', 'dialog', 'source',
  '[aria-hidden="true"]', '[hidden]', '.link__sr', 'nav[aria-label="Breadcrumb"]', '.post-outline',
];

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '_astro') out.push(...(await htmlFiles(path)));
    } else if (entry.name === 'index.html') {
      out.push(path);
    }
  }
  return out;
}

function attr(html, pattern) {
  const match = html.match(pattern);
  return match ? decode(match[1]) : '';
}

function decode(text) {
  return text
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

function yamlString(text) {
  return JSON.stringify(text);
}

function makeTurndown(site) {
  const td = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
  });
  const selector = REMOVE.join(',');
  td.remove((node) => node.nodeType === 1 && node.matches(selector));

  // Absolute links and images, so the Markdown works away from the site.
  const absolute = (href) => {
    try { return new URL(href, site).href; } catch { return href; }
  };
  td.addRule('absoluteLinks', {
    filter: (node) => node.nodeName === 'A' && node.getAttribute('href'),
    replacement: (content, node) => {
      const text = content.replace(/\s+/g, ' ').trim();
      // In-page jumps ("Back to top") mean nothing outside the page.
      if (node.getAttribute('href').startsWith('#')) return '';
      return text ? `[${text}](${absolute(node.getAttribute('href'))})` : '';
    },
  });
  td.addRule('absoluteImages', {
    filter: 'img',
    replacement: (_content, node) => {
      const alt = (node.getAttribute('alt') || '').trim();
      return alt ? `\n\n![${alt}](${absolute(node.getAttribute('src'))})\n\n` : '';
    },
  });

  // A line break inside a heading would end the Markdown heading early.
  td.addRule('headingBreaks', {
    filter: (node) => node.nodeName === 'BR' && node.closest && node.closest('h1,h2,h3,h4,h5,h6'),
    replacement: () => ' ',
  });

  // Blog side notes sit inside the sentence that cites them: turn each back into a Markdown
  // footnote, with the notes listed at the end of the page (see writeMarkdownCopies).
  const hasClass = (node, name) => node.nodeType === 1 && node.classList.contains(name);
  td.addRule('sidenoteNumbers', {
    filter: (node) => hasClass(node, 'sidenote-ref__number'),
    replacement: (content) => `[^${content.trim()}]`,
  });
  td.addRule('sidenotes', {
    filter: (node) => hasClass(node, 'sidenote'),
    replacement: (content, node) => {
      const number = node.querySelector('.sidenote__number')?.textContent.trim();
      const text = content.replace(/\s+/g, ' ').trim().replace(new RegExp(`^${number}\\s*`), '');
      td.sidenotes.push(`[^${number}]: ${text}`);
      return '';
    },
  });

  // InfoTable: a heading row then label/value rows. Reads best as a list.
  td.addRule('infoTable', {
    filter: 'table',
    replacement: (_content, node) => {
      const clean = (el) => td.turndown(el.innerHTML).replace(/\s+/g, ' ').trim();
      // A single heading cell titles the table; several are just column names.
      const heads = node.querySelectorAll('thead th');
      const head = heads.length === 1 ? heads[0] : null;
      const lines = [];
      if (head) lines.push(`**${clean(head)}**`, '');
      for (const row of Array.from(node.querySelectorAll('tbody tr'))) {
        const label = row.querySelector('th');
        const cells = Array.from(row.querySelectorAll('td')).map(clean).filter(Boolean);
        if (!cells.length) continue;
        lines.push(label ? `- ${clean(label)}: ${cells.join(' · ')}` : `- ${cells.join(' · ')}`);
      }
      return `\n\n${lines.join('\n')}\n\n`;
    },
  });
  return td;
}

export async function writeMarkdownCopies(distDir, site) {
  const td = makeTurndown(site);
  const written = [];
  for (const file of await htmlFiles(distDir)) {
    const html = await readFile(file, 'utf8');
    // Only pages meant for search: skip noindex pages such as /about.
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
    if (!main) continue;

    // Headings built from stacked spans (the Readme intro) need spaces between lines.
    const content = main[1].replace(/<\/span>\s*<span\b/g, '</span> <span');

    const route = '/' + relative(distDir, file).split(sep).slice(0, -1).join('/');
    const url = new URL(route === '/' ? '/' : `${route}/`, site).href;
    const title = attr(html, /<title>([^<]*)<\/title>/);
    const description = attr(html, /<meta name="description" content="([^"]*)"/);
    td.sidenotes = [];
    const text = td.turndown(content);
    const body = [text, ...new Set(td.sidenotes)].join('\n\n')
      .replace(/(\[\^\d+\])  +/g, '$1 ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    const frontMatter = [
      '---',
      `title: ${yamlString(title)}`,
      description && `description: ${yamlString(description)}`,
      `url: ${url}`,
      '---',
    ].filter(Boolean).join('\n');

    const target = file.replace(/\.html$/, '.md');
    await writeFile(target, `${frontMatter}\n\n${body}\n`);
    written.push({ path: relative(distDir, target), url });
  }
  return written;
}

// The Markdown copies duplicate their HTML pages, so tell search engines to
// keep them out of results and treat the HTML page as the canonical one.
async function writeSearchHeaders(distDir, copies) {
  const rules = copies.map(({ path, url }) => [
    `/${path.split(sep).join('/')}`,
    '  X-Robots-Tag: noindex',
    `  Link: <${url}>; rel="canonical"`,
  ].join('\n'));
  if (!rules.length) return;
  await appendFile(join(distDir, '_headers'), [
    '',
    '# Markdown copies for agents: not for search results (added at build time).',
    ...rules,
    '',
  ].join('\n\n'));
}

export default function markdownForAgents() {
  let site;
  return {
    name: 'markdown-for-agents',
    hooks: {
      'astro:config:done': ({ config }) => { site = config.site; },
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const written = await writeMarkdownCopies(distDir, site);
        await writeSearchHeaders(distDir, written);
        logger.info(`Wrote ${written.length} Markdown copies for agents`);
      },
    },
  };
}
