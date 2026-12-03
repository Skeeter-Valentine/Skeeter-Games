// Daily fastest-times leaderboards: one per game per daily puzzle, at
// dailyBoard/{game}_{date}/entries/{uid}. Only a player's first win on today's
// puzzle (or yesterday's, for a game that crossed midnight UTC) is listed.
// Solve times come from the player's browser, so obviously impossible times
// are refused.
export const MIN_DAILY_SECONDS = 3;
const DAY = 86400000;

export function isCurrentDaily(date, now) {
  const today = new Date(now).toISOString().slice(0, 10);
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - DAY).toISOString().slice(0, 10);
  return date === today || date === yesterday;
}

// The time to list for this report, or null when it doesn't belong on a board.
export function dailyBoardSeconds({ date, mode, status, seconds }, firstWin, now) {
  if (!firstWin || mode !== 'daily' || status !== 'won' || !Number.isInteger(seconds) || seconds < MIN_DAILY_SECONDS) return null;
  return isCurrentDaily(date, now) ? seconds : null;
}

export const dailyBoardId = (game, date) => `${game}_${date}`;

// One sortable number per entry: help used first (hints, undos, wrong moves),
// then time, so a board can be read in order a page at a time.
export const RANK_SCALE = 100000;
export const boardRank = (assists, seconds) => (Number.isInteger(assists) && assists > 0 ? assists : 0) * RANK_SCALE + seconds;

// Board documents a nickname change should rename: today's and yesterday's
// boards for every game.
export function recentBoardIds(games, now) {
  const today = new Date(now).toISOString().slice(0, 10);
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - DAY).toISOString().slice(0, 10);
  return games.flatMap(game => [dailyBoardId(game, today), dailyBoardId(game, yesterday)]);
}

// Each board document (dailyBoard/{game}_{date}) keeps its top entries in
// `top`, so showing a leaderboard is one read instead of one per entry. Only
// players with a nickname are listed. Entries: { uid, nickname, seconds,
// assists? }.
export const TOP_SIZE = 25;
const topKey = (entry, assist) => assist ? boardRank(entry.assists, entry.seconds) : entry.seconds;
export function withTopEntry(top, entry, assist, size = TOP_SIZE) {
  const list = (top || []).filter(item => item.uid !== entry.uid);
  if (entry.nickname) list.push(entry);
  list.sort((a, b) => topKey(a, assist) - topKey(b, assist) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
  return list.slice(0, size);
}

// The `top` entry for a board entry document's data.
export function topEntry(uid, data) {
  const assists = Number.isInteger(data.assists) ? data.assists : Number.isInteger(data.mistakes) ? data.mistakes : undefined;
  return { uid, nickname: data.nickname || null, seconds: data.seconds, ...(assists === undefined ? {} : { assists }) };
}

// A board's first `top`, built from entries saved before boards kept one.
export function seedTop(entries, assist, size = TOP_SIZE) {
  return entries.reduce((top, { uid, data }) => withTopEntry(top, topEntry(uid, data), assist, size), []);
}
