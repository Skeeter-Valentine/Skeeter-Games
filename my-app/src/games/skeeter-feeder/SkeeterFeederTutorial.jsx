import { useMemo } from 'react';
import { WalkthroughPanel, useWalkthrough } from '../../components/Walkthrough';
import { skeeterFeederWalkthrough } from './walkthrough.js';
import { Cone, Kid } from './art.jsx';

// Skeeter Feeder "Learn to play": a 5 x 5 board solved with the basic moves.
//   . . . . .
//   K . . K .
//   . . . . .
//   K . . . K
//   . . . K .
const BOARD = { size: 5, kids: [5, 8, 15, 19, 23], rows: [1, 1, 1, 1, 1], cols: [1, 1, 1, 0, 2] };
export const SKEETER_FEEDER_TUTORIAL_KEY = 'skeeter-feeder:tutorial-seen';

function words(step) {
  switch (step.reason) {
    case 'noKid': return { title: 'No kid, no cone',
      text: 'Every cone has to sit right beside a kid: up, down, left or right. The glowing squares don\'t touch any kid, so they stay empty. Tap each one to mark it ×.' };
    case 'zero': return { title: `A ${step.kind} with 0`,
      text: `The numbers count the cones in each row and column. This ${step.kind} says 0, so none of its squares gets a cone. Mark the glowing ones ×.` };
    case 'aroundCone': return { title: 'Cones don\'t touch',
      text: 'No two cones may touch, not even corner to corner. So the eight squares around a cone stay empty. Mark the glowing ones ×.' };
    case 'lineDone': return { title: `This ${step.kind} has its cone${step.clue === 1 ? '' : 's'}`,
      text: `This ${step.kind} needs ${step.clue} cone${step.clue === 1 ? '' : 's'}, and ${step.clue === 1 ? 'it\'s' : 'they\'re'} already there. The rest of it stays empty: mark the glowing squares ×.` };
    case 'onlySpot': return { title: 'Only one spot left',
      text: 'This kid is still hungry, and only one square beside them is still open. Their cone has to go there. Tap it.' };
    default: return { title: `Just enough room`,
      text: `This ${step.kind} needs ${step.clue} cone${step.clue === 1 ? '' : 's'}, and it has exactly ${step.clue === 1 ? 'one open square' : `${step.clue} open squares`} left. ${step.clue === 1 ? 'That square gets a cone' : 'They all get cones'}. Tap ${step.clue === 1 ? 'it' : 'them'}.` };
  }
}

export default function SkeeterFeederTutorial({ onDone }) {
  const steps = useMemo(() => skeeterFeederWalkthrough(BOARD).map(step => ({
    ...step, ...words(step),
    wrong: step.action === 'cone' ? 'Not that one. Look at the outlined kid or line and its glowing square.' : 'That square isn\'t ruled out yet. Mark the glowing ones.',
  })), []);
  const walk = useWalkthrough(steps, SKEETER_FEEDER_TUTORIAL_KEY);
  const cones = new Set(walk.applied.filter(entry => entry.step.action === 'cone').map(entry => entry.id));
  const marks = new Set(walk.applied.filter(entry => entry.step.action === 'mark').map(entry => entry.id));
  const targets = new Set(walk.remaining);
  const focus = new Set(walk.step?.focus ?? []);
  const { size, kids, rows, cols } = BOARD;
  const kidSet = new Set(kids);
  const lineFocus = (kind, index) => walk.step?.kind === kind && walk.step?.line === `${kind} ${index + 1}` ? ' wt-focus' : '';

  return <WalkthroughPanel walk={walk} steps={steps} label="Learn to play Skeeter Feeder" onExit={() => onDone(null)}
    intro={<>
      <h2>How Skeeter Feeder works</h2>
      <ul>
        <li>Every <strong>kid</strong> gets one <strong>ice cream cone</strong>, right beside them: up, down, left or right. Nobody shares.</li>
        <li>Cones never <strong>touch</strong> each other, not even corner to corner.</li>
        <li>The <strong>numbers</strong> say how many cones go in each row and column.</li>
      </ul>
      <p>A handful of simple moves solve this little board. Let's do it together.</p>
    </>}
    done={<>
      <h2>Everybody's eating</h2>
      <ol>
        <li>Squares with <strong>no kid</strong> beside them, and rows or columns with a <strong>0</strong>: mark them ×.</li>
        <li>Around every cone, and in lines that already have their cones: mark ×.</li>
        <li>A hungry kid with <strong>one open spot</strong>, or a line with exactly enough room: those are cones.</li>
      </ol>
      <p>Bigger boards use the same moves, just more of them.</p>
    </>}
    doneActions={[{ label: 'Try a small practice puzzle', primary: true, onClick: () => onDone('practice') }, { label: 'Today\'s puzzle', onClick: () => onDone('daily') }]}
    board={<div className="se-board wt-se-board" style={{ '--size': size }} aria-label="Walkthrough board">
      <div className="se-corner" aria-hidden="true" />
      {cols.map((clue, c) => <div key={`c${c}`} className={`se-clue${lineFocus('column', c)}`}>{clue}</div>)}
      {rows.map((clue, r) => [
        <div key={`r${r}`} className={`se-clue${lineFocus('row', r)}`}>{clue}</div>,
        ...Array.from({ length: size }, (_, c) => {
          const id = r * size + c;
          const highlight = `${focus.has(id) ? ' wt-focus' : ''}${targets.has(id) ? ' wt-target' : ''}`;
          if (kidSet.has(id)) return <div key={id} className={`se-cell se-kid-cell${highlight}`}><Kid /></div>;
          const cone = cones.has(id), mark = marks.has(id);
          return <button key={id} type="button" className={`se-cell${mark ? ' marked' : ''}${highlight}`} disabled={walk.phase !== 'play'}
            aria-label={`Row ${r + 1}, column ${c + 1}, ${cone ? 'cone' : mark ? 'marked empty' : 'empty'}${targets.has(id) ? ', next move' : ''}`}
            onClick={() => walk.tap(id)}>
            {cone ? <Cone /> : mark ? <span aria-hidden="true">×</span> : null}
          </button>;
        }),
      ])}
    </div>} />;
}
