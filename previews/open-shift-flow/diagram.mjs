// How an open shift moves between two departments, rendered with Pele from Mermaid.
// Geometry follows Can's original diagram, with the rows and notes drawn closer so the
// text is larger on the card; colours and type come from the website's tokens.
import { render } from 'pele';

// id: [centre x, centre y, width, height, lines]
export const nodes = {
  Branch: [640, 100, 284, 72, ['Branch (Location)']],
  DepA: [410, 240, 284, 72, ['Department A']],
  DepB: [870, 240, 284, 72, ['Department B']],
  NoteA: [124, 240, 224, 72, ['Can view Department', 'B’s schedule']],
  NoteB: [1156, 240, 224, 72, ['Can view Department', 'A’s schedule']],
  Create: [410, 384, 284, 80, ['Creates an open shift', 'and publishes']],
  Assign: [870, 384, 284, 80, ['Assigns an employee', 'from the department']],
  Assignee: [410, 528, 284, 72, ['Shift has an assignee']],
  Away: [870, 660, 284, 80, ['Employee is shown as', '“Away” on the schedule']],
};

export const edges = [
  ['Branch', 'DepA', 'M640 136V170H410V204'], ['Branch', 'DepB', 'M640 136V170H870V204'],
  ['DepA', 'Create', 'M410 276V344'], ['DepB', 'Assign', 'M870 276V344'],
  ['Create', 'DepB', 'M552 384H640V240H728', ['visible', 'to Dep. B'], 652, 308],
  ['Create', 'Assignee', 'M410 424V492'], ['Assign', 'Assignee', 'M870 424V528H552'],
  ['Assignee', 'Away', 'M410 564V592H870V620'],
];

// The drawn content's bounds, a few units clear of the outermost boxes.
export const view = { x: 14, y: 60, width: 1252, height: 644 };

const tspans = (lines, x, size) => lines.map((t, i) => `<tspan x="${x}" y="${((i - (lines.length - 1) / 2) * size * 1.2 + size * 0.35).toFixed(1)}">${t}</tspan>`).join('');

export function diagram() {
  const source = 'flowchart TD\n' + Object.entries(nodes).map(([id, n]) => `${id}["${n[4].join('<br/>')}"]`).join('\n') + '\n'
    + edges.map(([a, b, , label]) => label ? `${a} -.->|${label.join(' ')}| ${b}` : `${a} --> ${b}`).join('\n');
  let { svg, error } = render(source);
  if (error) throw error;
  svg = svg
    .replace(/viewBox="[^"]+" width="[^"]+" height="[^"]+"/, `viewBox="${view.x} ${view.y} ${view.width} ${view.height}"`)
    .replace(/max-width:100%;height:auto;/, '')
    .replace(/ role="graphics-document document"/, ' aria-hidden="true"')
    .replace(/<g class="pele-edges"/, '<defs><marker id="arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--pele-line)"/></marker></defs><g class="pele-edges"');
  for (const [id, [x, y, w, h, lines]] of Object.entries(nodes)) {
    const node = new RegExp(`(class="pele-node [^"]+" data-id="${id}" transform=")translate[^"]+("><rect )x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+"([^>]*>)<text[^>]*>.*?</text>`);
    if (!node.test(svg)) throw new Error(`Pele dropped ${id}`);
    svg = svg.replace(node, `$1translate(${x},${y})$2x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"$3<text class="pele-label" text-anchor="middle">${tspans(lines, 0, id.startsWith('Note') ? 17 : 22)}</text>`);
  }
  for (const [a, b, d, label, x, y] of edges) {
    const id = `L_${a}_${b}_0`;
    if (!svg.includes(`data-id="${id}"`)) throw new Error(`Pele dropped ${id}`);
    svg = svg.replace(new RegExp(`(class="pele-edge" data-id="${id}">).*?</g>`), `$1<path d="${d}" marker-end="url(#arrow)"/></g>`);
    if (label) svg = svg.replace(new RegExp(`(class="pele-edge-label" data-id="${id}">).*?</g>`), `$1<text>${label.map((t, i) => `<tspan x="${x}" y="${y + i * 21}">${t}</tspan>`).join('')}</text></g>`);
  }
  return svg;
}
