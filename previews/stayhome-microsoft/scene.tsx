import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import poster from './poster.png';
import people1 from './people-1.png';
import people2 from './people-2.png';
import people3 from './people-3.png';
import people4 from './people-4.png';
import people5 from './people-5.png';
import people6 from './people-6.png';
import './scene.css';

// #stayhome, an unofficial Microsoft campaign: the Windows logo as a lit window
// at home. A graphic sequence, not a UI demo, so there's no cursor. The poster
// stays still; inside the window, the people of Can's six frames take turns:
// each fades out, the panes stay lit a beat, and the next fades in. The poster is
// 1136 × 852, shown on a 1090 × 852 stage (the card's shape) with the black edges
// trimmed equally.
const people = [people1, people2, people3, people4, people5, people6];
type Scene = { frame: number };
const initial: Scene = { frame: 0 };
const HOLD = 2200;

async function sequence(a: Act<Scene>) {
  for (let frame = 1; frame < people.length; frame++) {
    await a.wait(HOLD);
    a.set({ frame });
  }
  await a.wait(HOLD);
  a.set({ frame: 0 });
  await a.wait(700);
}

function Stayhome() {
  return <Stage className="stayhome" width={1090} height={852} fill unframed
    initial={initial} script={sequence} play="loop">
    {({ frame }) => <div className="scene" aria-hidden="true">
      <img className="poster" src={poster} alt="" />
      <div className="window">
        {people.map((src, i) => <img key={i} className="people" src={src} alt="" data-on={i === frame} />)}
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<Stayhome />);
