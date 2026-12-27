import { getPosts, getTags, tagHref } from '../data/blog';
import { products, productHref } from '../data/work';

export const prerender = true;

const indexableRoutes = [
  '/',
  '/changelog/',
  '/colophon/',
  '/contact/',
  '/principles/',
  '/work/',
  ...products.map(({ slug }) => productHref(slug)),
  '/readme/',
  '/playground/',
  '/research/',
  '/blog/',
];

export async function GET({ site }: { site: URL | undefined }) {
  const origin = site ?? new URL('https://canaslan.com');
  const posts = (await getPosts()).filter((post) => !post.data.draft);
  const tagRoutes = getTags(posts).map(({ tag }) => tagHref(tag));
  const urls = [...indexableRoutes, ...posts.map((post) => `/blog/${post.id}/`), ...tagRoutes]
    .map((route) => `  <url><loc>${new URL(route, origin)}</loc></url>`)
    .join('\n');
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
