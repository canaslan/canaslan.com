# Agent discovery

How the site helps AI agents find and read it. Checked against [isitagentready.com](https://isitagentready.com) (December 2026).

## What the site does

- **Content Signals** in `robots.txt` (`src/pages/robots.txt.ts`): `search=yes, ai-input=yes, ai-train=no`. The site can appear in search and be quoted in AI answers, but should not be used to train models (Can, December 2026).
- **Markdown for agents**: after each build, `scripts/markdown-for-agents.mjs` (an Astro integration) writes a Markdown copy of every indexable page next to its HTML, such as `dist/readme/index.md`. Pages marked `noindex` (like `/about` and the 404 page) get none. A request with `Accept: text/markdown` gets the copy with `Content-Type: text/markdown` and an `x-markdown-tokens` estimate; browsers still get HTML.
- **Link headers** (RFC 8288) on every page: the sitemap, and the Markdown copy where there is one.

The last two are served by a small Worker, `worker/index.js`, in front of the static assets. `run_worker_first` in `wrangler.jsonc` sends only page requests to it; `/_astro/`, `/images/` and `/icons/` are served straight from the assets.

## What the site leaves out, and why

The scanner also checks for an API catalog, an MCP server card, WebMCP tools, an ARD manifest, an agent skills index and DNS-AID records. Each describes an API or agent service the site doesn't run, so publishing them would advertise things that don't exist. Revisit them if the site ever offers one.

## Checking it

Build, then run the Worker locally (`npm run preview` serves the static files only, without the Worker):

```bash
npm run build && npx wrangler dev --port 8799
```

```bash
curl -sI http://localhost:8799/ | grep -i link
```

```bash
curl -s -H "Accept: text/markdown" http://localhost:8799/readme/
```
