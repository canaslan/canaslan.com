import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import './scene.css';

// Kolay IK weekly schedule, before and after the redesign. The window sits like
// the other app previews (equal top and left inset, off the right and bottom);
// a divider sweeps across it, the old view on its left and the new one on its
// right, as on the chart redesign card. `split` is the divider's place as a
// share of the window's visible width.
type Scene = { split: number };
const initial: Scene = { split: 0.5 };
const poster: Scene = { split: 0.5 };
const SWEEP = 1600; // matches the transition in scene.css

async function compare(a: Act<Scene>) {
  await a.wait(1400);
  a.put({ split: 0.84 });
  await a.wait(SWEEP + 1300);
  a.put({ split: 0.16 });
  await a.wait(SWEEP * 1.4 + 1300);
  a.put({ split: 0.5 });
  await a.wait(SWEEP);
}

function SchedulingOverhaul() {
  return <Stage className="scheduling-overhaul" width={468} height={252} compact={{ below: 420, width: 358, height: 193 }}
    fill unframed initial={initial} poster={poster} script={compare} play="loop">
    {({ split }) => <div className="scene" aria-hidden="true" style={{ '--split': split } as React.CSSProperties}>
      <div className="window">
        <div className="screen after"><span className="tag">After</span></div>
        <div className="screen before"><span className="tag">Before</span></div>
        <div className="divider"><span className="handle">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 4 2.5 8l4 4M9.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span></div>
      </div>
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<SchedulingOverhaul />);
