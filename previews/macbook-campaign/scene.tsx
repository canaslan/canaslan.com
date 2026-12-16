import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import line1 from './line1.png';
import line2 from './line2.png';
import macbook from './macbook.png';
import logo from './logo.png';
import './scene.css';

// MacBook campaign: the poster built up the way Apple paces its films, few
// moves, slow and soft, nothing bouncing. The headline comes into focus line by
// line, the MacBook rises gently into place and settles, and the Apple logo
// signs off. Everything holds, then fades together, and it begins again. The
// whole 600 × 848 poster shows, centred on a stage the card's shape
// (1086 × 848) with white either side. A graphic piece, so no cursor.
type Scene = { step: number };
const initial: Scene = { step: 0 };
const poster: Scene = { step: 4 };

const layers = [
  { name: 'line1', src: line1, top: 170, step: 1 },
  { name: 'line2', src: line2, top: 257, step: 2 },
  { name: 'macbook', src: macbook, top: 356, step: 3 },
  { name: 'logo', src: logo, top: 765, step: 4 },
];

async function film(a: Act<Scene>) {
  await a.wait(250);
  a.set({ step: 1 });
  await a.wait(650);
  a.set({ step: 2 });
  await a.wait(900);
  a.set({ step: 3 });
  await a.wait(1500);
  a.set({ step: 4 });
  await a.wait(3400);
  a.set({ step: 0 });
  await a.wait(800);
}

function Campaign() {
  return <Stage className="macbook" width={1086} height={848} fill unframed
    initial={initial} poster={poster} script={film} play="loop">
    {({ step }) => <div className="scene" aria-hidden="true">
      <div className="poster">
        {layers.map(layer => <img key={layer.name} className={`layer layer--${layer.name}`} src={layer.src} alt=""
          style={{ top: layer.top }} data-on={step >= layer.step} />)}
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<Campaign />);
