// The SRA for MATs reporting relationships, rendered with Pele from Mermaid.
// Geometry is the hand-routed layout from the approved brand-pele diagram; colours
// and type come from the website's tokens through scene.css.
import { render } from 'pele';

export const nodes = {
  C: [150, 72, 'Context selector', 'Trust or centre'],
  R: [475, 72, 'Route entitlements', 'Access permissions'],
  N: [800, 72, 'Side navigation', 'Main areas'],
  A: [1125, 72, 'Admin area', 'Role-gated'],
  T: [475, 222, 'Trust dashboard', 'Trust overview'],
  B: [255, 364, 'Tabs', 'View selection'],
  G: [695, 364, 'Global filters', 'Sticky'],
  V: [475, 504, 'Visuals', 'Charts and tables'],
  F: [800, 504, 'Local filters', 'Page-specific'],
  D: [475, 648, 'Drilldown action', 'Select a centre'],
  P: [800, 648, 'Centre page', 'Centre detail'],
  E: [1125, 648, 'Export', 'CSV or PDF'],
};

export const edges = [
  ['C', 'R', 'sets routes', 'M258 72H367', 312, 61], ['R', 'N', 'shows / hides', 'M583 72H692', 637, 61], ['N', 'A', 'opens', 'M908 72H1017', 963, 61],
  ['N', 'T', 'opens dashboard', 'M800 109V222H583', 690, 211], ['N', 'E', 'direct access', 'M862 109V160H1125V611', 1000, 149],
  ['T', 'B', 'contains', 'M421 259V287H255V327', 335, 276], ['T', 'G', 'uses', 'M529 259V287H695V327', 615, 276],
  ['B', 'V', 'changes view', 'M255 401V504H367', 306, 493], ['G', 'V', 'refines selection', 'M695 401V440H529V467', 614, 429],
  ['V', 'D', 'supports', 'M475 541V611', 522, 580], ['D', 'P', 'opens', 'M583 648H692', 638, 637], ['P', 'F', 'adds', 'M800 611V541', 831, 580],
  ['F', 'V', 'refines detail', 'M692 504H583', 638, 493], ['P', 'E', 'shares\nfiltered view', 'M908 648H1017', 963, 619],
];

// The journey the animation traces: choose a trust, reach its dashboard, filter,
// drill into a centre, export what you see.
export const journey = ['C', 'R', 'N', 'T', 'G', 'V', 'D', 'P', 'E'];

// The drawn content's bounds, a few units clear of the outermost boxes.
export const view = { x: 38, y: 31, width: 1199, height: 658 };

// The drill-down the camera pushes in on: Visuals, Drilldown action, Centre page, Local filters.
export const drill = { x: 359, y: 459, width: 557, height: 234 };

const end = (d) => {
  const pts = [];
  let x = 0, y = 0;
  for (const [, cmd, n] of d.matchAll(/([MHV])\s*([\d.]+(?:\s+[\d.]+)?)/g)) {
    const v = n.split(/\s+/).map(Number);
    if (cmd === 'M') [x, y] = v; else if (cmd === 'H') x = v[0]; else y = v[0];
    pts.push([x, y]);
  }
  const [px, py] = pts.at(-2), [ex, ey] = pts.at(-1);
  const dx = Math.sign(ex - px), dy = Math.sign(ey - py);
  // An arrowhead the size Pele's marker draws at this stroke width, tip on the end.
  const L = 10, W = 5;
  const bx = ex - dx * L, by = ey - dy * L;
  return `M${ex} ${ey}L${bx - dy * W} ${by + dx * W}L${bx + dy * W} ${by - dx * W}Z`;
};

export function diagram() {
  const source = 'flowchart TD\n' + Object.entries(nodes).map(([id, n]) => `${id}["${n[2]}<br/>${n[3]}"]`).join('\n') + '\n' + edges.map(([a, b, s]) => `${a} -->|${s.replace('\n', ' ')}| ${b}`).join('\n');
  let { svg, error } = render(source);
  if (error) throw error;
  svg = svg
    .replace(/viewBox="[^"]+" width="[^"]+" height="[^"]+"/, `viewBox="${view.x} ${view.y} ${view.width} ${view.height}"`)
    .replace(/max-width:100%;height:auto;/, '')
    .replace(/ role="graphics-document document"/, ' aria-hidden="true"')
    .replace(/<g class="pele-edges"/, '<defs><marker id="arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--pele-line)"/></marker></defs><g class="pele-edges"');
  for (const [id, [x, y]] of Object.entries(nodes)) {
    svg = svg
      .replace(new RegExp(`(class="pele-node [^"]+" data-id="${id}" transform=")translate[^"]+`), `$1translate(${x},${y})`)
      .replace(new RegExp(`(data-id="${id}" transform="[^"]+"><rect )x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+"`), '$1x="-108" y="-37" width="216" height="74"');
  }
  let traces = '';
  for (const [a, b, s, d, x, y] of edges) {
    const id = `L_${a}_${b}_0`;
    if (!svg.includes(`data-id="${id}"`)) throw new Error(`Pele dropped ${id}`);
    svg = svg
      .replace(new RegExp(`(class="pele-edge" data-id="${id}">).*?</g>`), `$1<path d="${d}" marker-end="url(#arrow)"/></g>`)
      .replace(new RegExp(`(class="pele-edge-label" data-id="${id}">).*?</g>`), `$1<text x="${x}" y="${y}" text-anchor="middle">${s.split('\n').map((t, i) => `<tspan x="${x}" dy="${i ? 14 : 0}">${t}</tspan>`).join('')}</text></g>`);
    const i = journey.indexOf(a);
    if (i >= 0 && journey[i + 1] === b) traces += `<g class="trace" data-edge="${id}"><path class="trace__line" d="${d}" pathLength="1"/><path class="trace__tip" d="${end(d)}"/></g>`;
  }
  // The traced journey draws over the quiet edges and under the boxes.
  svg = svg.replace(/(<g class="pele-nodes")/, `<g class="traces">${traces}</g>$1`);
  if (!svg.includes('class="traces"')) throw new Error('Pele node group not found');
  return svg;
}
