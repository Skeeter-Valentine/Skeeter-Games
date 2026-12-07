import { useCallback, useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { firebaseConfigured, firebaseServices } from './firebase.js';
import { addDays, gauntletDay, setCustomGauntlets } from '../gauntlet/gauntlet.js';

// Custom gauntlets (customGauntlets/{day}: { day, title, games, creator }),
// made by the owner at /admin/gauntlets. The recent and upcoming ones are
// loaded once per visit and handed to gauntlet.js, which uses them for those
// days' lineups, names and featured creators.
//
// Visitors read one summary document (siteSummary/customGauntlets), which the
// owner's browser rewrites after every save or delete, instead of one read per
// custom gauntlet. Refreshing (the admin page) reads the gauntlets themselves.
let loading = null;
const summaryRef = () => doc(firebaseServices().db, 'siteSummary', 'customGauntlets');
async function readRecent() {
  const recent = query(collection(firebaseServices().db, 'customGauntlets'), where('day', '>=', addDays(gauntletDay(), -7)));
  const snapshot = await getDocs(recent);
  return snapshot.docs.map(entry => ({ ...entry.data(), day: entry.id }));
}
async function readSummary() {
  const snapshot = await getDoc(summaryRef()).catch(() => null);
  if (!snapshot?.exists() || !Array.isArray(snapshot.data().list)) return readRecent();
  const since = addDays(gauntletDay(), -7);
  return snapshot.data().list.filter(entry => entry.day >= since);
}
// Owner only: rewrite the summary from the gauntlets themselves.
export async function publishCustomGauntletSummary() {
  const list = await readRecent();
  await setDoc(summaryRef(), { list, updatedAt: serverTimestamp() });
  return list;
}
export function loadCustomGauntlets({ refresh = false } = {}) {
  if (!firebaseConfigured) return Promise.resolve([]);
  if (!loading || refresh) {
    loading = (refresh ? readRecent() : readSummary()).then(list => {
      setCustomGauntlets(list);
      return list;
    });
    // A failed load is tried again next time.
    loading.catch(() => { loading = null; });
  }
  return loading;
}

// 'loading' | 'ready' | 'error', a retry function, and a counter that changes
// whenever the list is reloaded (so pages can re-read lineups).
export function useCustomGauntlets() {
  const [state, setState] = useState(firebaseConfigured ? 'loading' : 'ready');
  const [version, setVersion] = useState(0);
  const load = useCallback(refresh => {
    let active = true;
    setState(current => (current === 'ready' && refresh ? 'ready' : 'loading'));
    loadCustomGauntlets({ refresh }).then(() => { if (active) { setState('ready'); setVersion(v => v + 1); } },
      () => { if (active) setState('error'); });
    return () => { active = false; };
  }, []);
  useEffect(() => load(false), [load]);
  return { state, version, reload: () => load(true) };
}

// ----- Owner only (the Firestore rules refuse everyone else) -----
// levels: { gameId: 1 | 2 | 3 } for games whose spice level you set by hand.
export const saveCustomGauntlet = (day, { title, games, creator = null, levels = {} }) => setDoc(doc(firebaseServices().db, 'customGauntlets', day),
  { day, title: title.trim().slice(0, 40), games: [...games], creator: creator ? { uid: creator.uid, name: creator.name.slice(0, 60) } : null,
    levels: Object.fromEntries(Object.entries(levels).filter(([id]) => games.includes(id))), updatedAt: serverTimestamp() })
  .then(publishCustomGauntletSummary);
export const deleteCustomGauntlet = day => deleteDoc(doc(firebaseServices().db, 'customGauntlets', day)).then(publishCustomGauntletSummary);
