import { collection, doc, getCountFromServer, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { firebaseServices } from './firebase.js';
import { boardEnabled } from './gauntletBoard.js';
import { puzzleLoggingEnabled } from './puzzleResults.js';

// Fastest solve times for one game's daily puzzle. The server writes them when
// a player first solves today's puzzle (functions/dailyBoard.js).
export const dailyBoardEnabled = boardEnabled && puzzleLoggingEnabled;
export const DAILY_BOARD_SIZE = 20;
const entries = (game, date) => collection(firebaseServices().db, 'dailyBoard', `${game}_${date}`, 'entries');

const MOCK_NAMES = ['PepperQueen', 'Skeetmaster', 'HotHashi', 'NonoNinja', 'GridLocked', 'Chili Dog', 'LogicLlama', 'Sk3dle_Pro', 'BulbBrain', 'MapMaven', 'QuadWordy', 'PipeDream'];
export const mockBoard = () => MOCK_NAMES.map((nickname, index) => ({ uid: `mock-${index}`, nickname, seconds: 48 + index * 17 + (index * index) % 11 }));
export const showMockBoard = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('leaders') === 'mock';

// Games whose board ranks by help used first (fewest first), then time, and
// what that help is called. Entries carry `assists` (missing on entries from
// before it was recorded; early chess entries call it `mistakes`).
export const ASSIST_GAMES = { chess: 'Wrong moves', 2048: 'Undos', 'skeedle-beadle': 'Hints' };
export const entryAssists = entry => entry.assists ?? entry.mistakes;
const byAssists = (a, b) => (entryAssists(a) ?? 0) - (entryAssists(b) ?? 0) || a.seconds - b.seconds;

// Top times (players without a nickname are left out) plus, when you're on
// the board but outside the top, your own entry and place. Reads only about
// `size` entries (each entry read costs money past the free quota): games
// that rank by help used order by the stored `rank` (help, then time).
const RANK_SCALE = 100000;
const rankOf = entry => (entryAssists(entry) ?? 0) * RANK_SCALE + entry.seconds;
export async function readDailyBoard(game, date, uid, size = DAILY_BOARD_SIZE) {
  if (showMockBoard()) return { entries: mockBoard().map((entry, i) => (ASSIST_GAMES[game] ? { ...entry, assists: i % 4 === 3 ? 1 : 0 } : entry)).sort(ASSIST_GAMES[game] ? byAssists : () => 0).slice(0, size), mine: null };
  const assist = !!ASSIST_GAMES[game];
  const key = assist ? 'rank' : 'seconds';
  // Boards keep their top entries on the board document (one read; see
  // functions/dailyBoard.js). Older boards without that list are read below.
  // (If that read fails, e.g. before the database rules allowing it are
  // deployed, the board is read the long way instead.)
  const board = await getDoc(doc(firebaseServices().db, 'dailyBoard', `${game}_${date}`)).catch(() => null);
  const top = board?.exists() ? board.data().top : null;
  if (Array.isArray(top)) {
    let mine = null;
    // A shorter list holds everyone with a nickname, so you're only off it
    // when it's full.
    if (uid && top.length >= TOP_LIST_SIZE && !top.some(entry => entry.uid === uid)) mine = await ownPlace(game, date, uid, key, assist);
    return { entries: top.slice(0, size), mine: top.slice(0, size).some(entry => entry.uid === uid) ? null : mine ?? placeIn(top, uid, size) };
  }
  const page = size + 10; // room for entries without a nickname
  const read = async field => (await getDocs(query(entries(game, date), orderBy(field), limit(page)))).docs.map(item => ({ uid: item.id, ...item.data() }));
  let rows = await read(key);
  // Entries saved before `rank` was stored don't show up when ordering by it.
  if (assist && rows.length < page) {
    const seen = new Set(rows.map(entry => entry.uid));
    rows = [...rows, ...(await read('seconds')).filter(entry => !seen.has(entry.uid))];
  }
  if (assist) rows.sort(byAssists);
  const list = rows.filter(entry => entry.nickname).slice(0, size);
  const mine = uid && !list.some(entry => entry.uid === uid) ? await ownPlace(game, date, uid, key, assist) : null;
  return { entries: list, mine };
}

// The top list's length on board documents (functions/dailyBoard.js TOP_SIZE).
const TOP_LIST_SIZE = 25;

// Your entry and place when you're on the saved top list but past what's shown.
function placeIn(top, uid, size) {
  const index = uid ? top.findIndex(entry => entry.uid === uid) : -1;
  return index >= size ? { ...top[index], rank: index + 1 } : null;
}

// Your own entry and place on the board (two reads).
async function ownPlace(game, date, uid, key, assist) {
  const own = await getDoc(doc(entries(game, date), uid));
  if (!own.exists() || !own.data().nickname) return null;
  const value = assist ? own.data().rank ?? rankOf(own.data()) : own.data().seconds;
  const ahead = await getCountFromServer(query(entries(game, date), where(key, '<', value)));
  return { uid, ...own.data(), rank: ahead.data().count + 1 };
}
