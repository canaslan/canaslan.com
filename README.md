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
- **Deprecated names** such as `--link-default`, `--icon-m` and `--viewport-content-max` are generated as aliases at the end of the `:root` block. They're removed as components move to the brand names.

## Layout contract

The approved Figma layout uses one grid on the whole page frame:

- **Desktop, 1024 px and above:** 12 stretch columns, zero margins/gutters; main content in columns 4–9. Navigation sits independently at the top left with a 16 px inset and does not shift the grid.
- **Below 1024 px:** one stretch column, 16 px margins, zero gutter; overlay navigation.
- Figma styles: `Layout/Desktop/Page` and `Layout/Mobile/Page`.

**Code migration is pending.** The website still uses a separate sidebar plus a padded content grid. See the [layout contract](docs/layout/README.md) for reference sizes, current implementation differences and migration checks.

## Customize

- **Home** — `src/pages/index.astro`
- **About** — `src/pages/about.astro`
- **Projects** — edit the `projects` array in `src/pages/projects.astro`
- **Contact** — update links in `src/pages/contact.astro`
- **Layout & styles** — `src/layouts/Layout.astro`
- **Design tokens** — the brand repo, vendored in `src/tokens/brand/`; `src/styles/tokens.css` is generated
- **Site URL** — `astro.config.mjs` (`site` field)
