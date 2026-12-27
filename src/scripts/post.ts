// Blog posts: the outline's current section, and margin notes on small screens.

const outline = document.querySelector<HTMLElement>('[data-post-outline]');
const notes = Array.from(document.querySelectorAll<HTMLElement>('.sidenote'));

// Notes are left out of text selections, unless the selection starts in the note itself.
document.addEventListener('pointerdown', ({ target }) => {
  const pressed = target instanceof Element ? target.closest('.sidenote') : null;
  // A selection of the text around the note spans it unseen. Clear it, or the browser would drag
  // that selection instead of starting a new one here.
  if (pressed && !pressed.hasAttribute('data-selectable')) getSelection()?.removeAllRanges();
  notes.forEach((note) => note.toggleAttribute('data-selectable', note === pressed));
});

// Small screens: a note's number opens and closes it.
document.querySelectorAll<HTMLButtonElement>('.sidenote-ref__button').forEach((button) => {
  const note = document.getElementById(button.getAttribute('aria-controls') ?? '');
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    note?.toggleAttribute('data-open', open);
  });
});

if (outline) {
  const sections = Array.from(outline.querySelectorAll<HTMLAnchorElement>('a')).flatMap((link) => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return heading ? [{ link, heading }] : [];
  });
  let current: HTMLAnchorElement | undefined;

  const update = () => {
    if (outline.offsetParent === null) return; // Hidden below 64em.

    // The current section is the last one whose heading has passed the top quarter of the
    // window, or simply the last one once the page can't scroll any further.
    const line = window.innerHeight / 4;
    const root = document.documentElement;
    const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    const next = atEnd
      ? sections.at(-1)
      : sections.findLast(({ heading }) => heading.getBoundingClientRect().top <= line);

    if (next?.link !== current) {
      current?.removeAttribute('aria-current');
      current = next?.link;
      current?.setAttribute('aria-current', 'location');
      outline.toggleAttribute('data-current', Boolean(current));
    }
    if (current) {
      // Level with the link's first line.
      const style = getComputedStyle(current);
      const y = current.offsetTop + parseFloat(style.paddingTop) + parseFloat(style.lineHeight) / 2;
      outline.style.setProperty('--dot-y', `${y}px`);
    }

    // Notes and outline share one column, so the outline steps aside for a passing note.
    const box = outline.getBoundingClientRect();
    const gap = 8;
    outline.toggleAttribute('data-yield', notes.some((note) => {
      const rect = note.getBoundingClientRect();
      return rect.right > box.left && rect.left < box.right &&
        rect.bottom > box.top - gap && rect.top < box.bottom + gap;
    }));
  };

  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', schedule, { passive: true });
  // Images, fonts and window size all move the notes and headings.
  new ResizeObserver(schedule).observe(document.body);
}
