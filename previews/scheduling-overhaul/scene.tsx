import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import { Before, After } from './screens';
import './scene.css';

// Kolay IK weekly schedule, before and after the redesign. The window sits like
// the other app previews (equal top and left inset, off the right and bottom);
// a divider sweeps across it, the old view on its left and the new one on its
// right. `split` is the divider's place as a share of the window's visible width.
//
// It works like the chart redesign card: an invisible range input covers the
// visible window, so visitors can drag, click or use the arrow keys. The sweep
// plays until they first touch or focus it; from then on the divider stays where
// they leave it.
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
  // The visitor's split (0–100) once they take over; null while the sweep plays.
  const [manual, setManual] = useState<number | null>(null);
  return <Stage className="scheduling-overhaul" width={468} height={252} compact={{ below: 420, width: 358, height: 193 }}
    fill unframed initial={initial} poster={poster} script={compare} play="loop">
    {({ split }) => {
      const shown = manual === null ? split : manual / 100;
      return <div className="compare" data-manual={manual !== null || undefined} style={{ '--split': shown } as React.CSSProperties}>
        <div className="scene" aria-hidden="true">
          <div className="window">
            <div className="screen after"><After /><span className="tag">After</span></div>
            <div className="screen before"><Before /><span className="tag">Before</span></div>
            <div className="divider"><span className="handle">
              <svg viewBox="0 0 16 16"><path d="M6.5 4 2.5 8l4 4M9.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span></div>
          </div>
        </div>
        <p id="compare-description" className="sr">Kolay IK weekly shift schedule, before and after the redesign. Before: shifts are unlabelled coloured blocks. After: each shift card shows its start and end times.</p>
        <input className="control" type="range" min={0} max={100} step={1} value={Math.round(shown * 100)}
          aria-label="Compare weekly schedules, percentage of the old view visible"
          aria-describedby="compare-description"
          onPointerDown={() => setManual(value => value ?? Math.round(shown * 100))}
          onFocus={() => setManual(value => value ?? Math.round(shown * 100))}
          onChange={event => setManual(Number(event.currentTarget.value))} />
      </div>;
    }}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<SchedulingOverhaul />);
