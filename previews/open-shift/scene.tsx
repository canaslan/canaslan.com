import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import './scene.css';

// Kolay IK shift management: the cursor opens one of the green open shift cards,
// the Open Shift dialog appears over a dimmed schedule, and the shift is saved.
// The schedule window sits like the other app previews: equal top and left
// inset, running off the right and bottom edges.
type Scene = { open: boolean };
const initial: Scene = { open: false };
const poster: Scene = { open: true };

async function saveOpenShift(a: Act<Scene>) {
  await a.wait(900);
  await a.click({ at: 'shift' });
  a.put({ open: true });
  await a.wait(1500);
  await a.move({ at: 'save' });
  await a.wait(350);
  await a.click({ at: 'save' });
  a.put({ open: false });
  await a.wait(2200);
}

function OpenShift() {
  return <Stage className="open-shift" width={468} height={252} compact={{ below: 420, width: 358, height: 193 }} fill unframed initial={initial} poster={poster}
    script={saveOpenShift} play="loop" cursor={{ at: { wide: { x: 330, y: 215 }, compact: { x: 252, y: 165 } }, ripple: true }}>
    {({ open }) => <div className="scene" aria-hidden="true">
      <div className="window">
        <span className="target shift" data-target="shift" data-cursor="pointer" />
      </div>
      <div className="backdrop" data-open={open}>
        {/* The dialog is a screenshot: its Save target sits on the drawn button, so
            the padding check doesn't apply (data-crop). */}
        <div className="dialog" data-crop>
          <span className="target save" data-target="save" data-cursor="pointer" />
        </div>
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<OpenShift />);
