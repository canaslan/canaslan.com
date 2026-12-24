import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import { App } from './app';
import { Store } from './store';
import './scene.css';

// Kolay IK on a computer and a phone. The cursor, which never leaves the app window,
// selects the week's one draft (an open shift on Sunday) and publishes it. It turns
// solid in the schedule and arrives on the phone, where a finger then scrolls the list
// down to the next weeks and back up. The loop fades back to the draft.
type Finger = 'low' | 'high' | null;
type Scene = { selected: boolean; published: boolean; phone: boolean; scroll: number; finger: Finger; touching: boolean };
const initial: Scene = { selected: false, published: false, phone: false, scroll: 0, finger: null, touching: false };
const poster: Scene = { ...initial, published: true, phone: true };

const rest = { x: 312, y: 141 }; // an empty part of the grid, in stage px
const END = 503; // how far the phone's list scrolls: its height less the visible part (scene.css)

// The finger lands, then the list moves with it and glides on to the end.
async function swipe(a: Act<Scene>, to: 'end' | 'start') {
  a.put({ finger: to === 'end' ? 'low' : 'high' });
  await a.wait(60);
  a.put({ touching: true });
  await a.wait(220);
  a.put({ finger: to === 'end' ? 'high' : 'low', scroll: to === 'end' ? END : 0 });
  await a.wait(360);
  a.put({ touching: false });
  await a.wait(840);
}

async function publish(a: Act<Scene>) {
  await a.wait(800);
  a.mark('publish');
  await a.click({ at: 'draft', x: 0.75, y: 0.7 });
  a.put({ selected: true });
  await a.wait(500);
  await a.click({ at: 'aim' });
  a.put({ published: true, selected: false });
  await a.wait(600);
  a.mark('phone');
  a.put({ phone: true });
  await a.wait(500);
  await a.move(rest);
  await a.wait(700);
  a.mark('scroll');
  await swipe(a, 'end');
  await a.wait(1100);
  await swipe(a, 'start');
  await a.wait(1100);
  a.mark('reset');
  a.put({ published: false, phone: false });
  await a.wait(900);
}

function DesktopAndMobile() {
  return <Stage className="desktop-mobile" width={468} height={288} fill unframed initial={initial} poster={poster}
    script={publish} play="loop" cursor={{ at: rest, ripple: true, idle: false }}>
    {({ selected, published, phone, scroll, finger, touching }) => <div className="scene" aria-hidden="true">
      <div className="window" data-crop><App published={published} selected={selected} /></div>
      <div className="phone" data-crop><div className="store">
        <Store arrived={phone} scroll={scroll} /><span className="header" />
        <span className="finger" data-at={finger ?? 'low'} data-touching={touching || undefined} />
      </div></div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<DesktopAndMobile />);
