import { signInAnonymously } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { collection, doc, getDoc, getDocFromServer, getDocsFromServer, query, where } from 'firebase/firestore';
import { firebaseConfigured, firebaseServices } from './firebase.js';
import { readLocal, writeLocal } from '../utils/dailyStats.js';

// Enable only after deploying the function/rules and enabling anonymous auth.
export const puzzleLoggingEnabled = firebaseConfigured && import.meta.env.VITE_PUZZLE_RESULTS_ENABLED === 'true';
export const puzzleResultId = (game, date, mode) => `v1_${game}_${date}_${mode}`;
let signingIn;
// Kept for a few minutes per page visit, so moving between pages doesn't read
// it again; `fresh` reads it anyway (after your own result is sent).
const rateCache = new Map();
const RATE_CACHE_MS = 3 * 60 * 1000;
export async function readPuzzleRate(game, date, mode, { fresh = false } = {}) {
  if (!puzzleLoggingEnabled) throw new Error('Community results are not enabled');
  const id = puzzleResultId(game, date, mode);
  const cached = rateCache.get(id);
  if (!fresh && cached && Date.now() - cached.at < RATE_CACHE_MS) return cached.value;
  const { db } = firebaseServices();
  const result = await getDocFromServer(doc(db, 'puzzleRates', id));
  const value = result.exists() ? result.data() : null;
  rateCache.set(id, { at: Date.now(), value });
  return value;
}

// Every daily and archive counter document for one game (used by the hidden
// admin archive). puzzleRates is publicly readable, so no special access is needed.
export async function readGameRates(game) {
  if (!puzzleLoggingEnabled) throw new Error('Community results are not enabled');
  const { db } = firebaseServices();
  const result = await getDocsFromServer(query(collection(db, 'puzzleRates'), where('game', '==', game)));
  return result.docs.map(item => item.data());
}

// The daily counter documents for one game on the given dates, read by id (one
// read each; missing days are skipped).
export async function readDailyRates(game, dates) {
  if (!puzzleLoggingEnabled) throw new Error('Community results are not enabled');
  const { db } = firebaseServices();
  const snapshots = await Promise.all(dates.map(date => getDoc(doc(db, 'puzzleRates', puzzleResultId(game, date, 'daily'))).catch(() => null)));
  return snapshots.filter(snapshot => snapshot?.exists()).map(snapshot => snapshot.data());
}

// `extra.assists`: help that counts against the player on the leaderboard
// (chess wrong moves, 2048 undos, Skeedle Beadle hints).
export async function sendPuzzleResult(game, date, mode, status, seconds, extra = {}) {
  const key = `skeeter:pending-result:${puzzleResultId(game, date, mode)}`;
  const previous = readLocal(key, null);
  const payload = previous && previous.status !== 'started' ? previous : {
    version: 'v1', game, date, mode, status,
    seconds: typeof seconds === 'number' && Number.isFinite(seconds) ? Math.min(31536000, Math.max(0, Math.floor(seconds))) : null,
    ...(Number.isInteger(extra.assists) && extra.assists >= 0 ? { assists: Math.min(99999, extra.assists) } : {}),
  };
  writeLocal(key, payload);
  if (!puzzleLoggingEnabled) return false;
  const { auth } = firebaseServices();
  await auth.authStateReady();
  if (!auth.currentUser) {
    if (!signingIn) signingIn = signInAnonymously(auth).finally(() => { signingIn = null; });
    await signingIn;
  }
  // Each result is sent once per player: revisiting a puzzle you've already
  // reported doesn't send it (and make the server read records) again.
  const sentKey = `skeeter:sent-result:${auth.currentUser.uid}:${puzzleResultId(game, date, mode)}`;
  if (readLocal(sentKey, null) === payload.status) return 'unchanged';
  await httpsCallable(getFunctions(undefined, 'us-central1'), 'recordPuzzleAttempt')(payload);
  writeLocal(sentKey, payload.status);
  // Keep the first result as a local deduplication/outbox record. The server
  // also deduplicates transactionally by authenticated player and puzzle.
  return true;
}
