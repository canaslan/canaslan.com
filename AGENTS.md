# Agent guidance

These instructions apply throughout this repository.

## Working with the owner

- Can is a designer, not a developer. Explain progress, decisions and questions in plain language: what changes on the site and what Can needs to do. Keep tooling detail out of the way unless asked.
- Never merge pull requests. Can reviews and merges everything, in this repo and in the brand repo.
- Preserve the owner's uncommitted work. If the main checkout has local changes, work in a separate git worktree and branch; do not check out, stash, reset or commit in the main checkout.
- Ask before deleting anything outside the working branch or worktree.

## Workflow

1. Use the release milestone in Linear’s canaslan.com project as the source of scope. Before implementing an assigned issue, check its acceptance criteria. If any are missing or unclear, ask the user and record the agreed criteria on the issue.
2. Inspect the relevant existing code before editing. Keep changes focused and preserve unrelated user work.
3. When the milestone implementation is ready, run `npm run build` and then `npm run preview -- --port 4322`. Review the built site at [the local review URL](http://localhost:4322). Confirm the server reports that address before sharing it and keep it available for the user’s review. If the port is already in use (for example by a preview from the main checkout), Astro picks the next free port: share the address the server actually reports, never one that belongs to another checkout.
4. Test each issue against its acceptance criteria and the Verification section below. Record results, verification gaps, and relevant local page links on the issue. Fix known failures and retest before moving the issue to **In Review** for user testing.
5. If the user flags a defect, record it on the issue, fix it, rebuild the local preview, and repeat the affected checks. Return it to **In Review** with the results. Only the user sets an issue to **Approved**.
6. Once the user has approved every issue in the milestone, assemble a local release commit containing only the scoped changes. Include the new version in `siteVersion` in `src/data/navigation.ts`. Build and review that commit locally, including the navigation pill. Draft the GitHub release notes and give the user the draft, candidate commit SHA, and local URL for final review.
7. Wait for the user to approve both the candidate commit and release draft. If the candidate changes, repeat the affected checks and obtain approval for the revised commit. Before pushing, record the current production version and commit as described in [the deployment guide](docs/deployment.md).
8. Ship through a pull request: push the branch and open a PR (a draft until Can approves). Every pushed branch gets a public Cloudflare preview build (not indexed, but reachable by anyone with the link). Can merges the PR into `main`, which triggers the Cloudflare production build; never push or merge to `main` yourself. Then verify the merged commit SHA and successful deployment of that SHA. Run the deployment guide’s production checks and confirm that the live navigation pill shows the candidate version.
9. Publish the approved GitHub release against the verified production commit and confirm the release tag resolves to that SHA. Record the release link and production verification results in Linear. Leave issues **Approved** as the final issue status. If deployment or verification fails, record the failure and keep the release draft open until resolved.

## Changelog and version naming

- GitHub Releases is the site’s version log. Summarise the milestone’s user-visible changes and fixes in the release notes.
- Increment from the latest published site release. Use a patch increment for fixes only (v1.1 to v1.1.1), a minor increment for a new feature or section (v1.1.1 to v1.2), and a major increment for a major redesign (v1.2 to v2.0). For mixed releases, use the highest applicable increment.
- A major redesign means a new visual identity (new colours, typography or overall look). Refining or systematising the existing look, even when every page changes in detail, is a minor increment: moving the site onto the Can Aslan design system shipped as v1.1 (Can, November 2026).

## Preserve the design system

- Preserve the visual language defined by the Can Aslan design system (the source of design; Figma is retired): typography, color roles, spacing, layout, icons, and interaction states. Follow its component guidelines for states, sizes and accessibility. Do not introduce a new visual style unless requested.
- The brand repo ([canaslan/brand](https://github.com/canaslan/brand)) is the single source of truth for tokens in code. The website defines no tokens of its own. Reuse the tokens vendored in `src/tokens/brand/` and prefer semantic aliases such as `--text-primary` and `--surface-default` over raw colors or base palette values.
- Token changes go to the brand repo first, through a pull request (run its `python3 identity/color/validate.py`; expect 0 failures). After Can merges it, wait for the brand repo's repository-diagram workflow to push its follow-up commit, then run `npm run tokens:sync -- <brand clone>` on brand `main` and `npm run tokens`, so `SOURCE.json` records a commit on `main`. Never edit vendored token files by hand.
- If a migration temporarily needs an old website token name, add it to the `compat` list in `scripts/generate-tokens.mjs` and remove it once nothing uses it.
- Use existing spacing, typography, icon, and viewport variables instead of adding arbitrary values when a suitable token exists. Explain any necessary new token or exception.
- `src/styles/tokens.css` and `src/styles/breakpoints.css` are generated by `scripts/generate-tokens.mjs`. Change tokens in the brand repo, sync them, or update the generator as appropriate, then run `npm run tokens`; do not hand-edit generated files. Review generated changes for unintended differences.
- Reuse components in `src/components/`, including `Link.astro`, `InfoTable.astro`, `Breadcrumb.astro`, and the navigation components. Extend existing patterns before creating duplicates.
- Use `src/layouts/Layout.astro` for the shared page shell and global typography. Preserve the existing font families, weights, line heights, and letter spacing; inspect component styles for contextual typography before adding overrides.
- Use the fluid type tokens: interface text (navigation, buttons, links, breadcrumbs, the mode toggle, tables) on `--fluid-ui-s`, `-m` and `-l`; headings on `--fluid-h1` to `--fluid-h3`; display text on `--fluid-home-hero`, `--fluid-headline`, `--fluid-page-headline` and `--fluid-principle`; body copy on `--fluid-body`. Size icons in em so they scale with the text; keep padding and gaps in px.
- Set every corner with a radius token, following the brand book's website radius map.
- Follow `src/styles/layout.css` and the [layout contract](docs/layout/README.md). Below 1024px: the mobile shell (one column, 16px margins, overlay navigation). From 1024px: a 12-column full-page grid with main content in columns 4–9 (`--content-main-columns`, `--content-main-width`), capped at 1280px. Running text keeps to `--content-reading-measure`. Do not add per-page widths or offsets. The one agreed exception is wide content: a page with Layout's `wide` prop can mark visual blocks `.content-wide` to span columns 4–11 (`--content-wide-columns`); text, headings and calls to action stay in the main column. Agreed for the Work page's project cards (Can, November 2026); any other wide use needs Can's agreement.
- The mobile shell switches at `64em` (1024px at the default text size), so enlarged browser text keeps the mobile shell. Use `64em` for shell-related media queries, and keep `src/scripts/nav.ts` on the same value. Keep other media-query literals aligned with the viewport tokens and the generated breakpoint reference.
- On the home page, centre the name and subtitle in the space beside the navigation, not the full viewport or the 12-column grid. See `docs/layout/README.md`.
- Preserve both light and dark themes, including system preference and explicit theme selection. Check affected interactive states in both themes.
- Settled design decisions (Can, November 2026). Keep them unless Can changes them:
  - The primary button's pressed label stays dark (grey-900), although it is 3.6:1 on orange-700 while held. `--button-foreground-pressed` is the accessible alternative if this changes.
  - Navigation pills have no pressed state; they work as toggles. The selected pill uses the standard (secondary) button's colours.
  - A table row holding exactly one link is a clickable block-link row: the real link stays in place and its `::after` stretches over the row.
  - Work page project cards span columns 4–11: one card per row below 1440px, two per row from 1440px, the same span at every desktop width. The intro, booking call and experience stay in the main column, and the intro no longer fills the first screen, so the cards show on it.
  - Diagrams are made with Pele (Mermaid to SVG) and coloured with the website's tokens; work-sample previews are animated with Stageshow. The System design card shows the whole diagram fitted to the card, with no zoom; its boxes use the accent colours and only its dashed arrows move (Can, November 2026). It follows the site's light and dark mode, switching live with the toggle; the other cards stay light (Can, November 2026). A Stage with no script counts as a still and switches off every animation, so an animated preview always needs a script, even a plain wait loop. The System design card's source and export script live in `previews/system-design/` (run `node previews/system-design/export.mjs <Stageshow skill folder with dependencies installed>`, then check the loop with Stageshow's `film.mjs --gate` at 468 and 390 wide).
  - External links always open in a new tab and say so to screen readers with a hidden "(opens in a new tab)" (`.link__sr`); mailto links stay in place. This covers buttons and the nav's Blog link too (Can, November 2026).
  - Sketch cards show scans of hand drawings inside the card frame: the images live in `src/assets/projects/<name>/` (sorted by file name, laid out in two rows), sit on the frame's subtle surface with an 8px margin and 4px gaps, can't be right-click saved or dragged (like the other cards), and are described to screen readers by one label in `sketchLabels` in `src/pages/work.astro`. The salary approval card's four sketches were cut from Can's mockup (Can, November 2026).
  - The Design overhaul card is a Stageshow before/after on the same window placement: the 2018 weekly view on the left of a divider, the redesign on the right, with "Before"/"After" labels in a lighter accent (orange-300, the selected-text colour, with dark text) so they stand out on the screens, and a round handle like the chart redesign card. The divider sweeps right, left, then rests in the middle (the reduced-motion still). Like the chart card, visitors can drag or click anywhere on it, or use the arrow keys (an invisible range input over the visible window); the sweep stops for good once they touch or focus it, and the handle shows the focus ring. Both screens are redrawn in code (`previews/scheduling-overhaul/screens.tsx`), not screenshots, so they stay sharp, and translated into English (profile photos become initials). People in redrawn previews get made-up first names with an initial ("Alex R."), never real names (Can, December 2026). Run `export.mjs <Stageshow skill folder>`, then `film.mjs --gate` at 468 and 390. The window must run at least 24px past the bottom edge, and both zoom levels put the card's bottom edge between rows so no label is cut in half (Can, November 2026).
  - The Open shift card is a Stageshow scene on the Cambridge preview placement (window inset equally top and left, running off the right and bottom, #eeedeb ground, light only): the cursor clicks an open shift card, the Open Shift dialog opens over a dimmed schedule, and Save closes it. Reduced motion shows the open dialog as a still. The screens are cut from Can's design reference, with its placeholder logo replaced by the Kolay IK logo from the compensation review preview; source and export live in `previews/open-shift/` (run `node previews/open-shift/screens.mjs <reference image>` to rebuild the screens, then `node previews/open-shift/export.mjs <Stageshow skill folder>`, then `film.mjs --gate` at 468 and 390 wide). A screenshot that carries click targets is marked `data-crop` so the padding check skips it (Can, November 2026).
  - Work sample cards (`ProjectFigure`): the preview, then a title (an h3 in Inter semibold, `--fluid-ui-l`, `--text-primary`), an optional one-sentence description (Inter regular, `--fluid-ui-m`, `--text-secondary`) and one context row, company · role · year (JetBrains Mono, `--fluid-ui-s`, `--text-tertiary`; the row breaks only between parts, never inside "UX Designer"). Descriptions are "How might we…" questions; year ranges use an en dash (2021–24) and text uses curly apostrophes (Can, November 2026). Gaps: 16px preview to title, 4px title to description, 12px before the context row. A visually hidden "Work samples" h2 heads the grid.
  - Work page job titles keep their own style (sans, `--size-mono-xl`, bold, -0.04em letter spacing) rather than the heading tokens.

## Accessibility

- Implement changes to meet applicable WCAG 2.2 Level AA requirements. Preserving the visual language does not justify an accessibility regression; explain any design adjustment needed for accessibility.
- Prefer semantic HTML: appropriate landmarks, logical heading hierarchy, links for navigation, buttons for actions, and associated labels for form controls. Use native elements before adding ARIA.
- Ensure keyboard operation, visible and unobscured focus, accessible names, and appropriate focus management for overlays. Avoid keyboard traps and restore focus when dismissing an overlay.
- Provide meaningful alternative text for informative images and hide decorative imagery from assistive technology. Do not communicate meaning through color alone.
- Check contrast, target sizes, text resizing, and responsive reflow. Respect reduced-motion preferences when adding animation.

## Astro and dependencies

- Prefer native Astro components, static rendering, semantic HTML, and CSS. Add client-side JavaScript only for behavior that requires it, keeping its scope and shipped size small.
- Follow the existing script and component patterns. Do not introduce a client framework or hydrate static content without a concrete need.
- Reuse browser APIs and existing dependencies where practical. Add a dependency only with a clear reason that explains why existing tools are insufficient and accounts for bundle size and maintenance cost.

## Verification

- Run checks relevant to the change after implementation. For application changes, run `npm run build`; its `prebuild` hook regenerates tokens automatically.
- For token changes, run `npm run tokens` and inspect the generated output. Check any affected media-query literals when changing viewport tokens.
- For UI changes, inspect affected pages at mobile and desktop sizes and in light and dark themes. Check keyboard navigation, focus, overflow, and relevant accessibility requirements. Automated checks alone do not establish WCAG conformance.
- Use existing test, lint, or type-check commands if added to the project. Currently, `package.json` does not define separate test, lint, or type-check scripts; do not claim these checks ran.
- For documentation-only changes, verify referenced paths and commands and review the diff; an application build is unnecessary unless runtime behavior is affected.
- Report what changed, which checks ran, their results, and any remaining verification gaps.
