import { scheduledDifficulty } from '../../utils/dailySchedule.js';

// Skeeter Feeder: the Tents puzzle with hungry kids for trees and ice cream
// cones for tents. A puzzle is { size, kids, rows, cols }: kids are cell ids
// (row * size + column) and rows / cols count the cones in each line.
//
// Rules: every kid gets exactly one cone beside it (up, down, left or right),
// paired one to one; cones never touch each other, not even diagonally; and
// every row and column holds the number of cones shown.

// Daily board side by spice level: Mild 6, Medium 8, Picante 10.
export const DAILY_SIZES = [6, 8, 10];
export const dailyLevel = date => scheduledDifficulty('skeeter-feeder', date);
export const dailySize = date => DAILY_SIZES[dailyLevel(date) - 1];
// Board sides offered in practice.
export const PRACTICE_SIZES = [6, 8, 10, 12];

export function seededRandom(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Up, down, left and right.
export function neighbors(size, id) {
  const r = Math.floor(id / size), c = id % size;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([rr, cc]) => rr >= 0 && cc >= 0 && rr < size && cc < size)
    .map(([rr, cc]) => rr * size + cc);
}

// All eight surrounding squares.
export function around(size, id) {
  const r = Math.floor(id / size), c = id % size, result = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const rr = r + dr, cc = c + dc;
    if ((dr || dc) && rr >= 0 && cc >= 0 && rr < size && cc < size) result.push(rr * size + cc);
  }
  return result;
}

// Pairs kids with neighboring cones, one to one, as many as possible.
// Returns a Map kid -> cone.
export function pairUp(size, kids, cones) {
  const coneSet = new Set(cones), coneOwner = new Map(), kidCone = new Map();
  const tryKid = (kid, seen) => {
    for (const cone of neighbors(size, kid)) {
      if (!coneSet.has(cone) || seen.has(cone)) continue;
      seen.add(cone);
      if (!coneOwner.has(cone) || tryKid(coneOwner.get(cone), seen)) {
        coneOwner.set(cone, kid); kidCone.set(kid, cone);
        return true;
      }
    }
    return false;
  };
  for (const kid of kids) tryKid(kid, new Set());
  return kidCone;
}

export function evaluateBoard(puzzle, cones) {
  const { size, kids, rows, cols } = puzzle;
  const kidSet = new Set(kids), coneSet = new Set(cones);
  const valid = cones.length === coneSet.size && cones.every(id => Number.isInteger(id) && id >= 0 && id < size * size && !kidSet.has(id));
  const rowCounts = Array(size).fill(0), colCounts = Array(size).fill(0);
  for (const id of coneSet) { rowCounts[Math.floor(id / size)]++; colCounts[id % size]++; }
  const line = (count, clue) => count === clue ? 'met' : count > clue ? 'over' : 'incomplete';
  const rowState = rowCounts.map((count, i) => line(count, rows[i]));
  const colState = colCounts.map((count, i) => line(count, cols[i]));
  // Cones touching another cone, and cones with no kid beside them.
  const touching = new Set(), lonely = new Set();
  for (const id of coneSet) {
    if (around(size, id).some(next => coneSet.has(next))) touching.add(id);
    if (!neighbors(size, id).some(next => kidSet.has(next))) lonely.add(id);
  }
  // Kids are fed by pairing them with cones beside them, one cone each.
  const paired = pairUp(size, kids, [...coneSet]);
  const fed = new Set(paired.keys());
  const won = valid && coneSet.size === kids.length && paired.size === kids.length && !touching.size
    && rowState.every(state => state === 'met') && colState.every(state => state === 'met');
  return { won, rowState, colState, rowCounts, colCounts, touching, lonely, fed, paired };
}

// Search for cone layouts that follow every rule. Each square that could hold
// a cone (beside a kid) is decided in turn, with simple propagation: a line
// that has its cones rules out the rest; a line that needs every open square
// fills them; a cone rules out its eight neighbors; a kid with one possible
// square left gets a cone there. `branches` counts the guesses needed.
export function solvePuzzle(puzzle, { limit = 2, maxNodes = 50000 } = {}) {
  const { size, kids, rows, cols } = puzzle;
  const kidSet = new Set(kids);
  const candidate = Array.from({ length: size * size }, (_, id) => !kidSet.has(id) && neighbors(size, id).some(next => kidSet.has(next)));
  const constraints = [];
  const add = (ids, min, max) => constraints.push({ ids: ids.filter(id => candidate[id]), min, max });
  for (let i = 0; i < size; i++) {
    add(Array.from({ length: size }, (_, c) => i * size + c), rows[i], rows[i]);
    add(Array.from({ length: size }, (_, r) => r * size + i), cols[i], cols[i]);
  }
  for (let r = 0; r + 1 < size; r++) for (let c = 0; c + 1 < size; c++) {
    const id = r * size + c;
    add([id, id + 1, id + size, id + size + 1], 0, 1);
  }
  kids.forEach(kid => add(neighbors(size, kid), 1, 4));
  const solutions = [];
  let nodes = 0, branches = 0, complete = true;
  function search(state) {
    if (solutions.length >= limit) return;
    if (++nodes > maxNodes) { complete = false; return; }
    let changed = true;
    while (changed) {
      changed = false;
      for (const { ids, min, max } of constraints) {
        let chosen = 0; const unknown = [];
        for (const id of ids) { if (state[id] === 1) chosen++; else if (state[id] === -1) unknown.push(id); }
        if (chosen > max || chosen + unknown.length < min) return;
        if (unknown.length && (chosen === max || chosen + unknown.length === min)) {
          const value = chosen === max ? 0 : 1;
          unknown.forEach(id => { state[id] = value; });
          changed = true;
        }
      }
    }
    const unresolved = [];
    for (let id = 0; id < state.length; id++) if (state[id] === -1) unresolved.push(id);
    if (!unresolved.length) {
      const cones = [];
      state.forEach((value, id) => { if (value === 1) cones.push(id); });
      if (cones.length === kids.length && pairUp(size, kids, cones).size === kids.length) solutions.push(cones);
      return;
    }
    // Guess in the tightest constraint that still needs a cone.
    let candidates = unresolved;
    for (const { ids, min } of constraints) {
      let chosen = 0; const unknown = [];
      for (const id of ids) { if (state[id] === 1) chosen++; else if (state[id] === -1) unknown.push(id); }
      if (chosen >= min || !unknown.length) continue;
      if (unknown.length < candidates.length) candidates = unknown;
    }
    branches++;
    const id = candidates[0];
    for (const value of [1, 0]) {
      const next = state.slice(); next[id] = value; search(next);
      if (!complete || solutions.length >= limit) break;
    }
  }
  search(candidate.map(can => can ? -1 : 0));
  return { solutions, complete, nodes, branches };
}

function shuffled(items, rng) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// One kid per five squares or so, like most Tents puzzles.
const DENSITY = 0.2;

// Random cones that don't touch, a kid beside each one, then the line counts.
function layout(size, rng) {
  const cones = new Set(), kids = new Set();
  const target = Math.round(size * size * DENSITY);
  for (const id of shuffled(Array.from({ length: size * size }, (_, i) => i), rng)) {
    if (cones.size >= target) break;
    if (kids.has(id) || around(size, id).some(next => cones.has(next))) continue;
    const spots = neighbors(size, id).filter(next => !kids.has(next) && !cones.has(next));
    if (!spots.length) continue;
    cones.add(id);
    kids.add(spots[Math.floor(rng() * spots.length)]);
  }
  const rows = Array(size).fill(0), cols = Array(size).fill(0);
  for (const id of cones) { rows[Math.floor(id / size)]++; cols[id % size]++; }
  return { puzzle: { size, kids: [...kids].sort((a, b) => a - b), rows, cols }, cones: [...cones].sort((a, b) => a - b) };
}

// Every board has exactly one answer. The level limits how many guesses the
// simple steps above need (people also use pairing logic, so real boards feel
// easier than the count suggests): Mild none, Medium a few, Picante more.
const MAX_BRANCHES = [0, 4, 12];
// Practice boards take their level from their size.
export const practiceLevel = size => size <= 6 ? 1 : size <= 8 ? 2 : 3;
export function generatePuzzle(size, seed, level = 2) {
  if (!PRACTICE_SIZES.includes(size)) throw new RangeError(`Skeeter Feeder supports ${PRACTICE_SIZES.join(', ')} cell sides.`);
  const rng = seededRandom(seed);
  let fallback = null;
  for (let attempt = 0; attempt < 400; attempt++) {
    const { puzzle, cones } = layout(size, rng);
    if (puzzle.kids.length < Math.round(size * size * DENSITY) - 1) continue;
    const result = solvePuzzle(puzzle);
    if (!result.complete || result.solutions.length !== 1 || result.solutions[0].join() !== cones.join()) continue;
    if (result.branches > MAX_BRANCHES[level - 1]) { fallback ??= puzzle; continue; }
    return puzzle;
  }
  if (fallback) return fallback;
  throw new Error('Could not build a Skeeter Feeder puzzle');
}

// The seed keeps the game's first name so its daily boards stay the same.
export const dailyPuzzle = date => generatePuzzle(dailySize(date), `skeeter-eater-v1:${date}`, dailyLevel(date));
