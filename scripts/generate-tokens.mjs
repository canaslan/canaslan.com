import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Generates src/styles/tokens.css and src/styles/breakpoints.css from the brand repo's
// tokens, vendored in src/tokens/brand/ by `npm run tokens:sync`. Never edit the output.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const brandDir = path.join(root, 'src/tokens/brand');
const outputPath = path.join(root, 'src/styles/tokens.css');
const breakpointsPath = path.join(root, 'src/styles/breakpoints.css');

const read = (file) => JSON.parse(fs.readFileSync(path.join(brandDir, file), 'utf8'));
const colors = read('colors.tokens.json');
const typography = read('typography.tokens.json');
const layout = read('layout.tokens.json');
const source = fs.existsSync(path.join(brandDir, 'SOURCE.json')) ? read('SOURCE.json') : {};

const ROOT_FONT_SIZE = 16;
const WEIGHTS = { Regular: 400, Medium: 500, SemiBold: 600, 'Semi Bold': 600, Bold: 700 };
const rem = (px) => `${parseFloat((px / ROOT_FONT_SIZE).toFixed(4))}rem`;
const isToken = (v) => v && typeof v === 'object' && '$value' in v;

// Walk a token group, yielding [pathSegments, token].
function* walk(obj, trail = []) {
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$')) continue;
    if (isToken(value)) yield [[...trail, key], value];
    else if (value && typeof value === 'object') yield* walk(value, [...trail, key]);
  }
}

// --- Colour: brand paths like color.text.primary become --text-primary; aliases become var().
const colorName = (segments) => (segments[0] === 'color' ? segments.slice(1) : segments).join('-');
const colorValue = (v) => (/^\{.+\}$/.test(v) ? `var(--${colorName(v.slice(1, -1).split('.'))})` : v.toLowerCase());
function colorSet(set) {
  const out = {};
  for (const [segments, token] of walk(colors[set])) out[colorName(segments)] = colorValue(token.$value);
  return out;
}
const base = colorSet('Base');
const light = colorSet('Color/Light');
const dark = colorSet('Color/Dark');

// --- Typography
const type = {};
for (const [segments, token] of walk(typography)) {
  const [group, ...rest] = segments;
  const key = rest.join('-');
  const v = token.$value;
  if (group === 'font-weight-numeric') continue; // same numbers as font-weight, which is mapped below
  if (group === 'font-family') {
    const fallback = key === 'mono'
      ? 'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace'
      : 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    type[`font-family-${key}`] = `"${v}", ${fallback}`;
  } else if (group === 'font-weight') type[`font-weight-${key}`] = String(WEIGHTS[v] ?? v);
  else if (group === 'font-weight-role') type[`font-weight-${key}`] = String(v);
  else if (group === 'fluid-type') type[`fluid-${key}`] = v;
  else if (typeof v === 'number') {
    if (group === 'line-height') type[`line-height-${key}`] = `${v}%`;
    else type[`${group}-${key}`] = rem(v); // size, letter-spacing
  } else type[`${group}-${key}`] = v;
}

// --- Layout
const lay = {};
for (const [segments, token] of walk(layout)) {
  const [group, ...rest] = segments;
  const key = rest.join('-');
  const v = token.$value;
  const name = key.startsWith(`${group}-`) || key.startsWith('space-') || group === 'grid' ? key
    : `${group}-${key}`;
  const unitless = group === 'opacity' || key.startsWith('columns-');
  lay[name] = typeof v === 'number' ? (unitless ? String(v) : `${v}px`) : v;
}

// --- Compatibility: website names retired by the brand repo. Remove each once nothing uses it.
const compat = {
  'link-default': 'var(--link-active)',
  'link-focus': 'var(--border-focus)',
  'button-focus': 'var(--border-focus)',
  'button-utility-border': 'var(--border-control)',
  'nav-pill-selected-hovered': 'var(--button-standard-background-hover)',
  'size-page-headline': 'var(--fluid-page-headline)',
  'icon-xs': 'var(--icon-size-xs)',
  'icon-s': 'var(--icon-size-s)',
  'icon-m': 'var(--icon-size-m)',
  'icon-l': 'var(--icon-size-l)',
  'icon-status-dot': 'var(--icon-size-status-dot)',
  'icon-mode-toggle': 'var(--icon-size-mode-toggle)',
  'icon-mobile-menu-button': 'var(--icon-size-mobile-menu-button)',
  'viewport-content-max': '960px', // legacy content cap; replaced by --content-main-width in the layout migration
};

const block = (tokens, indent = '  ') => Object.entries(tokens)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([n, v]) => `${indent}--${n}: ${v};`).join('\n');

const css = `/* Generated from the brand repo tokens in src/tokens/brand/${source.commit ? ` (canaslan/brand@${source.commit})` : ''}.
   Run \`npm run tokens\` to regenerate; never edit by hand. */

:root {
  color-scheme: light dark;

${block(lay)}

${block(type)}

${block(base)}

${block(light)}

  /* Deprecated website names, kept until components move to the brand names. */
${block(compat)}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${block(dark, '    ')}
  }
}

[data-theme="dark"] {
${block(dark)}
}
`;

const px = (name) => Number(String(lay[name]).replace('px', ''));
const breakpointsCss = `/* Generated from src/tokens/brand/layout.tokens.json. Do not edit. */
/* CSS variables cannot be used in @media: use the literal values below. */

/*
 * Viewports (px):
 *   xxs ${px('viewport-xxs')} | xs ${px('viewport-xs')} | s ${px('viewport-s')} | m ${px('viewport-m')}
 *   l ${px('viewport-l')} | l-wide ${px('viewport-l-wide')} | xl ${px('viewport-xl')}
 *
 * Mobile shell (one column, overlay navigation): width < ${px('viewport-mobile-max')}px
 * Desktop (12-column page grid, main in columns 4-9): min-width: ${px('viewport-m')}px
 * Body and interface text start growing: min-width: ${px('viewport-l-wide')}px
 * XL tier (L navigation, main column cap): min-width: ${px('viewport-xl')}px
 */
`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, css);
fs.writeFileSync(breakpointsPath, breakpointsCss);
console.log(`Wrote ${path.relative(root, outputPath)} and ${path.relative(root, breakpointsPath)}`);
