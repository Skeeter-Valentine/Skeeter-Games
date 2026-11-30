import { useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '../../components/Navbar';
import DailyResults from '../../components/DailyResults';
import useUndoShortcut from '../../components/useUndoShortcut';
import { useDailyDate, useArchive, useGauntlet } from '../../components/DailyBoundary';
import { WalkthroughPrompt, walkthroughSeen } from '../../components/Walkthrough';
import { useClockRunning } from '../../components/useDailyClock';
import SkeeterFeederTutorial, { SKEETER_FEEDER_TUTORIAL_KEY } from './SkeeterFeederTutorial';
import { readLocal, writeLocal } from '../../utils/dailyStats.js';
import { puzzleSnapshot } from '../../utils/archive.js';
import { PRACTICE_SIZES, dailyPuzzle, evaluateBoard, generatePuzzle, practiceLevel } from './puzzle.js';
import { Cone, Kid } from './art.jsx';
import './SkeeterFeeder.css';

export const SKEETER_FEEDER_TITLE = 'Skeeter Feeder';
const saveKey = (date, archive) => `${archive ? 'archive:v1:' : ''}skeeter-feeder-daily-v1:${date}`;

export function restoreProgress(puzzle, saved) {
  const empty = { cones: [], marks: [], seconds: 0, started: false };
  const kids = new Set(puzzle.kids);
  const validCells = list => Array.isArray(list) && new Set(list).size === list.length
    && list.every(id => Number.isInteger(id) && id >= 0 && id < puzzle.size * puzzle.size && !kids.has(id));
  if (!saved || saved.fingerprint !== JSON.stringify(puzzle) || !validCells(saved.cones) || !validCells(saved.marks)
    || saved.cones.some(id => saved.marks.includes(id))) return empty;
  return { cones: saved.cones, marks: saved.marks,
    seconds: Number.isInteger(saved.seconds) && saved.seconds >= 0 ? saved.seconds : 0,
    started: !!saved.started || saved.cones.length > 0 || saved.marks.length > 0 };
}

function newGame(date, mode = 'daily', size = 8, archive = false) {
  const puzzle = mode === 'daily' ? puzzleSnapshot('skeeter-feeder', date, () => dailyPuzzle(date))
    : generatePuzzle(size, `practice:${Math.random()}`, practiceLevel(size));
  const progress = restoreProgress(puzzle, mode === 'daily' ? readLocal(saveKey(date, archive), null) : null);
  return { puzzle, mode, ...progress, past: [], future: [] };
}

// What a tap does to a square: place or remove a cone, mark or unmark it, or
// clear it.
function applyAction(cones, marks, id, action) {
  const nextCones = cones.filter(cell => cell !== id), nextMarks = marks.filter(cell => cell !== id);
  if (action === 'cone') nextCones.push(id);
  if (action === 'mark') nextMarks.push(id);
  return [nextCones, nextMarks];
}

export default function SkeeterFeeder() {
  const date = useDailyDate();
  const archive = !!useArchive()?.archive;
  const [game, setGame] = useState(() => newGame(date, 'daily', 8, archive));
  const [tool, setTool] = useState('cone');
  const [practiceSize, setPracticeSize] = useState(8);
  // "Learn to play" walkthrough (never inside the Skeeter Gauntlet).
  const inGauntlet = !!useGauntlet();
  const [learning, setLearning] = useState(false);
  const [seenTutorial, setSeenTutorial] = useState(() => walkthroughSeen(SKEETER_FEEDER_TUTORIAL_KEY));
  const boardRef = useRef(null);
  const drag = useRef(null); // { action, seen } while marking several squares
  const { puzzle, cones, marks } = game;
  const { size, kids, rows, cols } = puzzle;
  const kidSet = useMemo(() => new Set(kids), [kids]);
  const status = useMemo(() => evaluateBoard(puzzle, cones), [puzzle, cones]);
  const { won, rowState, colState, touching, lonely } = status;

  // Dailies time from when the puzzle appears; practice from the first move
  // (see useDailyClock.js).
  const clockOn = useClockRunning({ daily: game.mode === 'daily', moved: game.started, done: won, learning,
    promptOpen: !seenTutorial && !inGauntlet });
  useEffect(() => {
    if (!clockOn) return;
    const timer = setInterval(() => setGame(current => ({ ...current, seconds: current.seconds + 1 })), 1000);
    return () => clearInterval(timer);
  }, [clockOn]);

  useEffect(() => {
    if (game.mode === 'daily') writeLocal(saveKey(date, archive), {
      fingerprint: JSON.stringify(puzzle), cones, marks, seconds: game.seconds, started: game.started,
    });
  }, [date, archive, game.mode, game.seconds, game.started, puzzle, cones, marks]);

  function changeMode(mode, nextSize = practiceSize) {
    setLearning(false);
    setGame(newGame(date, mode, nextSize, archive));
    setTool('cone');
  }

  // Applies an action to a square. A new step can be undone on its own; a
  // drag adds its squares to the step it started.
  function apply(id, action, newStep = true) {
    setGame(current => {
      const [nextCones, nextMarks] = applyAction(current.cones, current.marks, id, action);
      return { ...current, cones: nextCones, marks: nextMarks, started: true,
        past: newStep ? [...current.past, { cones: current.cones, marks: current.marks }] : current.past,
        future: newStep ? [] : current.future };
    });
  }

  function commit(nextCones, nextMarks) {
    setGame(current => ({ ...current, cones: nextCones, marks: nextMarks, started: true,
      past: [...current.past, { cones: current.cones, marks: current.marks }], future: [] }));
  }

  // The action a tap with this tool has on a square: tools toggle.
  function actionFor(id, selectedTool) {
    if (selectedTool === 'cone') return cones.includes(id) ? 'erase' : 'cone';
    if (selectedTool === 'mark') return marks.includes(id) ? 'erase' : 'mark';
    return 'erase';
  }

  function pointerDown(event, id) {
    if (won || kidSet.has(id)) return;
    if (event.button !== 0 && event.button !== 2) return;
    event.preventDefault();
    boardRef.current?.querySelector(`[data-cell="${id}"]`)?.focus({ preventScroll: true });
    const selectedTool = event.button === 2 || event.shiftKey ? 'mark' : tool;
    const action = actionFor(id, selectedTool);
    apply(id, action);
    // Marks and erasing can be dragged across several squares; cones can't.
    drag.current = action === 'cone' ? null : { action, seen: new Set([id]) };
  }

  function pointerMove(event) {
    if (!drag.current) return;
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('[data-cell]');
    const id = cell ? Number(cell.dataset.cell) : NaN;
    if (!Number.isInteger(id) || drag.current.seen.has(id) || kidSet.has(id) || !boardRef.current?.contains(cell)) return;
    drag.current.seen.add(id);
    // A mark drag leaves cones alone.
    if (drag.current.action === 'mark' && cones.includes(id)) return;
    apply(id, drag.current.action, false);
  }

  useEffect(() => {
    const stop = () => { drag.current = null; };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => { window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); };
  }, []);

  function travel(direction) {
    setGame(current => {
      const from = direction === 'undo' ? 'past' : 'future';
      const to = direction === 'undo' ? 'future' : 'past';
      if (!current[from].length) return current;
      return { ...current, ...current[from].at(-1), [from]: current[from].slice(0, -1),
        [to]: [...current[to], { cones: current.cones, marks: current.marks }] };
    });
  }

  useUndoShortcut(() => travel('undo'), () => travel('redo'));

  function handleKey(event, id) {
    const key = event.key.toLowerCase();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (['c', 'x', 'backspace', 'delete', 'enter', ' '].includes(key)) {
      event.preventDefault();
      if (won) return;
      const selectedTool = key === 'c' ? 'cone' : key === 'x' ? 'mark' : key === 'enter' || key === ' ' ? tool : 'erase';
      apply(id, actionFor(id, selectedTool));
      return;
    }
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size }[event.key];
    if (!delta) return;
    event.preventDefault();
    let next = id + delta;
    while (next >= 0 && next < size * size) {
      if (Math.abs(delta) === 1 && Math.floor(next / size) !== Math.floor(id / size)) break;
      if (!kidSet.has(next)) { boardRef.current?.querySelector(`[data-cell="${next}"]`)?.focus(); break; }
      next += delta;
    }
  }

  const message = won ? 'Yum! Every kid has a cone.'
    : touching.size ? 'Cones can’t touch, not even corner to corner. Move one of the red cones.'
    : lonely.size ? 'Every cone needs a kid right beside it (up, down, left or right).'
    : [...rowState, ...colState].includes('over') ? 'A row or column has more cones than its number.'
    : cones.length === kids.length ? 'Each kid needs a cone of their own. Two kids can’t share one.'
    : 'Give every kid a cone right beside them. Cones never touch, and the numbers count the cones in each row and column.';

  return <main className="se-page">
    <Navbar />
    <header className="se-heading"><p className="se-eyebrow">TENTS</p><h1>{SKEETER_FEEDER_TITLE}</h1><p>Every kid gets a cone. Nobody shares.</p></header>
    <DailyResults gameId="skeeter-feeder" title={SKEETER_FEEDER_TITLE} daily={game.mode === 'daily'} date={date} finished={won} seconds={game.seconds} started={game.started} onLearn={() => setLearning(true)} />
    <div className="se-controls">
      <button aria-pressed={!learning && game.mode === 'daily'} onClick={() => changeMode('daily')}>{archive ? 'Archive puzzle' : 'Daily'}</button>
      <button aria-pressed={!learning && game.mode === 'practice'} onClick={() => changeMode('practice')}>Practice</button>
      <button aria-pressed={learning} onClick={() => setLearning(!learning)}>Learn to play</button>
      {!learning && game.mode === 'practice' && <>
        <select aria-label="Practice board size" value={practiceSize} onChange={event => { const next = Number(event.target.value); setPracticeSize(next); changeMode('practice', next); }}>
          {PRACTICE_SIZES.map(option => <option key={option} value={option}>{option} × {option}</option>)}
        </select>
        <button onClick={() => changeMode('practice')}>New puzzle</button>
      </>}
    </div>
    {!learning && !seenTutorial && !inGauntlet && !won && <WalkthroughPrompt game={SKEETER_FEEDER_TITLE} seenKey={SKEETER_FEEDER_TUTORIAL_KEY} onStart={() => setLearning(true)} onDismiss={() => setSeenTutorial(true)} />}
    {learning ? <SkeeterFeederTutorial onDone={action => {
      setLearning(false); setSeenTutorial(true);
      if (action === 'practice') { setPracticeSize(6); changeMode('practice', 6); }
      if (action === 'daily') changeMode('daily');
    }} /> : <>
    <p className="se-date">{game.mode === 'daily' ? `${date} · ${archive ? 'Archive' : 'Daily'}` : 'Practice'} · {size} × {size}</p>
    <section className="se-panel" aria-label={`${SKEETER_FEEDER_TITLE} puzzle`}>
      <div className="se-progress"><span><strong>{cones.length}</strong> / {kids.length} cones</span><span>{Math.floor(game.seconds / 60)}:{String(game.seconds % 60).padStart(2, '0')}</span></div>
      <div className="se-board" ref={boardRef} style={{ '--size': size }} aria-label="Skeeter Feeder board"
        onPointerMove={pointerMove} onContextMenu={event => event.preventDefault()}>
        <div className="se-corner" aria-hidden="true" />
        {cols.map((clue, c) => <div key={`c${c}`} className={`se-clue ${colState[c]}`} aria-label={`Column ${c + 1} needs ${clue} cones, ${colState[c]}`}>{clue}</div>)}
        {rows.map((clue, r) => [
          <div key={`r${r}`} className={`se-clue ${rowState[r]}`} aria-label={`Row ${r + 1} needs ${clue} cones, ${rowState[r]}`}>{clue}</div>,
          ...Array.from({ length: size }, (_, c) => {
            const id = r * size + c, position = `Row ${r + 1}, column ${c + 1}`;
            if (kidSet.has(id)) return <div key={id} className="se-cell se-kid-cell" aria-label={`${position}, kid`}><Kid /></div>;
            const cone = cones.includes(id), mark = marks.includes(id), bad = touching.has(id) || lonely.has(id);
            return <button key={id} type="button" data-cell={id} className={`se-cell${bad ? ' conflict' : ''}${mark ? ' marked' : ''}`}
              aria-label={`${position}, ${cone ? 'cone' : mark ? 'marked empty' : 'empty'}${bad ? ', breaks a rule' : ''}`}
              aria-pressed={cone} onPointerDown={event => pointerDown(event, id)} onKeyDown={event => handleKey(event, id)}>
              {cone ? <Cone /> : mark ? <span aria-hidden="true">×</span> : null}
            </button>;
          }),
        ])}
      </div>
      <div className="se-controls se-tools" aria-label="Board tools">
        <button aria-pressed={tool === 'cone'} onClick={() => setTool('cone')}>Cone</button>
        <button aria-pressed={tool === 'mark'} onClick={() => setTool('mark')}>Mark ×</button>
        <button aria-pressed={tool === 'erase'} onClick={() => setTool('erase')}>Erase</button>
        <button disabled={!game.past.length} onClick={() => travel('undo')}>Undo</button>
        <button disabled={!game.future.length} onClick={() => travel('redo')}>Redo</button>
        <button disabled={!cones.length && !marks.length} onClick={() => commit([], [])}>Reset</button>
      </div>
      <p className={`se-message${won ? ' won' : ''}`} role="status">{message}</p>
    </section>
    <p className="se-help">Tap a square to place a cone. Use Mark × (or right-click) for squares that stay empty, and drag to mark several.<br />Arrow keys move between squares · C cone · X mark · Delete erase</p>
    </>}
  </main>;
}
