import { createRoot } from 'react-dom/client';
import type { CSSProperties } from 'react';
import { Stage } from './kit/stage';
import type { Act } from './kit/act';
import sun from './sun.png';
import mercury from './mercury.png';
import venus from './venus.png';
import earth from './earth.png';
import mars from './mars.png';
import jupiter from './jupiter.png';
import saturn from './saturn.png';
import uranus from './uranus.png';
import neptune from './neptune.png';
import pluto from './pluto.png';
import './scene.css';

// Solar System Gradients: Can's gradient planets orbiting the Sun, seen from
// above the north pole, so every planet goes round anticlockwise, as in real
// life. Each starts where it really is today (its mean longitude, measured from
// the right-hand side), and its speed follows its real orbital period. The real
// periods run from 88 days (Mercury) to 248 years (Pluto), so they are
// compressed (by the square root) to keep the outer planets visibly moving; the
// order of speeds stays true, the nearer the faster. Sizes are the cover's, at
// a third; the orbits are spaced to fit, not to scale. A graphic piece, so no
// cursor; the script only keeps the stage running.
const SCALE = 0.32;
const BASE = 7; // seconds for one Earth year
const J2000 = Date.UTC(2000, 0, 1, 12);
const years = (Date.now() - J2000) / (365.25 * 86400000);

// name, picture, size on the cover, orbit radius, period (years), mean longitude at J2000 (degrees)
const planets = [
  ['Mercury', mercury, 100, 100, 0.2408, 252.25],
  ['Venus', venus, 100, 142, 0.6152, 181.98],
  ['Earth', earth, 120, 186, 1, 100.46],
  ['Mars', mars, 100, 228, 1.8808, 355.45],
  ['Jupiter', jupiter, 200, 290, 11.862, 34.4],
  ['Saturn', saturn, 180, 358, 29.457, 49.94],
  ['Uranus', uranus, 140, 412, 84.011, 313.23],
  ['Neptune', neptune, 142, 458, 164.79, 304.88],
  ['Pluto', pluto, 60, 494, 247.94, 238.93],
] as const;

async function run(a: Act<{}>) {
  await a.wait(20000);
}

function Orbits() {
  return <Stage className="solar" width={1408} height={1100} fill unframed initial={{}} script={run} play="loop">
    {() => <div className="scene" aria-hidden="true">
      {planets.map(([name, , , r]) => <span key={`${name}-path`} className="path" data-dwarf={name === 'Pluto' || undefined}
        style={{ width: r * 2, height: r * 2 }} />)}
      <img className="sun" src={sun} alt="" style={{ width: 400 * SCALE, height: 400 * SCALE }} />
      {planets.map(([name, src, size, r, period, longitude]) => {
        const duration = BASE * Math.sqrt(period);
        const today = ((longitude + 360 * years / period) % 360 + 360) % 360;
        // A negative delay starts each orbit part-way round: at today's longitude.
        const style = { '--r': `${r}px`, animationDuration: `${duration}s`, animationDelay: `${-duration * today / 360}s` } as CSSProperties;
        return <span key={name} className="orbit" style={style}>
          <span className="arm">
            <img className="planet" src={src} alt="" style={{ width: size * SCALE, height: size * SCALE, animationDuration: style.animationDuration, animationDelay: style.animationDelay }} />
          </span>
        </span>;
      })}
    </div>}
  </Stage>;
}

createRoot(document.getElementById('scene')!).render(<Orbits />);
