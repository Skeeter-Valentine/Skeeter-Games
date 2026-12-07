// Owner-only player and game statistics (the /admin/stats page). Pure
// functions over the stored records, so they can be tested without Firestore.
//
// players:  [{ uid, nickname }]                 (players/{uid})
// attempts: [{ uid, game, date, mode, status }]  (puzzleAttempts/*/players/{uid})
// runs:     [{ uid, day, finished }]            (gauntletRuns/{day}_{uid})
// rates:    [{ game, date, mode, starts, wins }] (puzzleRates/*, every player)
const DAY = 86400000;
const addDays = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);
// Weeks start on Monday.
export const weekOf = date => {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return addDays(date, -((day + 6) % 7));
};


// Game popularity and trends (every player, from puzzleRates).
function gameTrends(rates, today, weeks, days) {
  const weekStarts = Array.from({ length: weeks }, (_, i) => addDays(weekOf(today), -7 * (weeks - 1 - i)));
  const dayList = Array.from({ length: days }, (_, i) => addDays(today, i - days + 1));
  const games = new Map();
  const perDay = new Map(dayList.map(date => [date, 0]));
  for (const rate of rates) {
    const starts = rate.starts || 0;
    const game = games.get(rate.game) ?? { game: rate.game, plays: 0, wins: 0, weekly: new Array(weeks).fill(0), last7: 0, prev7: 0, daily: 0, archive: 0 };
    games.set(rate.game, game);
    game.plays += starts;
    game.wins += rate.wins || 0;
    game[rate.mode === 'archive' ? 'archive' : 'daily'] += starts;
    const index = weekStarts.indexOf(weekOf(rate.date));
    if (index >= 0) game.weekly[index] += starts;
    if (rate.date > addDays(today, -7) && rate.date <= today) game.last7 += starts;
    else if (rate.date > addDays(today, -14) && rate.date <= addDays(today, -7)) game.prev7 += starts;
    if (perDay.has(rate.date)) perDay.set(rate.date, perDay.get(rate.date) + starts);
  }
  return { games, weekStarts, dayList, perDay };
}

export function buildStats({ players = [], attempts = [], runs = [], rates = [], today, weeks = 8, days = 30 }) {
  const nicknames = new Map(players.filter(player => player.nickname).map(player => [player.uid, player.nickname]));

  // ----- Each player's games -----
  const people = new Map();
  const person = uid => {
    if (!people.has(uid)) people.set(uid, { uid, nickname: nicknames.get(uid) ?? null, plays: 0, wins: 0, games: {}, lastPlayed: null, firstPlayed: null, gauntlets: 0, gauntletsFinished: 0 });
    return people.get(uid);
  };
  for (const attempt of attempts) {
    const entry = person(attempt.uid);
    entry.plays++;
    if (attempt.status === 'won') entry.wins++;
    const game = entry.games[attempt.game] ??= { plays: 0, wins: 0 };
    game.plays++;
    if (attempt.status === 'won') game.wins++;
    if (!entry.lastPlayed || attempt.date > entry.lastPlayed) entry.lastPlayed = attempt.date;
    if (!entry.firstPlayed || attempt.date < entry.firstPlayed) entry.firstPlayed = attempt.date;
  }
  for (const run of runs) {
    const entry = person(run.uid);
    entry.gauntlets++;
    if (run.finished) entry.gauntletsFinished++;
    if (!entry.lastPlayed || run.day > entry.lastPlayed) entry.lastPlayed = run.day;
  }
  for (const uid of nicknames.keys()) person(uid);
  const users = [...people.values()].map(entry => {
    const ranked = Object.entries(entry.games).sort((a, b) => b[1].plays - a[1].plays || b[1].wins - a[1].wins);
    return { ...entry, favorite: ranked[0]?.[0] ?? null, games: ranked.map(([game, counts]) => ({ game, ...counts })) };
  }).sort((a, b) => (!!b.nickname - !!a.nickname) || b.plays - a.plays || (b.lastPlayed ?? '').localeCompare(a.lastPlayed ?? ''));

  const { games, weekStarts, dayList, perDay } = gameTrends(rates, today, weeks, days);
  // Unique players per game (everyone with a recorded attempt, signed in or
  // not), all time and in the last 7 days.
  const playerSets = new Map();
  const weekAgo = addDays(today, -7);
  for (const attempt of attempts) {
    const sets = playerSets.get(attempt.game) ?? { all: new Set(), last7: new Set() };
    playerSets.set(attempt.game, sets);
    sets.all.add(attempt.uid);
    if (attempt.date > weekAgo && attempt.date <= today) sets.last7.add(attempt.uid);
  }
  const gameList = [...games.values()].map(game => ({
    ...game,
    players: playerSets.get(game.game)?.all.size ?? 0,
    players7: playerSets.get(game.game)?.last7.size ?? 0,
    winRate: game.plays ? game.wins / game.plays : null,
    change: game.prev7 ? (game.last7 - game.prev7) / game.prev7 : game.last7 ? null : 0,
  })).sort((a, b) => b.last7 - a.last7 || b.plays - a.plays);

  const active = (since) => users.filter(user => user.lastPlayed && user.lastPlayed > addDays(today, -since)).length;
  return {
    today,
    summary: {
      nicknamed: nicknames.size,
      recordedPlayers: users.filter(user => user.plays || user.gauntlets).length,
      activeNicknamed7: users.filter(user => user.nickname && user.lastPlayed && user.lastPlayed > addDays(today, -7)).length,
      active7: active(7),
      active30: active(30),
      plays: gameList.reduce((sum, game) => sum + game.plays, 0),
      plays7: gameList.reduce((sum, game) => sum + game.last7, 0),
      gauntlets: runs.length,
    },
    users,
    games: gameList,
    weekStarts,
    daily: dayList.map(date => ({ date, plays: perDay.get(date) })),
  };
}

// The saved (nightly) stats with today's point on the puzzles-per-day chart
// replaced by a live count. Older days slide off so the chart keeps its length.
export function withLiveDay(stats, today, plays) {
  const daily = stats.daily.filter(day => day.date < today);
  daily.push({ date: today, plays });
  return { ...stats, daily: daily.slice(-stats.daily.length) };
}

// Saved stats must fit in one Firestore document (1 MB): drop the least
// active players without a nickname until the JSON is small enough.
export function fitStats(stats, maxLength = 900000) {
  let json = JSON.stringify(stats);
  while (json.length > maxLength && stats.users.length && !stats.users.at(-1).nickname) {
    stats = { ...stats, users: stats.users.slice(0, -20) };
    json = JSON.stringify(stats);
  }
  return json;
}

// puzzleAttempts/{version}_{game}_{date}_{mode}: game ids may contain "_"? No
// (they use letters, digits and "-"), so the id splits cleanly.
export function parseAttemptId(id) {
  const match = /^(v\d+)_(.+)_(\d{4}-\d{2}-\d{2})_(daily|archive)$/.exec(id);
  return match ? { game: match[2], date: match[3], mode: match[4] } : null;
}

// ----- Running totals ("tally"), topped up weekly -----
// Instead of reading every puzzle attempt ever recorded, the server keeps
// running totals and once a week reads only the attempts changed since the
// last top-up. An attempt counts as a play when it's first recorded, and as a
// win when it's won: a win (or loss) is final, so each is counted once.
//
// tally: {
//   through: ms timestamp attempts are counted up to,
//   runsThrough: last gauntlet day counted,
//   runs: gauntlet runs counted,
//   games: { game: { plays, wins, daily, archive } },
//   players: { uid: { p: plays, w: wins, f: first played, l: last played,
//                     g: { game: [plays, wins, last date] }, r: gauntlets, rf: finished } },
// }
export const emptyTally = () => ({ through: 0, runsThrough: '', runs: 0, games: {}, players: {} });

const playerOf = (tally, uid) => (tally.players[uid] ??= { p: 0, w: 0, f: null, l: null, g: {}, r: 0, rf: 0 });

// changes: [{ uid, game, date, mode, status, isNew }] (isNew: first recorded
// since the last top-up).
export function addAttempts(tally, changes) {
  for (const change of changes) {
    const player = playerOf(tally, change.uid);
    const game = (player.g[change.game] ??= [0, 0, null]);
    const total = (tally.games[change.game] ??= { plays: 0, wins: 0, daily: 0, archive: 0 });
    if (change.isNew) {
      player.p++; game[0]++; total.plays++;
      total[change.mode === 'archive' ? 'archive' : 'daily']++;
      if (!player.f || change.date < player.f) player.f = change.date;
      if (!player.l || change.date > player.l) player.l = change.date;
      if (!game[2] || change.date > game[2]) game[2] = change.date;
    }
    if (change.status === 'won') { player.w++; game[1]++; total.wins++; }
  }
  return tally;
}

// runs: [{ uid, day, finished }] for gauntlet days after tally.runsThrough.
export function addRuns(tally, runs, through) {
  for (const run of runs) {
    if (run.day <= tally.runsThrough || run.day > through) continue;
    const player = playerOf(tally, run.uid);
    player.r++; tally.runs++;
    if (run.finished) player.rf++;
    if (!player.l || run.day > player.l) player.l = run.day;
  }
  tally.runsThrough = through;
  return tally;
}

// The stats page's data from the tally, player nicknames and recent puzzle
// totals (rates only need the last few weeks, for trends and the chart).
export function statsFromTally({ tally, players = [], rates = [], today, weeks = 8, days = 30 }) {
  const nicknames = new Map(players.filter(player => player.nickname).map(player => [player.uid, player.nickname]));
  const uids = new Set([...Object.keys(tally.players), ...nicknames.keys()]);
  const users = [...uids].map(uid => {
    const entry = tally.players[uid] ?? { p: 0, w: 0, f: null, l: null, g: {}, r: 0, rf: 0 };
    const ranked = Object.entries(entry.g).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]);
    return { uid, nickname: nicknames.get(uid) ?? null, plays: entry.p, wins: entry.w, lastPlayed: entry.l, firstPlayed: entry.f,
      gauntlets: entry.r, gauntletsFinished: entry.rf, favorite: ranked[0]?.[0] ?? null,
      games: ranked.map(([game, [plays, wins]]) => ({ game, plays, wins })) };
  }).sort((a, b) => (!!b.nickname - !!a.nickname) || b.plays - a.plays || (b.lastPlayed ?? '').localeCompare(a.lastPlayed ?? ''));

  const { games, weekStarts, dayList, perDay } = gameTrends(rates, today, weeks, days);
  const weekAgo = addDays(today, -7);
  const counts = new Map();
  for (const entry of Object.values(tally.players)) for (const [game, [, , last]] of Object.entries(entry.g)) {
    const count = counts.get(game) ?? { all: 0, last7: 0 };
    count.all++;
    if (last && last > weekAgo && last <= today) count.last7++;
    counts.set(game, count);
  }
  for (const game of Object.keys(tally.games)) if (!games.has(game)) games.set(game, { game, plays: 0, wins: 0, weekly: new Array(weeks).fill(0), last7: 0, prev7: 0, daily: 0, archive: 0 });
  const gameList = [...games.values()].map(game => {
    const total = tally.games[game.game] ?? { plays: game.plays, wins: game.wins, daily: game.daily, archive: game.archive };
    return { ...game, plays: total.plays, wins: total.wins, daily: total.daily, archive: total.archive,
      players: counts.get(game.game)?.all ?? 0, players7: counts.get(game.game)?.last7 ?? 0,
      winRate: total.plays ? total.wins / total.plays : null,
      change: game.prev7 ? (game.last7 - game.prev7) / game.prev7 : game.last7 ? null : 0 };
  }).sort((a, b) => b.last7 - a.last7 || b.plays - a.plays);

  const active = since => users.filter(user => user.lastPlayed && user.lastPlayed > addDays(today, -since)).length;
  const named = users.filter(user => user.nickname), unnamed = users.filter(user => !user.nickname);
  return {
    today,
    summary: {
      nicknamed: nicknames.size,
      recordedPlayers: users.filter(user => user.plays || user.gauntlets).length,
      activeNicknamed7: named.filter(user => user.lastPlayed && user.lastPlayed > weekAgo).length,
      active7: active(7),
      active30: active(30),
      plays: gameList.reduce((sum, game) => sum + game.plays, 0),
      plays7: gameList.reduce((sum, game) => sum + game.last7, 0),
      gauntlets: tally.runs,
    },
    // Everyone with a nickname, plus the 200 most active players without one.
    users: [...named, ...unnamed.slice(0, 200)],
    unnamedTotal: unnamed.length,
    games: gameList,
    weekStarts,
    daily: dayList.map(date => ({ date, plays: perDay.get(date) })),
  };
}

// The tally is stored as JSON split over several documents (each Firestore
// document holds at most 1 MB): players are spread by uid.
export const TALLY_SHARDS = 16;
export const tallyShard = uid => [...uid].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 1000003, 7) % TALLY_SHARDS;
export function splitTally(tally) {
  const shards = Array.from({ length: TALLY_SHARDS }, () => ({}));
  for (const [uid, entry] of Object.entries(tally.players)) shards[tallyShard(uid)][uid] = entry;
  const { players, ...meta } = tally;
  return { meta, shards };
}
export const joinTally = (meta, shards) => ({ ...emptyTally(), ...meta, players: Object.assign({}, ...shards) });
