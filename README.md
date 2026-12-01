# can-aslan

Personal website built with [Astro](https://astro.build).

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

## Build

```bash
npm run build
npm run preview
```

Review the built site at [http://localhost:4322](http://localhost:4322). This dedicated preview port lets the development server run alongside it. If another preview already uses 4322, Astro picks the next free port: use the address it reports. Rebuild after edits to refresh the preview.

## Deployment

See [Cloudflare deployment](docs/deployment.md) for build settings, previews, release verification, and rollback.

## Design tokens

All tokens come from the [brand repo](https://github.com/canaslan/brand), the single source of truth for tokens in code; the website defines none of its own. Design, including components and their guidelines, lives in the Can Aslan design system on Claude.

The brand token files are vendored in `src/tokens/brand/`, with the commit they came from in `src/tokens/brand/SOURCE.json`. To update them:

```bash
npm run tokens:sync -- ../brand   # copy the brand repo's token files (path defaults to $BRAND_DIR, then ../brand)
npm run tokens                    # regenerate src/styles/tokens.css and breakpoints.css
```

`npm run tokens` also runs before `dev` and `build`. Never edit the generated CSS.

- **Colour** (e.g. `--text-primary`, `--link-active`, `--button-standard-background-resting`): semantic tokens switch between light and dark via `data-theme` and `prefers-color-scheme`; primitives (e.g. `--orange-500`, `--grey-900`) are shared.
- **Typography** (e.g. `--font-weight-ui`, `--line-height-mono-regular`): fixed sizes compile to `rem` (16px root).
- **Fluid type** (e.g. `--fluid-h1`, `--fluid-body`, `--fluid-ui-l`): `clamp()` sizes that grow with the viewport. Every maximum is at most 2.5× its minimum, so text stays resizable to 200%.
- **Layout** (e.g. `--spacing-3`, `--radius-medium`, `--icon-size-m`, `--viewport-m`, `--content-main-width`).
- **Breakpoints:** see `src/styles/breakpoints.css` for the literal `@media` values.
- **No website-only names.** Every variable comes from the brand repo. If a migration ever needs a temporary alias, add it to the `compat` list in `scripts/generate-tokens.mjs` and remove it once nothing uses it.

## Layout contract

One grid on the whole page, implemented in `src/styles/layout.css`:

- **Desktop, 1024 px and above:** 12 stretch columns, zero margins/gutters; main content in columns 4–9 (half the viewport, capped at 1280 px). Navigation sits independently at the top left with a 16 px inset and does not shift the grid.
- **Below 1024 px:** one stretch column, 16 px margins, zero gutter; overlay navigation.
- Running text keeps to a 40em reading measure.

See the [layout contract](docs/layout/README.md) for reference sizes and implementation notes.

## Customize

- **Home** — `src/pages/index.astro`
- **About** — `src/pages/about.astro`
- **Projects** — edit the `projects` array in `src/pages/projects.astro`
- **Contact** — update links in `src/pages/contact.astro`
- **Layout & styles** — `src/layouts/Layout.astro`
- **Design tokens** — the brand repo, vendored in `src/tokens/brand/`; `src/styles/tokens.css` is generated
- **Site URL** — `astro.config.mjs` (`site` field)
