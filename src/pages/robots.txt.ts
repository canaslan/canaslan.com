export const prerender = true;

export function GET({ site }: { site: URL | undefined }) {
  const origin = site ?? new URL('https://canaslan.com');
  const body = [
    // Content Signals (contentsignals.org): appear in search and AI answers,
    // but do not train AI models on this site (Can, December 2026).
    'User-agent: *',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    'Allow: /',
    `Sitemap: ${new URL('/sitemap.xml', origin)}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
