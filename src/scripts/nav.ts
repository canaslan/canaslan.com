import layout from '../tokens/brand/layout.tokens.json';
import { isNavActive, navAriaCurrent } from '../data/navigation';
import { initThemeToggle } from './theme';

// Must match the CSS mobile shell, or the overlay could be hidden by CSS while the
// page behind it stays inert. Like the CSS, it uses ems (64em = 1024px at the default
// text size) so enlarged text keeps the mobile shell.
const mobileMaxEm = layout.viewport['mobile-max'].$value / 16;

function isMobileViewport() {
  return window.matchMedia(`(width < ${mobileMaxEm}em)`).matches;
}

function isInternalNavHref(href: string) {
  return href.startsWith('/') || href.startsWith('#');
}

function syncNavActiveStates(pathname = window.location.pathname, hash = window.location.hash) {
  document.querySelectorAll<HTMLAnchorElement>('.site-nav__pill--link').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || !isInternalNavHref(href)) return;

    const active = isNavActive(pathname, href, hash);
    link.classList.toggle('is-active', active);

    if (active) {
      link.setAttribute('aria-current', navAriaCurrent(pathname, href));
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function initNavActiveStates() {
  syncNavActiveStates();

  document.querySelectorAll<HTMLAnchorElement>('.site-nav__pill--link').forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href');
      if (!href || !isInternalNavHref(href)) return;

      const next = new URL(href, window.location.href);
      const sameDocument =
        normalizePathForNav(next.pathname) === normalizePathForNav(window.location.pathname);

      // Same-page hash changes: apply destination state immediately (before hashchange).
      if (sameDocument) {
        syncNavActiveStates(next.pathname, next.hash);
      }
    });
  });

  window.addEventListener('hashchange', () => syncNavActiveStates());
  window.addEventListener('popstate', () => syncNavActiveStates());
}

function normalizePathForNav(pathname: string) {
  return pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;
}

function setMenuOpen(open: boolean) {
  const drawer = document.querySelector<HTMLElement>('[data-menu-drawer]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const label = document.querySelector<HTMLElement>('[data-menu-toggle-label]');
  const modal = document.querySelector<HTMLElement>('[data-menu-modal]');

  if (!drawer || !toggle) return;

  const shouldOpen = open && isMobileViewport();
  const wasOpen = !drawer.hidden;

  document.querySelectorAll<HTMLElement>('.app-shell, .skip-link').forEach((element) => {
    element.inert = shouldOpen;
  });
  if (shouldOpen) {
    modal?.setAttribute('role', 'dialog');
    modal?.setAttribute('aria-modal', 'true');
    modal?.setAttribute('aria-label', 'Navigation');
  } else {
    modal?.removeAttribute('role');
    modal?.removeAttribute('aria-modal');
    modal?.removeAttribute('aria-label');
  }

  drawer.hidden = !shouldOpen;
  toggle.setAttribute('aria-expanded', String(shouldOpen));

  if (label) {
    label.textContent = shouldOpen ? 'Close menu' : 'Open menu';
  }

  document.body.toggleAttribute('data-menu-open', shouldOpen);

  if (shouldOpen && !wasOpen) {
    drawer.querySelector<HTMLElement>('a[href]')?.focus();
  } else if (!shouldOpen && wasOpen) {
    // The mobile toggle is hidden after switching to the desktop layout.
    const destination = isMobileViewport()
      ? toggle
      : document.querySelector<HTMLElement>('.sidebar a[aria-current], .sidebar a[href]');
    destination?.focus();
  }
}

function updateNavClocks() {
  const clocks = document.querySelectorAll<HTMLTimeElement>('[data-nav-clock]');

  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'short',
  }).formatToParts(now);

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  const formatted = `${part('hour')}:${part('minute')}:${part('second')} ${part('timeZoneName')}`;

  clocks.forEach((clock) => {
    clock.textContent = formatted;
    clock.dateTime = now.toISOString();
  });
}

function initMobileNav() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = document.querySelector<HTMLElement>('[data-menu-drawer]');

  const modal = document.querySelector<HTMLElement>('[data-menu-modal]');

  if (!toggle || !drawer || !modal) return;

  toggle.addEventListener('click', () => {
    if (!isMobileViewport()) return;

    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  drawer.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;

    if (target?.closest('[data-menu-close]') || target?.closest('a[href]')) {
      setMenuOpen(false);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (drawer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenuOpen(false);
    } else if (event.key === 'Tab') {
      // The whole dialog wrapper: the bar's trail and close button, then the menu.
      const controls = [...modal.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')]
        .filter((control) => control.getClientRects().length > 0);
      const index = controls.indexOf(document.activeElement as HTMLElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        controls[controls.length - 1].focus();
      } else if (!event.shiftKey && (index === controls.length - 1 || index < 0)) {
        event.preventDefault();
        controls[0].focus();
      }
    }
  });

  window.matchMedia(`(min-width: ${mobileMaxEm}em)`).addEventListener('change', (event) => {
    if (event.matches) {
      setMenuOpen(false);
    }
  });

  if (!isMobileViewport()) {
    setMenuOpen(false);
  }
}

// The top bar gets a line under it once the page has scrolled beneath it.
function initMobileBar() {
  const bar = document.querySelector<HTMLElement>('[data-mobile-bar]');
  const update = () => bar?.toggleAttribute('data-scrolled', window.scrollY > 0);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

initThemeToggle();
updateNavClocks();
setInterval(updateNavClocks, 1000);
initMobileNav();
initMobileBar();
initNavActiveStates();
