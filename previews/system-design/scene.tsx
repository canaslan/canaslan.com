import { createRoot } from 'react-dom/client';
import { Stage } from './kit/stage';
import { svg } from './diagram.json';
import './scene.css';

// The whole diagram, fitted to the card. Only the arrows move: their dashes flow
// towards each arrowhead. Under reduced motion the dashes hold still.
function SystemDesign() {
  return <Stage className="system-design" width={468} height={252} compact={{ below: 420, width: 358, height: 193 }}
    fill unframed>
    {() => <div className="frame" dangerouslySetInnerHTML={{ __html: svg }} />}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<SystemDesign />);
