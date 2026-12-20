/**
 * Decision path skyline (Can, December 2026).
 *
 * Grey outlines are options nobody has tested yet. One path at a time is worked through
 * in an orange outline; the decisions on it (diamonds) fill solid orange, and the path
 * resolves into a filled terminator at the top (the outcome). Every diamond carries a
 * short dashed grey stub: the branch not taken. Orange means only the decision path.
 *
 * Ported from the handoff (decision-path-skyline-handoff.md) and its reference prototype
 * (flowchart-brand-system-prototype.html). Keep these values unless Can changes them.
 */

type Shape = 'term' | 'proc' | 'dec' | 'doc' | 'store';

interface Column {
  x: number;
  /** Resting height, in cells. */
  H: number;
  /** Most cells the column may ever show: the clearance limit. */
  max: number;
  sh: Shape[];
  /** Current (fractional) height. */
  cur: number;
  /** How orange each cell's outline is, 0–1. */
  lit: number[];
  /** How filled each cell is, 0–1. Only diamonds and the outcome ever get a value. */
  dec: number[];
  /** Hover path progress, in cells. */
  ph: number;
  /** Ambient pulse position, in cells; -1 when idle. */
  ap: number;
}

interface Zone {
  left: number;
  right: number;
  bottom: number;
}

const SEED = 2026;
const DEPTH = 30;
const WEIGHTS: [Shape, number][] = [['proc', 46], ['dec', 20], ['doc', 13], ['store', 11]];
const WEIGHT_TOTAL = WEIGHTS.reduce((sum, [, w]) => sum + w, 0);
const EMPTY_COLUMN_CHANCE = 0.2;
const PULSE_SPEED = 0.06;
const PULSE_BAND = 2.5;
const PULSE_HOLD = 5;
const HOVER_GROWTH = 4;
const LIT_UP = 0.25;
const LIT_DOWN = 0.07;
const DEC_UP = 0.2;
const DEC_DECAY_DIAMOND = 0.992;
const DEC_DECAY_OUTCOME = 0.97;
const STILL_LIT_COLUMNS = [0.12, 0.45, 0.8];

// mulberry32: seeded, so the skyline is the same on every load and at every size.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(R: () => number): Shape {
  let r = R() * WEIGHT_TOTAL;
  for (const [shape, w] of WEIGHTS) if ((r -= w) < 0) return shape;
  return 'proc';
}

/**
 * Bottom is always a terminator; no stacked diamonds; a diamond in positions 1–3.
 * Draws random numbers in the reference prototype's order, so the layout matches it.
 */
function shapesFor(R: () => number): Shape[] {
  const sh: Shape[] = ['term'];
  for (let k = 1; k < DEPTH; k++) {
    let s = pick(R);
    if (s === 'dec' && sh[k - 1] === 'dec') s = 'proc';
    sh.push(s);
  }
  if (!sh.slice(1, 4).includes('dec')) {
    const k = 1 + Math.floor(R() * 3);
    sh[k] = 'dec';
    // The prototype could stack the forced diamond under another; the rule says never.
    if (sh[k + 1] === 'dec') sh[k + 1] = 'proc';
  }
  return sh;
}

type RGB = [number, number, number];

export function initSkyline(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d');
  if (!g) return;

  const Q = cv.hasAttribute('data-quiet');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => motion.matches;

  let W = 0;
  let H = 0;
  let C = 30;
  let T0 = 0;
  let cols: (Column | null)[] = [];
  let mx = -1e5;
  let my = -1e5;
  let run = false;
  let inView = true;

  const visible = (el: Element | null): el is HTMLElement => !!el && el.getClientRects().length > 0;

  function build() {
    const r = cv.getBoundingClientRect();
    const d = window.devicePixelRatio || 1;
    W = r.width;
    H = r.height;
    // The quiet canvas scrolls with the page: measure clearance against where it sits
    // once fully in view at the end of the page, flush with the window's bottom.
    T0 = Q ? Math.min(r.top, window.innerHeight - r.height) : r.top;
    cv.width = Math.round(W * d);
    cv.height = Math.round(H * d);
    g!.setTransform(d, 0, 0, d, 0, 0);
    C = Math.max(20, Math.round(Math.min(W / 30, 40)));

    // Keep clear of content, measured from the live page.
    const zones: Zone[] = [];
    const sidebar = document.querySelector('.sidebar');
    if (visible(sidebar)) {
      const b = sidebar.getBoundingClientRect();
      zones.push({ left: b.left, right: b.right + 16, bottom: b.bottom + 20 });
    }
    let ceil = 0;
    if (!Q) {
      const hero = document.querySelector('.home-hero');
      if (visible(hero)) {
        const b = hero.getBoundingClientRect();
        zones.push({ left: b.left - 88, right: b.right + 88, bottom: b.bottom + 56 });
      }
      const title = document.querySelector('.home-hero__title');
      if (visible(title)) ceil = title.getBoundingClientRect().bottom + 40 - T0;
    }

    const R = rng(SEED);
    const n = Math.ceil(W / C);
    cols = [];
    let h = 2;
    let f = 0.7;
    for (let i = 0; i < n; i++) {
      const x = W - (i + 1) * C;
      h = Math.max(1, Math.min(6, h + Math.round((R() - 0.5) * 3.2)));
      f = Math.max(0.45, Math.min(0.9, f + (R() - 0.5) * 0.32));
      let top = Math.max(0, ceil);
      for (const z of zones) if (z.right > x && z.left < x + C) top = Math.max(top, z.bottom - T0);
      const maxH = Math.max(0, Math.floor((H - Math.max(0, top)) / C));
      const sh = shapesFor(R);
      if (R() > 1 - EMPTY_COLUMN_CHANCE || maxH < 1) {
        cols.push(null);
        continue;
      }
      const H0 = Q
        ? // Footer: 2–6 shapes, from the same smooth height walk as home plus a little
          // per-column jitter, so neighbours relate but the line stays irregular.
          Math.min(maxH, Math.max(2, Math.min(6, Math.round(2 + ((f - 0.45) / 0.45) * 4 + (R() - 0.5) * 2.2))))
        : Math.max(1, Math.min(maxH, Math.round(maxH * f)));
      cols.push({
        x, H: H0, max: maxH, sh, cur: H0,
        lit: new Array(DEPTH).fill(0), dec: new Array(DEPTH).fill(0),
        ph: 0, ap: -1,
      });
    }

    if (still()) lightStill();
    draw();
  }

  /** The still frame: three seeded columns with their paths already decided. */
  function lightStill() {
    const tall = cols.filter((c): c is Column => !!c && c.cur >= 2);
    if (!tall.length) return;
    const used = new Set<number>();
    for (const p of STILL_LIT_COLUMNS) {
      let i = Math.min(tall.length - 1, Math.floor(p * tall.length));
      while (used.has(i) && i < tall.length - 1) i++;
      used.add(i);
      const c = tall[i];
      const n = Math.ceil(c.cur - 0.03);
      for (let k = 0; k < n; k++) {
        c.lit[k] = 1;
        c.dec[k] = c.sh[k] === 'dec' || k === n - 1 ? 1 : 0;
      }
    }
  }

  // --- Colour: brand tokens, read live so they follow the theme ---

  function toRGB(value: string, fallback: RGB): RGB {
    g!.fillStyle = '#000';
    g!.fillStyle = value || '#000';
    const n = String(g!.fillStyle);
    if (n.startsWith('#') && n.length === 7) {
      return [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)];
    }
    const m = n.match(/\d+(\.\d+)?/g);
    return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : fallback;
  }

  function palette() {
    const css = getComputedStyle(document.documentElement);
    const v = (name: string) => css.getPropertyValue(name).trim();
    // Existing aliases until the brand gets graphic tokens (option, option-quiet, path, decision).
    const option = toRGB(v(Q ? '--border-default' : '--border-strong'), [128, 128, 128]);
    const path = toRGB(v('--icon-accent'), [255, 99, 20]);
    const decision = toRGB(v('--orange-500'), [255, 99, 20]);
    return { option, path, decision };
  }
  let colors = palette();

  const rgb = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;
  const mix = (a: RGB, b: RGB, t: number) =>
    `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

  // --- Shapes ---

  function shape(t: Shape, x: number, y: number, s: number) {
    const m = s / 2;
    const ry = s * 0.16;
    g!.beginPath();
    switch (t) {
      case 'proc':
        g!.rect(x, y, s, s);
        break;
      case 'term':
        g!.roundRect(x, y + s * 0.2, s, s * 0.6, s * 0.3);
        break;
      case 'dec':
        g!.moveTo(x + m, y);
        g!.lineTo(x + s, y + m);
        g!.lineTo(x + m, y + s);
        g!.lineTo(x, y + m);
        g!.closePath();
        break;
      case 'doc':
        g!.moveTo(x, y);
        g!.lineTo(x + s, y);
        g!.lineTo(x + s, y + s * 0.82);
        g!.bezierCurveTo(x + s * 0.72, y + s * 0.62, x + s * 0.3, y + s * 1.08, x, y + s * 0.86);
        g!.closePath();
        break;
      case 'store':
        g!.moveTo(x, y + ry);
        g!.ellipse(x + m, y + ry, m, ry, 0, Math.PI, 0);
        g!.lineTo(x + s, y + s - ry);
        g!.ellipse(x + m, y + s - ry, m, ry, 0, 0, Math.PI);
        g!.closePath();
        break;
    }
  }

  /** The data store's front rim: the near half of its top cap. */
  function rim(x: number, y: number, s: number) {
    const ry = s * 0.16;
    g!.beginPath();
    g!.ellipse(x + s / 2, y + ry, s / 2, ry, 0, 0, Math.PI);
    g!.stroke();
  }

  function draw() {
    const { option, path, decision } = colors;
    const pad = Math.round(C * 0.17);
    const s = C - pad * 2;
    const optionColour = rgb(option);
    const decisionColour = rgb(decision);

    g!.clearRect(0, 0, W, H);
    g!.lineWidth = Math.max(1.25, C * 0.05);
    g!.lineJoin = 'round';
    g!.lineCap = 'round';
    const lw = g!.lineWidth;

    for (const c of cols) {
      if (!c) continue;
      // Ignore tiny fractions, so near-zero shapes draw no stray connector.
      const n = Math.ceil(c.cur - 0.03);
      for (let k = 0; k < n; k++) {
        // The growing top cell fades in by its fractional height.
        const a = k === n - 1 ? Math.max(0, Math.min(1, c.cur - k)) : 1;
        const y = H - (k + 1) * C + pad;
        const x = c.x + pad;
        const L = c.lit[k];
        const D = c.dec[k];
        // Only diamonds fill as themselves; a filled outcome is always a terminator.
        const kind: Shape = D > 0.02 && c.sh[k] !== 'dec' ? 'term' : c.sh[k];
        g!.globalAlpha = a;

        // Connector up to the next shape, only between two existing shapes.
        if (k < n - 1) {
          g!.strokeStyle = mix(option, path, Math.min(L, c.lit[k + 1] * 1.5));
          g!.beginPath();
          g!.moveTo(c.x + C / 2, y);
          g!.lineTo(c.x + C / 2, y - pad * 2);
          g!.stroke();
        }

        // The branch not taken: always grey, drawn behind the diamond.
        if (kind === 'dec') {
          g!.strokeStyle = optionColour;
          g!.globalAlpha = a * 0.8;
          g!.setLineDash([lw * 1.4, lw * 1.8]);
          g!.beginPath();
          g!.moveTo(x + s, y + s / 2);
          g!.lineTo(x + s + pad * 1.6, y + s / 2);
          g!.stroke();
          g!.setLineDash([]);
          g!.globalAlpha = a;
        }

        shape(kind, x + 0.75, y + 0.75, s - 1.5);
        if (D > 0.02) {
          g!.fillStyle = decisionColour;
          g!.globalAlpha = a * D;
          g!.fill();
          g!.globalAlpha = a;
        }
        g!.strokeStyle = mix(option, path, Math.max(L, D));
        g!.stroke();
        if (kind === 'store') rim(x + 0.75, y + 0.75, s - 1.5);
      }
      g!.globalAlpha = 1;
    }
  }

  // --- Motion ---

  // Time-based motion. Every rate below is per 120fps frame: the reference prototype
  // counts per frame and was approved on a 120Hz screen, so this is the speed Can saw.
  // Rates are scaled by the real time since the last frame, so the speed is the same on
  // 60Hz and 120Hz screens and a dropped frame catches up instead of stalling.
  let last = 0;
  let dt = 1;
  const ease = (k: number) => 1 - (1 - k) ** dt;
  const decay = (k: number) => k ** dt;

  function step(now: number) {
    if (still()) {
      run = false;
      build();
      return;
    }
    dt = last ? Math.min(8, Math.max(0.25, (now - last) / (1000 / 120))) : 1;
    last = now;
    let busy = false;
    // The quiet canvas moves when the page scrolls, so read where it is now.
    const ly = my - (Q ? cv.getBoundingClientRect().top : T0);
    const strength = Q ? 0.5 : 1;
    const growth = Q ? HOVER_GROWTH / 2 : HOVER_GROWTH;

    // Pointer influence per column: a Gaussian across, decaying above the column's tip.
    const wants = cols.map((c) => {
      if (!c) return 0;
      const fx = Math.exp(-(((mx - (c.x + C / 2)) / (C * 2.4)) ** 2));
      const tip = H - c.cur * C;
      const dy = ly < tip ? tip - ly : 0;
      const fy = ly < -500 || ly > H + 40 ? 0 : Math.exp(-dy / 240);
      return strength * fx * fy;
    });
    // Hover runs the paths of the columns near the pointer, each as strongly as it is
    // close, as in the reference prototype. While the pointer is working paths, the
    // ambient pulse stands aside, so the two never compete.
    const active = (w: number) => w > 0.25 * strength;
    if (wants.some(active)) for (const c of cols) if (c) c.ap = -1;

    cols.forEach((c, i) => {
      if (!c) return;
      const want = wants[i];
      const tgt = Math.min(c.max, c.H + growth * want);
      c.cur += (tgt - c.cur) * ease(0.08);
      c.ph = active(want) ? c.ph + 0.16 * want * dt : Math.max(0, c.ph - 0.06 * dt);
      const n = Math.ceil(c.cur - 0.03);
      const reach = Math.min(c.ph, n);

      // Ambient pulse: climbs, then holds on the outcome for a few cells' time.
      if (c.ap >= 0) {
        c.ap += PULSE_SPEED * dt;
        if (c.ap > n + PULSE_HOLD) c.ap = -1;
        else busy = true;
      }

      for (let k = 0; k < Math.min(DEPTH, Math.ceil(c.max) + 1); k++) {
        // The light glides: each shape brightens over the last half-cell of the head's
        // approach, instead of switching on whole as the head crosses it.
        const head = c.ap - k;
        const onPulse = c.ap >= 0 && k < n && head > 0 && head < PULSE_BAND ? Math.min(1, head / 0.5) : 0;
        const onHover = c.ph > 0 ? Math.max(0, Math.min(1, (reach - k) / 0.5)) : 0;
        const t = Math.max(onPulse, onHover * Math.min(1, (want / strength) * 1.4 + 0.2));
        c.lit[k] += (t - c.lit[k]) * ease(t > c.lit[k] ? LIT_UP : LIT_DOWN);
        if (Math.abs(t - c.lit[k]) > 0.01) busy = true;

        // The path fills each diamond it passes, and the top once the path reaches it.
        const outcome = k === n - 1 && (c.ap >= n || reach >= n);
        if ((c.sh[k] === 'dec' || outcome) && t > 0.6) {
          c.dec[k] += (1 - c.dec[k]) * ease(DEC_UP);
        } else if (c.dec[k] > 0) {
          // An old outcome left mid-column after the column grew clears fast, so boxes,
          // documents and data stores never sit filled in the middle of a path.
          const stale = c.sh[k] !== 'dec' && k < n - 1;
          c.dec[k] *= decay(stale ? 0.8 : c.sh[k] === 'dec' ? DEC_DECAY_DIAMOND : DEC_DECAY_OUTCOME);
        }
        if (k >= n) c.dec[k] = 0;
        if (c.dec[k] < 0.01) c.dec[k] = 0;
        else busy = true;
      }

      if (c.ph > n + 1) c.ph = n + 1;
      if (Math.abs(tgt - c.cur) > 0.01 || c.ph > 0) busy = true;
    });

    draw();
    run = busy;
    if (busy) requestAnimationFrame(step);
  }

  function kick() {
    if (run || still()) return;
    run = true;
    last = 0;
    requestAnimationFrame(step);
  }

  /**
   * At rest, several paths climb at once, each starting at its own moment: a new one
   * every 0.6–1.6s (twice that on quiet pages), up to three at a time, never in or next
   * to a column that is already running. While the pointer is working paths, the
   * ambient ones stand aside. Checked often rather than on one long timer, so a busy
   * moment delays the next path instead of skipping it.
   */
  const MAX_PULSES = 3;
  let nextPulse = performance.now() + 800;
  function pulse() {
    const now = performance.now();
    const running = cols.filter((c): c is Column => !!c && c.ap >= 0);
    const hovering = cols.some((c) => c && c.ph > 0);
    if (now >= nextPulse && running.length < MAX_PULSES && !hovering && !still() && !document.hidden && inView) {
      const near = (c: Column) => running.some((r) => Math.abs(r.x - c.x) < C * 2.5);
      const free = cols.filter((c): c is Column => !!c && c.ap < 0 && c.ph === 0 && c.cur >= 2 && !near(c));
      if (free.length) {
        free[Math.floor(Math.random() * free.length)].ap = 0;
        nextPulse = now + (Q ? 2 : 1) * (600 + Math.random() * 1000);
        kick();
      }
    }
    setTimeout(pulse, 100);
  }

  // Rebuild on resize and layout changes, debounced.
  let timer = 0;
  function rebuild() {
    clearTimeout(timer);
    timer = window.setTimeout(build, 100);
  }

  // Pointer listeners only when motion is allowed.
  let listening = false;
  function listen() {
    if (listening || still()) return;
    listening = true;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      kick();
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      mx = my = -1e5;
      kick();
    }, { passive: true });
    // Scrolling moves the quiet canvas under a still pointer.
    if (Q) window.addEventListener('scroll', kick, { passive: true });
    // Skip pulses while the hero (home) or the quiet skyline is out of view.
    const watched = Q ? cv : document.querySelector('.home-hero');
    if (watched) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
      }).observe(watched);
    }
    pulse();
  }

  window.addEventListener('resize', rebuild);
  window.addEventListener('pageshow', rebuild);
  const ro = new ResizeObserver(rebuild);
  document.querySelectorAll('.sidebar, .home-hero').forEach((el) => ro.observe(el));

  // Redraw on theme change, by the toggle or by the system preference.
  const recolor = () => {
    colors = palette();
    draw();
  };
  new MutationObserver(recolor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);

  // Reduced motion switched on or off: rebuild as the still frame or start moving.
  motion.addEventListener('change', () => {
    build();
    listen();
  });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(build);
  build();
  listen();
}
