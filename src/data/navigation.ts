export type SiteNavLink = {
  label: string;
  href: string;
  icon?: 'door';
  external?: boolean;
  /** A further level of the tree. Rendered as a nested list with the same connectors. */
  children?: SiteNavLink[];
};

export const siteVersion = 'v1.6';

export const siteStatus = 'Available for hire';

/** The sidebar tree: one root, "Can Aslan", with the sections as its children. */
export const siteNav: SiteNavLink = {
  label: 'Can Aslan',
  href: '/',
  icon: 'door',
  children: [
    {
      label: 'Work',
      href: '/work/',
      ...(import.meta.env.DEV
        ? { children: [{ label: 'Projects', href: '/work/projects/' }] }
        : {}),
    },
    { label: 'Principles', href: '/principles/' },
    { label: 'Readme', href: '/readme/' },
    { label: 'Playground', href: '/playground/' },
    { label: 'Blog', href: 'https://canaslan.substack.com/', external: true },
    { label: 'Contact', href: '/contact/' },
  ],
};

function flatten(link: SiteNavLink): SiteNavLink[] {
  return [link, ...(link.children ?? []).flatMap(flatten)];
}

/** Every link in the tree, in tree order. */
export const siteNavLinks: SiteNavLink[] = flatten(siteNav);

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
