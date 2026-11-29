import { useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import { Camera } from './kit/motion/Camera';
import type { Act } from './kit/act';
import type { Rect } from './kit/measure';
import { svg, journey, view, drill } from './diagram.json';
import './scene.css';

// lit: how many journey boxes are lit; the connector into each box draws as it lights.
type Scene = { lit: number; focus: Rect | null };
const initial: Scene = { lit: 0, focus: null };
const poster: Scene = { lit: journey.length, focus: null };

async function trace(a: Act<Scene>) {
  await a.wait(700);
  await a.set({ lit: 1 });
  await a.wait(500);
  for (let n = 2; n <= 6; n++) { // Route entitlements to Visuals
    await a.set({ lit: n });
    await a.wait(650);
  }
  // The drill-down is the payoff, too small to read in the wide shot: push in once.
  a.mark('push');
  await a.set({ focus: a.rect('drill', { layout: true }) });
  await a.wait(1150);
  await a.set({ lit: 7 }); // Drilldown action
  await a.wait(850);
  await a.set({ lit: 8 }); // Centre page
  await a.wait(1700);
  await a.set({ focus: null });
  await a.wait(1150);
  a.mark('export');
  await a.set({ lit: 9 }); // Export
  await a.wait(2300);
  // The journey clears in place, last step first.
  for (let n = journey.length - 1; n >= 0; n--) {
    a.put({ lit: n });
    await a.wait(70);
  }
  await a.wait(600);
}

function Diagram({ lit }: { lit: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    journey.forEach((id, i) => {
      root.querySelector(`.pele-node[data-id="${id}"]`)?.toggleAttribute('data-lit', i < lit);
      if (i > 0) {
        const edge = `L_${journey[i - 1]}_${id}_0`;
        root.querySelector(`.trace[data-edge="${edge}"]`)?.toggleAttribute('data-lit', i < lit);
        root.querySelector(`.pele-edge-label[data-id="${edge}"]`)?.toggleAttribute('data-lit', i < lit);
      }
    });
  }, [lit]);
  return <div ref={ref} className="diagram" dangerouslySetInnerHTML={{ __html: svg }} />;
}

const pct = (v: number, from: number, size: number) => `${((v - from) / size) * 100}%`;

function SystemDesign() {
  return <Stage className="system-design" width={468} height={252} compact={{ below: 420, width: 358, height: 193 }}
    fill initial={initial} poster={poster} script={trace} play="loop">
    {({ lit, focus }) => (
      <Camera focus={focus} max={2.4} pad={20} feather={22}>
        <div className="sheet">
          <div className="frame">
            <Diagram lit={lit} />
            <span className="drill" data-target="drill" style={{
              left: pct(drill.x, view.x, view.width), top: pct(drill.y, view.y, view.height),
              width: pct(drill.x + drill.width, drill.x, view.width), height: pct(drill.y + drill.height, drill.y, view.height),
            }} />
          </div>
        </div>
      </Camera>
    )}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<SystemDesign />);
