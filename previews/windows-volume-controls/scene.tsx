import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import wallpaper from './wallpaper.webp';
import './scene.css';

// Windows 10 volume controls redesign: the bottom-right corner of a 1366 × 768
// desktop at 1:1 (820 × 640 design px), so the whole flyout shows with the
// wallpaper as it sits in that corner. The cursor opens the volume flyout from
// the speaker icon: a slider for each app above the speakers, and a line marking
// the speaker level across them all. It turns Spotify down, then the speakers
// (the line and the speaker icons follow), and closes the flyout from the
// speaker icon, as every Windows 10 flyout closes; the loop resets while closed.
type Level = 'steam' | 'edge' | 'spotify' | 'system' | 'speakers';
type Scene = { open: boolean } & Record<Level, number>;
const initial: Scene = { open: false, steam: 42, edge: 50, spotify: 70, system: 50, speakers: 70 };
const poster: Scene = { ...initial, open: true, spotify: 35, speakers: 55 };

const rows: { id: Level; name: string; link?: boolean }[] = [
  { id: 'steam', name: 'Steam Client Bootstrapper' },
  { id: 'edge', name: 'Microsoft Edge' },
  { id: 'spotify', name: 'Spotify' },
  { id: 'system', name: 'System Sounds', link: true },
  { id: 'speakers', name: 'Speakers', link: true },
];

// Drag one slider's thumb to a level; the number follows the hand.
async function slide(a: Act<Scene>, id: Level, to: number) {
  await a.move({ at: `thumb-${id}` });
  await a.wait(160);
  const track = a.rect(`track-${id}`);
  const thumb = a.rect(`thumb-${id}`);
  await a.drag({ x: track.x + track.width * to / 100, y: thumb.y + thumb.height / 2 }, (p) => {
    const t = Math.min(1, Math.max(0, (p.x - track.x) / track.width));
    a.put({ [id]: t * 100 } as Partial<Scene>);
  }, { duration: 850, cursor: 'preserve' });
  a.put({ [id]: to } as Partial<Scene>);
}

async function mix(a: Act<Scene>) {
  await a.wait(900);
  await a.move({ at: 'speaker' });
  await a.wait(180);
  await a.click({ at: 'speaker' });
  a.set({ open: true });
  await a.wait(900);
  await slide(a, 'spotify', 35);
  await a.wait(700);
  await slide(a, 'speakers', 55);
  await a.wait(1600);
  await a.move({ at: 'speaker' });
  await a.wait(150);
  await a.click({ at: 'speaker' });
  a.set({ open: false });
  await a.wait(400);
  await a.snap({ spotify: 70, speakers: 70 });
  await a.wait(500);
}

const Chevron = () => <svg viewBox="0 0 16 16"><path d="M4 10l4-4 4 4" /></svg>;
const Down = () => <svg viewBox="0 0 16 16"><path d="M3.5 6l4.5 4.5L12.5 6" /></svg>;
const Battery = () => <svg viewBox="0 0 16 16"><rect x="1.5" y="5" width="11" height="6" rx="0.5" /><path d="M14 7v2" /><rect className="fill" x="3" y="6.5" width="5" height="3" /></svg>;
const Network = () => <svg viewBox="0 0 16 16"><path d="M2 13.5v.01M2 10a3.5 3.5 0 0 1 3.5 3.5M2 6.5a7 7 0 0 1 7 7M2 3a10.5 10.5 0 0 1 10.5 10.5" /></svg>;
// The speaker shows one wave up to 33, two to 66, three above, as Windows does.
const Speaker = ({ volume }: { volume: number }) => <svg viewBox="0 0 16 16">
  <path d="M2 6h2.5L8 3v10L4.5 10H2z" />
  <path className="wave" data-on={volume > 0} d="M10 6.5a2.2 2.2 0 0 1 0 3" />
  <path className="wave" data-on={volume > 33} d="M11.6 5a4.4 4.4 0 0 1 0 6" />
  <path className="wave" data-on={volume > 66} d="M13.2 3.4a6.6 6.6 0 0 1 0 9.2" />
</svg>;
const ActionCenter = () => <svg viewBox="0 0 16 16"><path d="M2 2.5h12v8.5H7l-3 2.5V11H2z" /><path d="M5 5.5h6M5 8h6" /></svg>;

// Each slider row is a grid: icon, track, number. The track's place in the
// flyout is fixed, so the speaker line can be drawn over every track.
const TRACK_LEFT = 44;
const TRACK_WIDTH = 260;

function Controls() {
  return <Stage className="windows-volume" width={820} height={640} fill unframed
    initial={initial} poster={poster} script={mix} play="loop"
    cursor={{ at: { x: 330, y: 420 }, ripple: true }}>
    {(s) => <div className="scene" aria-hidden="true">
      <div className="wallpaper" style={{ backgroundImage: `url(${wallpaper})` }} />
      <div className="flyout-clip">
        <div className="flyout" data-open={s.open}>
          <div className="flyout__head"><span className="button">Reset</span></div>
          <div className="mixer">
            {rows.map(row => <div key={row.id} className="mixer__row">
              <p className="mixer__name" data-link={row.link || undefined}>{row.name}</p>
              <div className="mixer__slider">
                <span className="mixer__icon"><Speaker volume={s[row.id]} /></span>
                <span className="slider" data-target={`track-${row.id}`}>
                  <span className="slider__fill" style={{ width: `${s[row.id]}%` }} />
                  <span className="slider__thumb" data-target={`thumb-${row.id}`} style={{ left: `${s[row.id]}%` }} />
                </span>
                <span className="mixer__value">{Math.round(s[row.id])}</span>
              </div>
            </div>)}
            <span className="mixer__line" style={{ left: TRACK_LEFT + TRACK_WIDTH * s.speakers / 100 }} />
          </div>
          <div className="device"><span>Select output device</span><Down /></div>
          <div className="toggle-row">
            <p>Volume Mixer</p>
            <div className="toggle-row__switch"><span className="toggle" /><span>On</span></div>
          </div>
        </div>
      </div>
      <div className="taskbar">
        <div className="tray">
          <span className="tray__icon tray__icon--narrow"><Chevron /></span>
          <span className="tray__icon"><Battery /></span>
          <span className="tray__icon"><Network /></span>
          <span className="tray__icon tray__icon--speaker" data-target="speaker" data-active={s.open || undefined}><Speaker volume={s.speakers} /></span>
          <span className="tray__icon"><ActionCenter /></span>
          <span className="tray__clock"><span>5:07 PM</span><span>4/2/2015</span></span>
          <span className="tray__desktop" />
        </div>
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<Controls />);
