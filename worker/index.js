// A thin Worker in front of the static site, for AI agents:
// - Markdown for agents: a request with Accept: text/markdown gets the page's
//   Markdown copy (written at build time by scripts/markdown-for-agents.mjs).
//   Browsers still get HTML.
// - Link headers (RFC 8288) on pages, pointing agents to the sitemap and to the
//   Markdown copy.
// Everything else is the static site, served as before. wrangler.jsonc limits
// which paths reach this Worker (run_worker_first).

const SITEMAP_LINK = '</sitemap.xml>; rel="sitemap"; type="application/xml"';

// Page paths only: "/", "/readme", "/work/principles/". Files (anything with an
// extension in the last segment) pass straight through.
function isPagePath(pathname) {
  return !/\.[a-z0-9]+$/i.test(pathname.split('/').pop());
}

function markdownPath(pathname) {
  return `${pathname.replace(/\/?$/, '/')}index.md`;
}

// True when the client prefers Markdown: text/markdown is listed with q > 0.
function wantsMarkdown(accept) {
  if (!accept) return false;
  return accept.split(',').some((part) => {
    const [type, ...params] = part.trim().toLowerCase().split(';').map((s) => s.trim());
    if (type !== 'text/markdown') return false;
    const q = params.find((p) => p.startsWith('q='));
    return !q || Number(q.slice(2)) > 0;
  });
}

function withHeaders(response, extra) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(extra)) {
    if (name === 'Vary') {
      const vary = headers.get('Vary');
      headers.set('Vary', vary && !/\baccept\b/i.test(vary) ? `${vary}, Accept` : value);
    } else {
      headers.set(name, value);
    }
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

// Cloudflare preview and workers.dev aliases stay out of search, whether or not
// public/_headers applies to responses from this Worker.
function previewHeaders(url) {
  return url.hostname.endsWith('.workers.dev') ? { 'X-Robots-Tag': 'noindex' } : {};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method;
    if ((method !== 'GET' && method !== 'HEAD') || !isPagePath(url.pathname)) {
      return env.ASSETS.fetch(request);
    }

    const mdUrl = new URL(markdownPath(url.pathname), url);
    const md = await env.ASSETS.fetch(new Request(mdUrl, { method }));
    const hasMarkdown = md.ok;

    if (hasMarkdown && wantsMarkdown(request.headers.get('Accept'))) {
      const body = method === 'HEAD' ? null : await md.text();
      const headers = new Headers({
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': md.headers.get('Cache-Control') || 'public, max-age=0, must-revalidate',
        'Vary': 'Accept',
        'Link': [
          `<${url.pathname}>; rel="alternate"; type="text/html"`,
          SITEMAP_LINK,
        ].join(', '),
        ...previewHeaders(url),
      });
      // Rough token count (about four characters per token), as Cloudflare's
      // own Markdown for Agents reports it.
      if (body !== null) headers.set('x-markdown-tokens', String(Math.ceil(body.length / 4)));
      return new Response(body, { status: 200, headers });
    }

    const page = await env.ASSETS.fetch(request);
    const isHtml = (page.headers.get('Content-Type') || '').includes('text/html');
    if (!isHtml) return page;

    const links = [SITEMAP_LINK];
    if (hasMarkdown) links.unshift(`<${mdUrl.pathname}>; rel="alternate"; type="text/markdown"`);
    return withHeaders(page, {
      'Link': links.join(', '),
      'Vary': 'Accept',
      ...previewHeaders(url),
    });
  },
};
