import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import './scene.css';

// Kolay IK on mobile: two phones side by side. A finger scrolls the shift details
// down to the colleagues on the same shift, then the store schedule down to the
// next weeks, and scrolls both back so the loop ends where it began.
type Throw = { ms: number; ease: string } | null;
type Scene = { details: number; store: number; throwing: Throw };
type Screen = 'details' | 'store';

// How far each screen scrolls, in stage pixels: its content's height less the
// part of the phone's screen below the header (see scene.css for the sizes).
const U = 150 / 598;
const range = {
  details: (1296 * 533 / 511 - (947 - 102 * 533 / 511)) * U,
  store: (970 * 533 / 532 - (947 - 181 * 533 / 532)) * U,
};
const initial: Scene = { details: 0, store: 0, throwing: null };
const poster: Scene = { details: range.details, store: 0, throwing: null };

// One flick: the content stays under the finger, then carries on at the speed the
// finger left it and eases to the end.
async function flick(a: Act<Scene>, screen: Screen, to: 'end' | 'start') {
  const total = range[screen];
  const drag = Math.min(76, total * 0.72);
  const up = to === 'end';
  const box = a.rect(screen);
  const x = box.x + box.width * 0.62;
  const from = box.y + box.height * (up ? 0.74 : 0.4);
  const offset = (moved: number) => up ? moved : total - moved;
  await a.move({ x, y: from }, { duration: 420 });
  const samples: { d: number; t: number }[] = [];
  a.put({ throwing: null });
  await a.drag({ x, y: from + (up ? -drag : drag) }, (at) => {
    const moved = Math.abs(at.y - from);
    samples.push({ d: moved, t: performance.now() });
    a.put({ [screen]: offset(moved) });
  }, { duration: 340, path: (t, p, q) => ({ x: p.x, y: p.y + (q.y - p.y) * t }) });
  const last = samples.slice(-4);
  const speed = last.length > 1 ? (last.at(-1)!.d - last[0]!.d) / Math.max(1, last.at(-1)!.t - last[0]!.t) : 0.1;
  const ms = 620;
  // The curve's first slope is the finger's speed.
  const slope = Math.min(0.95, (0.25 * speed * ms) / (total - drag));
  a.put({ throwing: { ms, ease: `cubic-bezier(0.25, ${slope.toFixed(3)}, 0.35, 1)` }, [screen]: offset(total) });
  await a.wait(ms);
}

async function scrollBoth(a: Act<Scene>) {
  await a.wait(1000);
  a.mark('details');
  await flick(a, 'details', 'end');
  await a.wait(1300);
  a.mark('store');
  await flick(a, 'store', 'end');
  await a.wait(1500);
  a.mark('back');
  await flick(a, 'store', 'start');
  await a.wait(200);
  await flick(a, 'details', 'start');
  await a.wait(1000);
}

function Phone({ screen, offset, throwing }: { screen: Screen; offset: number; throwing: Throw }) {
  return <div className={`phone phone--${screen}`} data-crop>
    <div className="screen" data-target={screen}>
      <div className="content" style={{ transform: `translate3d(0, ${-offset}px, 0)`, transition: throwing ? `transform ${throwing.ms}ms ${throwing.ease}` : 'none' }} />
      <div className="header" />
    </div>
  </div>;
}

function MobileShifts() {
  return <Stage className="mobile-shifts" width={468} height={382} fill unframed initial={initial} poster={poster}
    script={scrollBoth} play="loop" cursor={{ at: { x: 180, y: 250 }, style: 'touch' }}>
    {({ details, store, throwing }) => <div className="scene" aria-hidden="true">
      <Phone screen="details" offset={details} throwing={throwing} />
      <Phone screen="store" offset={store} throwing={throwing} />
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<MobileShifts />);
