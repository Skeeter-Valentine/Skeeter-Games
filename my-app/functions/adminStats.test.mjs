import assert from 'node:assert/strict';
import test from 'node:test';
import { buildStats, parseAttemptId, weekOf } from './adminStats.js';

test('attempt ids and weeks', () => {
  assert.deepEqual(parseAttemptId('v1_skeedle-beadle_2026-10-14_daily'), { game: 'skeedle-beadle', date: '2026-10-14', mode: 'daily' });
  assert.equal(parseAttemptId('junk'), null);
  assert.equal(weekOf('2026-10-14'), '2026-10-12');
  assert.equal(weekOf('2026-10-12'), '2026-10-12');
  assert.equal(weekOf('2026-10-18'), '2026-10-12');
});

test('players, their favourite games and game trends', () => {
  const stats = buildStats({
    today: '2026-10-14', weeks: 3, days: 3,
    players: [{ uid: 'a', nickname: 'Ann' }, { uid: 'b', nickname: 'Bo' }, { uid: 'c' }],
    attempts: [
      { uid: 'a', game: 'akari', date: '2026-10-14', mode: 'daily', status: 'won' },
      { uid: 'a', game: 'akari', date: '2026-10-13', mode: 'daily', status: 'started' },
      { uid: 'a', game: 'map', date: '2026-10-01', mode: 'archive', status: 'won' },
      { uid: 'z', game: 'map', date: '2026-10-14', mode: 'daily', status: 'won' },
    ],
    runs: [{ uid: 'b', day: '2026-10-13', finished: true }],
    rates: [
      { game: 'akari', date: '2026-10-14', mode: 'daily', starts: 5, wins: 4 },
      { game: 'akari', date: '2026-10-05', mode: 'daily', starts: 2, wins: 1 },
      { game: 'map', date: '2026-10-13', mode: 'daily', starts: 3, wins: 3 },
      { game: 'map', date: '2026-10-01', mode: 'archive', starts: 1, wins: 1 },
    ],
  });
  assert.equal(stats.summary.nicknamed, 2);
  assert.equal(stats.summary.recordedPlayers, 3);
  assert.equal(stats.summary.activeNicknamed7, 2);
  assert.deepEqual(stats.users.map(user => user.nickname ?? user.uid), ['Ann', 'Bo', 'z']);
  const ann = stats.users[0];
  assert.equal(ann.favorite, 'akari');
  assert.deepEqual(ann.games, [{ game: 'akari', plays: 2, wins: 1 }, { game: 'map', plays: 1, wins: 1 }]);
  assert.equal(ann.lastPlayed, '2026-10-14');
  assert.equal(stats.users[1].gauntletsFinished, 1);
  const akari = stats.games.find(game => game.game === 'akari');
  assert.deepEqual(stats.weekStarts, ['2026-09-28', '2026-10-05', '2026-10-12']);
  assert.deepEqual(akari.weekly, [0, 2, 5]);
  assert.equal(akari.last7, 5);
  assert.equal(akari.prev7, 2);
  assert.equal(akari.change, 1.5);
  assert.equal(stats.games[0].game, 'akari', 'sorted by plays this week');
  assert.deepEqual(stats.daily, [{ date: '2026-10-12', plays: 0 }, { date: '2026-10-13', plays: 3 }, { date: '2026-10-14', plays: 5 }]);
  assert.equal(stats.summary.plays, 11);
  const map = stats.games.find(game => game.game === 'map');
  assert.equal(map.players, 2, 'Ann and z have played Map');
  assert.equal(map.players7, 1, 'only z in the last 7 days');
  assert.equal(akari.players, 1, 'Ann twice is still one player');
  assert.equal(akari.players7, 1);
});

test('withLiveDay replaces or appends today and keeps the chart length', async () => {
  const { withLiveDay, fitStats } = await import('./adminStats.js');
  const stats = { daily: [{ date: '2026-12-01', plays: 5 }, { date: '2026-12-02', plays: 3 }] };
  assert.deepEqual(withLiveDay(stats, '2026-12-02', 9).daily, [{ date: '2026-12-01', plays: 5 }, { date: '2026-12-02', plays: 9 }]);
  assert.deepEqual(withLiveDay(stats, '2026-12-03', 1).daily, [{ date: '2026-12-02', plays: 3 }, { date: '2026-12-03', plays: 1 }]);
  const big = { users: [{ nickname: 'a', x: 'y'.repeat(50) }, ...Array.from({ length: 100 }, () => ({ nickname: null, x: 'z'.repeat(50) }))] };
  const json = fitStats(big, 2000);
  assert.ok(json.length <= 2000);
  assert.equal(JSON.parse(json).users[0].nickname, 'a');
});

test('running totals give the same player stats as a full count, a week at a time', async () => {
  const { addAttempts, addRuns, emptyTally, statsFromTally, splitTally, joinTally } = await import('./adminStats.js');
  const players = [{ uid: 'a', nickname: 'Ann' }, { uid: 'b', nickname: 'Bo' }];
  const attempts = [
    { uid: 'a', game: 'akari', date: '2026-10-14', mode: 'daily', status: 'won' },
    { uid: 'a', game: 'akari', date: '2026-10-13', mode: 'daily', status: 'started' },
    { uid: 'a', game: 'map', date: '2026-10-01', mode: 'archive', status: 'won' },
    { uid: 'z', game: 'map', date: '2026-10-14', mode: 'daily', status: 'lost' },
  ];
  const runs = [{ uid: 'b', day: '2026-10-13', finished: true }];
  const full = buildStats({ today: '2026-10-14', players, attempts, runs, rates: [] });
  // Week 1: a's map win and akari start (still unfinished); week 2: the akari
  // win (an old attempt changing), z's loss and a's new akari start.
  let tally = emptyTally();
  addAttempts(tally, [{ ...attempts[2], isNew: true }, { ...attempts[0], status: 'started', isNew: true }]);
  addRuns(tally, runs, '2026-10-12');
  const { meta, shards } = splitTally(JSON.parse(JSON.stringify(tally)));
  tally = joinTally(meta, shards);
  addAttempts(tally, [{ ...attempts[0], isNew: false }, { ...attempts[3], isNew: true }, { ...attempts[1], isNew: true }]);
  addRuns(tally, runs, '2026-10-13');
  addRuns(tally, runs, '2026-10-14'); // already counted: not again
  const weekly = statsFromTally({ tally, players, rates: [], today: '2026-10-14' });
  const pick = stats => stats.users.map(({ uid, nickname, plays, wins, lastPlayed, firstPlayed, gauntlets, gauntletsFinished, favorite, games }) =>
    ({ uid, nickname, plays, wins, lastPlayed, firstPlayed, gauntlets, gauntletsFinished, favorite, games }));
  assert.deepEqual(pick(weekly), pick(full));
  assert.equal(weekly.summary.gauntlets, 1);
  assert.equal(weekly.summary.active7, full.summary.active7);
  const map = weekly.games.find(game => game.game === 'map');
  assert.deepEqual([map.plays, map.wins, map.players, map.players7, map.archive], [2, 1, 2, 1, 1]);
});
