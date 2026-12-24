import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import { svg } from './diagram.json';
import './scene.css';

// The whole diagram, fitted to the card. Only the arrows move: their dashes flow
// towards each arrowhead. Under reduced motion the dashes hold still.
// A Stage with no script is a still and stops every animation, so the scene runs
// a plain loop to keep the flow going (and pauses it offscreen).
const flow = async (a: Act<object>) => { await a.wait(9000); };
function OpenShiftFlow() {
  return <Stage className="open-shift-flow" width={468} height={252} compact={{ below: 420, width: 358, height: 193 }}
    fill unframed initial={{}} script={flow} play="loop">
    {() => <div className="frame" dangerouslySetInnerHTML={{ __html: svg }} />}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<OpenShiftFlow />);
