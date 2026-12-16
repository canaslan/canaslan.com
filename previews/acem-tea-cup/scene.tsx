import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import set from './set.webp';
import lid from './lid.webp';
import './scene.css';

// Acem Takeaway Tea Cup: the lid floats above the stacked cups, as in Can's
// render. It drifts slowly down towards the top cup, turning a little as it comes,
// hovers just above the rim, then rises back to where it started. It never
// touches: the lid is rendered from above and the cups from the side, so it
// suggests closing rather than fitting. Through it all the lid floats, a slow
// bob of a few pixels. A product piece, so no cursor. The frame is Can's
// 1600 × 900 render cropped to 1152 × 900 (the card's shape) around the set.
type Scene = { lowered: boolean };
const initial: Scene = { lowered: false };

async function float(a: Act<Scene>) {
  await a.wait(1400);
  a.set({ lowered: true });
  await a.wait(3600);
  a.set({ lowered: false });
  await a.wait(2600);
}

function Cup() {
  return <Stage className="acem" width={1152} height={900} fill unframed
    initial={initial} script={float} play="loop">
    {({ lowered }) => <div className="scene" aria-hidden="true">
      <img className="set" src={set} alt="" />
      <div className="lid" data-lowered={lowered}>
        <img className="lid__img" src={lid} alt="" />
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<Cup />);
