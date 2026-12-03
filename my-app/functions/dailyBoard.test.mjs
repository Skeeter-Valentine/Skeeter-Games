import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyBoardSeconds, recentBoardIds } from './dailyBoard.js';

const now = Date.parse('2026-10-14T02:00:00Z');
const win = { game: 'pipes', date: '2026-10-14', mode: 'daily', status: 'won', seconds: 95 };

test('only a first daily win with a real time goes on the board', () => {
  assert.equal(dailyBoardSeconds(win, true, now), 95);
  assert.equal(dailyBoardSeconds({ ...win, date: '2026-10-13' }, true, now), 95, 'yesterday still counts');
  assert.equal(dailyBoardSeconds({ ...win, date: '2026-10-12' }, true, now), null);
  assert.equal(dailyBoardSeconds(win, false, now), null, 'replays never count');
  assert.equal(dailyBoardSeconds({ ...win, mode: 'archive' }, true, now), null);
  assert.equal(dailyBoardSeconds({ ...win, status: 'lost' }, true, now), null);
  assert.equal(dailyBoardSeconds({ ...win, seconds: null }, true, now), null);
  assert.equal(dailyBoardSeconds({ ...win, seconds: 2 }, true, now), null, 'impossibly fast');
});

test('a nickname change renames today\'s and yesterday\'s boards', () => {
  assert.deepEqual(recentBoardIds(['pipes', 'map'], now), ['pipes_2026-10-14', 'pipes_2026-10-13', 'map_2026-10-14', 'map_2026-10-13']);
});

test('top lists keep the fastest named players, help first for assist games', async () => {
  const { withTopEntry, seedTop, topEntry } = await import('./dailyBoard.js');
  let top = [];
  top = withTopEntry(top, { uid: 'a', nickname: 'A', seconds: 90 }, false, 3);
  top = withTopEntry(top, { uid: 'b', nickname: 'B', seconds: 30 }, false, 3);
  top = withTopEntry(top, { uid: 'c', nickname: null, seconds: 10 }, false, 3);
  top = withTopEntry(top, { uid: 'd', nickname: 'D', seconds: 60 }, false, 3);
  top = withTopEntry(top, { uid: 'e', nickname: 'E', seconds: 120 }, false, 3);
  assert.deepEqual(top.map(e => e.uid), ['b', 'd', 'a']);
  top = withTopEntry(top, { uid: 'a', nickname: 'Renamed', seconds: 90 }, false, 3);
  assert.equal(top.find(e => e.uid === 'a').nickname, 'Renamed');
  const assist = withTopEntry(withTopEntry([], { uid: 'x', nickname: 'X', seconds: 20, assists: 2 }, true), { uid: 'y', nickname: 'Y', seconds: 200, assists: 0 }, true);
  assert.deepEqual(assist.map(e => e.uid), ['y', 'x']);
  assert.deepEqual(topEntry('m', { seconds: 5, nickname: 'M', mistakes: 1, finishedAt: 1 }), { uid: 'm', nickname: 'M', seconds: 5, assists: 1 });
  assert.deepEqual(seedTop([{ uid: 'p', data: { seconds: 50, nickname: 'P' } }, { uid: 'q', data: { seconds: 40, nickname: 'Q' } }], false).map(e => e.uid), ['q', 'p']);
});
