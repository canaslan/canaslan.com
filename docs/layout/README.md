# Website layout contract: Figma and code

Approved design direction: 17 October 2026. **The website CSS implements this contract** (see [Implementation](#implementation)). It replaces the earlier sidebar-offset and nested inner-grid layout. The design system on Claude is now the source of design; the Figma guides below are kept as a historical reference.

## Apply the guide to the whole page frame

No nested frame is required to apply these guides.

### Desktop: 1024 px and above

Select the page frame and apply **Layout/Desktop/Page**:

- Columns: 12, alignment: Stretch.
- Outer margin: 0; gutter: 0.
- The grid spans the entire page, including the area behind navigation.
- Main content occupies columns 4–9: 50% of the viewport width, centered on the whole page.
- Navigation sits independently at the top left with its existing 16 px inset. Its intrinsic width does not shift or shrink the page grid.
- Navigation must not cover main content. The first three columns provide its surrounding space, but do not prescribe a fixed navigation width.

For viewport width V: each column is V/12, main starts at V/4 and has width V/2. In a future 12-track CSS implementation, columns 4–9 correspond to grid lines 4 / 10. The three equal groups are 3 / 6 / 3 columns, or proportions 1 / 2 / 1, across the full viewport.

The 1024, 1440 and 1768 styles under **Layout/Desktop/Page presets** have the same stretch settings. They are retained with their existing style IDs so linked frames receive the update. Use the single Layout/Desktop/Page style for new desktop frames; width-specific calculations are unnecessary.

Do not subtract sidebar width, use a left-offset guide, or add the previous fluid horizontal padding to this grid. Zero grid margin does not remove the navigation's own padding or component spacing.

### Mobile and tablet: below 1024 px

Select the page frame and apply **Layout/Mobile/Page**:

- Columns: 1, alignment: Stretch.
- Outer margin: 16 px; gutter: 0.
- Hide desktop navigation; use the existing overlay navigation pattern.
- Main content fills the available width, V − 32 px.

The 768 px reference still uses the mobile shell. The former zero-margin inner mobile guide is retained under **Legacy/Layout/Mobile/Inner tracks** for existing consumers; do not apply it to a new full-page mobile frame.

## Reference sizes

- 320 / xxs: mobile, 16 px margins, 288 px available content.
- 480 / xs: mobile, 16 px margins, 448 px available content.
- 768 / s: mobile, 16 px margins, 736 px available content.
- 1024 / m: desktop, zero margins; main x = 256 px, width = 512 px.
- 1440 / l: desktop, zero margins; main x = 360 px, width = 720 px.
- 1768 / l-wide: desktop, zero margins; main x = 442 px, width = 884 px. Body and interface text start growing.
- 2560 / xl: desktop, zero margins; main x = 640 px, width = 1280 px (`content-max-width`). From here the grid stops growing and centres.

These are reference frames, not six different shell layouts. Check 1023 and 1024 px together at implementation time, including enlarged text and long navigation labels.

## Page structure and remaining design decisions

The default desktop content placement, including the approved Contact example, is columns 4–9. Navigation and content share the full-page coordinate system. Layout guides are alignment aids; they do not move content or implement responsive behavior themselves.

Home can retain vertical centering. Other pages retain their appropriate vertical rhythm; this agreement changes horizontal placement, not typography, component spacing or theme behavior.

Wider templates require a separately agreed column span and safe clearance from navigation. Do not transfer the old all-tracks wide rule onto the new full-page grid: that could place content underneath navigation. Existing 960/1024 px content caps and the InfoTable 600 px cap are current implementation details, not blanket approval to widen all content to the six-column boundary. Component width changes and any ultra-wide cap should be decided during the code migration.

## Implementation

[src/styles/layout.css](../../src/styles/layout.css) implements the contract with brand tokens from `src/tokens/brand/layout.tokens.json`:

- **Below 1024 px** (`viewport-m`, written as `64em` in media queries): the mobile shell. One column, `page-margin-mobile` (16 px) on both sides, desktop navigation hidden, and a fixed 56 px top bar (`--mobile-bar-height`) with the page trail and the overlay menu's button. Content starts below the bar, except Home's centred hero. [nav.ts](../../src/scripts/nav.ts) switches the overlay at the same width (`viewport.mobile-max`).
- **From 1024 px:** `.content-area` is a 12-track grid (`columns-desktop`) with zero margins and gutters (`page-margin-desktop`). `.content-main` spans `content-main-columns` (grid lines 4 / 10), so it is half the viewport. The grid's width is capped at twice `content-max-width`, so above 2560 px the main column stays at 1280 px and the grid centres.
- **Navigation** is fixed at the top left with its own 16 px inset, outside the grid. Its width does not move the grid; the first three columns keep it clear of the content.
- **Running text** (`p`, lists, blockquotes, captions) keeps to `content-reading-measure` (40em). Images, tables and headings can use the full column.
- **Home** keeps its vertically centred hero. From 1024 px the navigation takes its own column and the hero is centred horizontally in the remaining space, not in columns 4–9. Below 1024 px the hero block is centred across the screen with its text left-aligned; on narrow phones the subtitle wraps, balanced, within the name's width (Can, December 2026).
- **Wide content** (agreed with Can on 29 November 2026 for the Work page's project cards): a page with Layout's `wide` prop places its blocks on the page grid; blocks marked `.content-wide` span columns 4–11 (`content-wide-columns`, grid lines 4 / 12) and everything else stays in columns 4–9. Column 12 stays clear. At 1440 px the Work cards come out at 468 px each, the size their previews were designed at.
- **Blog post margin** (requested by Can, December 2026): from 1024 px, a post's outline and margin notes sit to the right of the text, outside columns 4–9. They share one column at every width, 48–80 px from the text, and the outline fades out while a note passes it. Below 1024 px the outline is hidden and notes open under their line. The widths are worked out in `src/pages/blog/[slug].astro`.

Every page uses this one placement, apart from the agreed wide content and blog post margin above. The former 1:2:1 sidebar grid, the 960 px content cap (`viewport.content-max`), the 1024 px wide-page cap, the `viewportGrid` page-start anchors and the 600 px InfoTable cap are retired.

## Tokens and implementation handoff

The layout tokens live in the brand repo (`identity/layout/layout.tokens.json`) and are vendored with `npm run tokens:sync`: `columns-mobile` (1), `columns-desktop` (12), `page-margin-mobile` (16 px), `page-margin-desktop` (0), `content-main-columns` (4 / 10), `content-main-width`, `content-max-width` (1280 px) and `content-reading-measure` (40em). Preserve the existing semantic colors, typography and icon variables in both themes.

During implementation, preserve semantic aside/nav/main landmarks, keyboard navigation, overlay focus management and theme behavior. Figma's single-frame workflow does not require flattening semantic HTML. Verify navigation clearance near the breakpoint, text resizing, narrow-screen reflow and any wide-content spans. Update source tokens where required, regenerate with npm run tokens, and run npm run build after application changes. Never hand-edit generated CSS.

## Verification and resources

The migration was checked with `npm run build` and in a browser at 375, 768, 1023, 1024, 1440, 1768, 2560 and 3200 px, in light and dark themes: main column position and width against the reference sizes above, navigation clearance, no horizontal scrolling, WCAG AA text contrast, and the overlay menu switching (and releasing the page) at 1024 px.

The shell switches at `64em`, which is 1024 px at the default 16 px text size. With text enlarged through the browser's font-size setting, the desktop navigation would otherwise grow past column 3 and cover the content (measured: 396 px wide at 200%, against 256 px of clearance at 1024 px). Media-query ems follow that setting, so enlarged text keeps the mobile shell. This could not be exercised directly in the test browser; browser zoom, which narrows the viewport instead, was checked.

- [Figma Layout page](https://www.figma.com/design/E0Vs82Vdrm0nCysrrSbw7U?node-id=7542-6383)
- [Shared Layout](../../src/layouts/Layout.astro)
- [Navigation](../../src/components/SiteNav.astro)
- [Mobile navigation](../../src/components/MobileNav.astro)
- [Component widths](../../src/styles/info-table.css)
- [Layout tokens: viewports, grid, spacing](../../src/tokens/brand/layout.tokens.json)
- [Token generator](../../scripts/generate-tokens.mjs)

**Historical asset:** layout-contract.svg depicts the previous sidebar-offset implementation and is retained only as a labeled historical reference. It must not be used as the new design specification.
