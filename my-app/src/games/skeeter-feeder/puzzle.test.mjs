import test from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_SIZES, PRACTICE_SIZES, around, dailyLevel, dailyPuzzle, dailySize, evaluateBoard, generatePuzzle, neighbors, pairUp, practiceLevel, solvePuzzle } from './puzzle.js';

const solve = puzzle => solvePuzzle(puzzle).solutions;

test('generated boards have exactly one answer, and it follows every rule', () => {
  for (const size of PRACTICE_SIZES) for (let i = 0; i < 8; i++) {
    const puzzle = generatePuzzle(size, `test:${size}:${i}`, practiceLevel(size));
    const { solutions, complete } = solvePuzzle(puzzle);
    assert.ok(complete, `${size}:${i}`);
    assert.equal(solutions.length, 1, `${size}:${i}`);
    const cones = solutions[0];
    assert.equal(cones.length, puzzle.kids.length);
    assert.ok(evaluateBoard(puzzle, cones).won);
    for (const cone of cones) assert.ok(!around(size, cone).some(id => cones.includes(id)), 'cones touch');
    assert.equal(puzzle.rows.reduce((a, b) => a + b, 0), puzzle.kids.length);
    assert.equal(puzzle.cols.reduce((a, b) => a + b, 0), puzzle.kids.length);
  }
});

test('the same seed gives the same board', () => {
  assert.deepEqual(generatePuzzle(8, 'same', 2), generatePuzzle(8, 'same', 2));
});

test('Mild boards solve without guessing', () => {
  for (let i = 0; i < 20; i++) assert.equal(solvePuzzle(generatePuzzle(6, `mild:${i}`, 1)).branches, 0);
});

test('daily boards follow the spice schedule', () => {
  const levels = new Set();
  for (let day = 0; day < 21; day++) {
    const date = new Date(Date.UTC(2026, 11, 1 + day)).toISOString().slice(0, 10);
    const puzzle = dailyPuzzle(date);
    levels.add(dailyLevel(date));
    assert.equal(puzzle.size, DAILY_SIZES[dailyLevel(date) - 1]);
    assert.equal(puzzle.size, dailySize(date));
    assert.equal(solve(puzzle).length, 1, date);
  }
  assert.deepEqual([...levels].sort(), [1, 2, 3]);
});

test('evaluateBoard flags touching cones, cones with no kid, and line counts', () => {
  // C K . .
  // . . . .
  // K . . C
  // C . . K
  const puzzle = { size: 4, kids: [1, 8, 15], rows: [1, 0, 1, 1], cols: [2, 0, 0, 1] };
  assert.ok(evaluateBoard(puzzle, [0, 12, 11]).won);
  assert.ok(solve(puzzle).some(cones => cones.join() === '0,11,12'));
  const touching = evaluateBoard(puzzle, [0, 5]);
  assert.deepEqual([...touching.touching].sort(), [0, 5]);
  assert.equal(touching.won, false);
  const lonely = evaluateBoard(puzzle, [10, 11]);
  assert.deepEqual([...lonely.lonely], [10]);
  assert.equal(lonely.rowState[2], 'over');
  assert.deepEqual([...lonely.fed], [15]);
  assert.equal(evaluateBoard(puzzle, []).fed.size, 0);
});

test('one cone cannot feed two kids', () => {
  // Two kids share a single neighboring cone: counts match but pairing fails.
  const size = 3;
  assert.equal(pairUp(size, [0, 2], [1]).size, 1);
  assert.equal(evaluateBoard({ size, kids: [0, 2], rows: [1, 0, 0], cols: [0, 1, 0] }, [1]).fed.size, 1);
  assert.deepEqual(neighbors(3, 4).sort(), [1, 3, 5, 7]);
});
