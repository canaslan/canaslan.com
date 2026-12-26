import { getPosts } from '../../data/blog';

export const prerender = true;

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A plain RSS 2.0 feed of published posts, so readers can follow the blog in a feed reader.
export async function GET({ site }: { site: URL | undefined }) {
  const origin = site ?? new URL('https://canaslan.com');
  const posts = (await getPosts()).filter((post) => !post.data.draft);
  const blogUrl = new URL('/blog/', origin).toString();

  const items = posts
    .map((post) => {
      const url = new URL(`/blog/${post.id}/`, origin).toString();
      return [
        '    <item>',
        `      <title>${escape(post.data.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${post.data.date.toUTCString()}</pubDate>`,
        post.data.description ? `      <description>${escape(post.data.description)}</description>` : '',
        ...post.data.tags.map((tag) => `      <category>${escape(tag)}</category>`),
        '    </item>',
      ].filter(Boolean).join('\n');
    })
    .join('\n');

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Can Aslan — Blog</title>',
    `    <link>${blogUrl}</link>`,
    '    <description>Writing and notes on design, systems, and practice.</description>',
    '    <language>en</language>',
    `    <atom:link href="${new URL('/blog/rss.xml', origin)}" rel="self" type="application/rss+xml" />`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].filter(Boolean).join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
