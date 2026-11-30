import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBoard, solvePuzzle } from './puzzle.js';
import { skeeterFeederWalkthrough } from './walkthrough.js';

// Same board as SkeeterFeederTutorial.jsx.
const BOARD = { size: 5, kids: [5, 8, 15, 19, 23], rows: [1, 1, 1, 1, 1], cols: [1, 1, 1, 0, 2] };

test('the walkthrough board has one answer and the steps reach it', () => {
  const { solutions } = solvePuzzle(BOARD);
  assert.equal(solutions.length, 1);
  const steps = skeeterFeederWalkthrough(BOARD);
  assert.ok(steps);
  const cones = steps.filter(step => step.action === 'cone').flatMap(step => step.targets).sort((a, b) => a - b);
  assert.deepEqual(cones, solutions[0]);
  assert.ok(evaluateBoard(BOARD, cones).won);
  const marks = steps.filter(step => step.action === 'mark').flatMap(step => step.targets);
  assert.ok(!marks.some(id => cones.includes(id)), 'a marked square became a cone');
  assert.deepEqual(new Set(steps.map(step => step.reason)), new Set(['noKid', 'zero', 'lineFull', 'aroundCone', 'lineDone', 'onlySpot']));
});
