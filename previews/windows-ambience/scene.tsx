import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import campus from './campus.webp';
import soundscapes from './soundscapes.webp';
import windFarm from './wind-farm.webp';
import station from './station.webp';
import wallpaper from './wallpaper.webp';
import './scene.css';

// Windows Ambience: a Windows 10 feature concept. The bottom-right corner of the
// desktop at the scale of Can's mock (1144 × 894 design px, the flyout at its mock
// size of 407 × 816), so the whole flyout shows. The cursor opens the volume
// flyout from the speaker icon in the taskbar, where Ambience sits above the
// device volume; it browses the soundscapes, plays Wind Farm, then turns the
// headphones down, and the speaker icons follow the level. Clicking the speaker
// again closes the flyout, as every Windows 10 flyout closes; the loop resets
// while it's closed.
type Scene = { open: boolean; playing: boolean; volume: number };
const initial: Scene = { open: false, playing: false, volume: 50 };
const poster: Scene = { open: true, playing: true, volume: 30 };
const QUIETER = 30;

const sounds = [
  { id: 'campus', title: 'Microsoft Redmond Campus', photo: campus },
  { id: 'soundscapes', title: 'Productivity Soundscapes by Brian Eno', photo: soundscapes },
  { id: 'farm', title: 'Wind Farm', photo: windFarm },
  { id: 'station', title: 'Inside the International Space Station', photo: station },
];

async function listen(a: Act<Scene>) {
  await a.wait(900);
  await a.move({ at: 'speaker' });
  await a.wait(180);
  await a.click({ at: 'speaker' });
  a.set({ open: true });
  await a.wait(800);
  // Browse down the soundscapes, then play Wind Farm.
  await a.move({ at: 'card-campus', x: 0.66, y: 0.4 });
  await a.wait(700);
  await a.move({ at: 'card-soundscapes', x: 0.6, y: 0.45 });
  await a.wait(450);
  await a.move({ at: 'play-farm', x: 0.75, y: 0.62 });
  await a.wait(350);
  await a.click({ at: 'play-farm', x: 0.75, y: 0.62 });
  a.set({ playing: true });
  await a.wait(1100);
  // Turn the headphones down: the number and both speaker icons follow.
  await a.move({ at: 'thumb' });
  await a.wait(150);
  const track = a.rect('track');
  const thumb = a.rect('thumb');
  const end = track.x + track.width * QUIETER / 100;
  await a.drag({ x: end, y: thumb.y + thumb.height / 2 }, (p) => {
    const t = Math.min(1, Math.max(0, (p.x - track.x) / track.width));
    a.put({ volume: t * 100 });
  }, { duration: 900, cursor: 'preserve' });
  a.put({ volume: QUIETER });
  await a.wait(2000);
  // Close it from the speaker, then reset unseen.
  await a.move({ at: 'speaker' });
  await a.wait(150);
  await a.click({ at: 'speaker' });
  a.set({ open: false });
  await a.wait(400);
  await a.snap({ playing: false, volume: 50 });
  await a.wait(500);
}

const Chevron = () => <svg viewBox="0 0 16 16"><path d="M4 10l4-4 4 4" /></svg>;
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
const Play = () => <svg viewBox="0 0 16 16"><path d="M5.5 3.5v9l7-4.5z" /></svg>;
const Pause = () => <svg viewBox="0 0 16 16"><path d="M5 3.5v9M11 3.5v9" /></svg>;

// The Windows 10 default (hero) wallpaper, which Can supplied.
const Wallpaper = () => <div className="wallpaper" style={{ backgroundImage: `url(${wallpaper})` }} />;

function Ambience() {
  return <Stage className="windows-ambience" width={1144} height={894} fill unframed
    initial={initial} poster={poster} script={listen} play="loop"
    cursor={{ at: { x: 640, y: 600 }, ripple: true }}>
    {({ open, playing, volume }) => <div className="scene" aria-hidden="true">
      <Wallpaper />
      <div className="flyout-clip">
        <div className="flyout" data-open={open}>
          <p className="flyout__title">Windows Ambience</p>
          <div className="list">
            <div className="list__track">
              {sounds.map(sound => <div key={sound.id} className="card" data-target={`card-${sound.id}`}
                data-playing={sound.id === 'farm' && playing || undefined}>
                <div className="card__photo" style={{ backgroundImage: `url(${sound.photo})` }} />
                {/* The play bar rises over the foot of the photo; its clip matches the photo. */}
                <span className="card__barclip">
                  <span className="card__bar">
                    <span className="card__play" data-target={`play-${sound.id}`}>
                      <span className="card__icon card__icon--play"><Play /></span>
                      <span className="card__icon card__icon--pause"><Pause /></span>
                    </span>
                  </span>
                </span>
                <p className="card__title">
                  <span className="card__eq"><i /><i /><i /></span>
                  <span className="card__name">{sound.title}</span>
                </p>
              </div>)}
            </div>
            <span className="list__thumb" />
          </div>
          <div className="volume">
            <p className="volume__device">Headphones</p>
            <div className="volume__row">
              <span className="volume__icon"><Speaker volume={volume} /></span>
              <span className="slider" data-target="track">
                <span className="slider__fill" style={{ width: `${volume}%` }} />
                <span className="slider__thumb" data-target="thumb" style={{ left: `${volume}%` }} />
              </span>
              <span className="volume__value">{Math.round(volume)}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="taskbar">
        <div className="tray">
          <span className="tray__icon tray__icon--narrow"><Chevron /></span>
          <span className="tray__icon"><Battery /></span>
          <span className="tray__icon"><Network /></span>
          <span className="tray__icon tray__icon--speaker" data-target="speaker" data-active={open || undefined}><Speaker volume={volume} /></span>
          <span className="tray__icon"><ActionCenter /></span>
          <span className="tray__clock"><span>5:07 PM</span><span>4/2/2015</span></span>
          <span className="tray__desktop" />
        </div>
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<Ambience />);
