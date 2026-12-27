import type { ProductSlug } from './work';

export type SiteNavLink = {
  label: string;
  /** Left out for a folder that only groups pages and is not a page itself ("site/"). */
  href?: string;
  external?: boolean;
  /** Muted text after the label, inside the link. */
  note?: string;
  /** Always show the children. Otherwise they show only while the visitor is in the section. */
  open?: boolean;
  /** A further level of the tree. Rendered as a nested list with the same connectors. */
  children?: SiteNavLink[];
};

export const siteVersion = 'v1.7';

export const siteStatus = 'Available for hire';

const productPages: ProductSlug[] = [
  'cambridge-insight',
  'ocr-insight-platform',
  'compensation-review',
  'workforce-scheduling',
];

/** The sidebar, as a directory listing with no root: the home page is its first entry. */
export const siteNav: SiteNavLink[] = [
  { label: 'can-aslan', href: '/' },
  {
    label: 'work',
    href: '/work/',
    children: [
      ...productPages.map((slug) => ({ label: slug, href: `/work/${slug}/` })),
      ...(import.meta.env.DEV ? [{ label: 'projects', href: '/work/projects/' }] : []),
    ],
  },
  { label: 'principles', href: '/principles/' },
  { label: 'readme.md', href: '/readme/' },
  { label: 'playground', href: '/playground/' },
  { label: 'blog', href: '/blog/' },
  { label: 'contact', href: '/contact/' },
  {
    label: 'site',
    open: true,
    children: [
      { label: 'changelog', href: '/changelog/', note: siteVersion },
      { label: 'colophon', href: '/colophon/' },
    ],
  },
];

function flatten(link: SiteNavLink): SiteNavLink[] {
  return [link, ...(link.children ?? []).flatMap(flatten)];
}

/** Every link in the tree, in tree order. */
export const siteNavLinks = siteNav
  .flatMap(flatten)
  .filter((link): link is SiteNavLink & { href: string } => Boolean(link.href));

export function normalizePath(pathname: string) {
  return pathname.endsWith('/') && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;
}

export function normalizeHash(hash: string) {
  return hash.startsWith('#') ? hash.slice(1) : hash;
}

/** "page" when the link is the page itself, "true" when it is the section the page sits in. */
export function navAriaCurrent(pathname: string, href: string) {
  return normalizePath(pathname) === normalizePath(href.split('#')[0]) ? 'page' : 'true';
}

function pathHasHashLinks(path: string) {
  return siteNavLinks.some((item) => {
    if (item.external) return false;
    const [itemPath, itemHash = ''] = item.href.split('#');
    return Boolean(itemHash) && normalizePath(itemPath) === path;
  });
}

export function isNavActive(
  pathname: string,
  href: string,
  hash = '',
  options: { resolveEmptyHashParents?: boolean } = {},
) {
  const resolveEmptyHashParents = options.resolveEmptyHashParents !== false;
  const current = normalizePath(pathname);
  const currentHash = normalizeHash(hash);
  const [targetPath, targetHashRaw = ''] = href.split('#');
  const target = normalizePath(targetPath);
  const targetHash = normalizeHash(targetHashRaw);

  if (target === '/services' && current.startsWith('/services/')) return true;
  // A product page (/work/<product>) keeps Work selected, unless the page has its own link.
  if (target === '/work' && current.startsWith('/work/')) {
    return !siteNavLinks.some((item) => normalizePath(item.href) === current);
  }
  if (target === '/blog' && current.startsWith('/blog/')) return true;

  if (target === '/') {
    return current === '/' && !currentHash;
  }

  // Hash targets only match path + hash together.
  if (targetHash) {
    return current === target && currentHash === targetHash;
  }

  if (current !== target) {
    return false;
  }

  // Path-only parents (e.g. Work) stay inactive when a hash sub-item owns the URL.
  if (!currentHash) {
    // SSR never receives the URL hash, so skip painting parents that share a
    // path with hash children — an inline sync sets the real state before paint.
    if (!resolveEmptyHashParents && pathHasHashLinks(current)) {
      return false;
    }
    return true;
  }

  return !pathHasHashLinks(current) || !siteNavLinks.some((item) => {
    if (item.external) return false;
    const [itemPath, itemHashRaw = ''] = item.href.split('#');
    const itemHash = normalizeHash(itemHashRaw);
    return Boolean(itemHash) && normalizePath(itemPath) === current && itemHash === currentHash;
  });
}
