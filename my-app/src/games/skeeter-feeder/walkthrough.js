import { around, neighbors } from './puzzle.js';

// Steps for the Skeeter Feeder "Learn to play" walkthrough: the simplest Tents
// logic, one move at a time. Returns [{ action: 'cone' | 'mark', targets,
// focus, reason, line? }] or null if these moves don't solve the board.
//  noKid     squares with no kid beside them can't hold a cone
//  zero      a row or column marked 0: all of it stays empty
//  onlySpot  a hungry kid with one open square left: the cone goes there
//  aroundCone a cone: the eight squares around it stay empty
//  lineDone  a row or column with all its cones: the rest stays empty
//  lineFull  a row or column with exactly as many open squares as cones needed
export function skeeterFeederWalkthrough(puzzle) {
  const { size, kids, rows, cols } = puzzle;
  const kidSet = new Set(kids), cones = new Set(), marks = new Set();
  const open = id => !kidSet.has(id) && !cones.has(id) && !marks.has(id);
  const all = Array.from({ length: size * size }, (_, id) => id);
  const lines = [
    ...rows.map((clue, i) => ({ clue, ids: all.filter(id => Math.floor(id / size) === i), name: `row ${i + 1}`, kind: 'row' })),
    ...cols.map((clue, i) => ({ clue, ids: all.filter(id => id % size === i), name: `column ${i + 1}`, kind: 'column' })),
  ];
  const steps = [];
  const mark = (targets, step) => { targets.forEach(id => marks.add(id)); steps.push({ action: 'mark', targets, ...step }); };
  const cone = (targets, step) => { targets.forEach(id => cones.add(id)); steps.push({ action: 'cone', targets, ...step }); };
  for (let guard = 0; guard < size * size * 2 && cones.size < kids.length; guard++) {
    const lonely = all.filter(id => open(id) && !neighbors(size, id).some(next => kidSet.has(next)));
    if (lonely.length) { mark(lonely, { focus: [], reason: 'noKid' }); continue; }
    const zero = lines.find(line => line.clue === 0 && line.ids.some(open));
    if (zero) { mark(zero.ids.filter(open), { focus: zero.ids, reason: 'zero', line: zero.name, kind: zero.kind }); continue; }
    const placedCone = [...cones].find(id => around(size, id).some(open));
    if (placedCone !== undefined) { mark(around(size, placedCone).filter(open), { focus: [placedCone], reason: 'aroundCone' }); continue; }
    const done = lines.find(line => line.ids.filter(id => cones.has(id)).length === line.clue && line.ids.some(open));
    if (done) { mark(done.ids.filter(open), { focus: done.ids, reason: 'lineDone', line: done.name, kind: done.kind, clue: done.clue }); continue; }
    const hungry = kids.find(kid => !neighbors(size, kid).some(next => cones.has(next)) && neighbors(size, kid).filter(open).length === 1);
    if (hungry !== undefined) { cone(neighbors(size, hungry).filter(open), { focus: [hungry], reason: 'onlySpot' }); continue; }
    const full = lines.find(line => {
      const need = line.clue - line.ids.filter(id => cones.has(id)).length, spots = line.ids.filter(open);
      return need > 0 && spots.length === need;
    });
    if (full) { cone(full.ids.filter(open), { focus: full.ids, reason: 'lineFull', line: full.name, kind: full.kind, clue: full.clue }); continue; }
    return null;
  }
  return cones.size === kids.length ? steps : null;
}
