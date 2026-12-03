import { useEffect, useRef, useState } from 'react';
import GameModal from './GameModal';
import GameToolbar from './GameToolbar';
import PuzzleRate from './PuzzleRate';
import { clockKey, formatDuration, mergeDailyResults, readDailyStats, readLocal, recordDailyResult, summarizeDailyStats, validSeconds, writeLocal } from '../utils/dailyStats.js';
import { useAccountHistory } from '../services/accountHistory.js';
import './DailyResults.css';
import { useDailyDate, useDailyMode, useArchive, useGauntlet } from './DailyBoundary';
import { archiveStatsId } from '../utils/archive.js';
import { sendPuzzleResult, puzzleLoggingEnabled } from '../services/puzzleResults.js';
import { dailyBoardEnabled } from '../services/dailyBoard.js';
import DailyLeaderboard from './DailyLeaderboard';
import { ASSIST_GAMES } from '../services/dailyBoard.js';
import { RATED_GAMES, dailyShareText, shareResult } from '../utils/share.js';
import { dailyDifficulty } from '../utils/dailyDifficulty.js';

// Icons remain available in every mode. Only daily sessions record results
// or run the shared clock; existing game timers remain authoritative.
export default function DailyResults({ daily, date, ...props }) {
  const sessionDate = useDailyDate();
  const gauntlet = useGauntlet();
  useDailyMode(daily);
  const resultDate = date ?? sessionDate;
  // In the Skeeter Gauntlet the game's finish goes to the gauntlet: no toolbar,
  // pop-up, daily statistics or community results.
  if (gauntlet) return <GauntletReport gauntlet={gauntlet} daily={daily} {...props} />;
  return <DailySession key={`${props.gameId}:${resultDate}:${daily}`} daily={daily} date={resultDate} {...props} />;
}

// Reports a finished gauntlet game once. Practice-mode finishes never count.
// Word games also pass `guesses` (guesses used) for the gauntlet's guess
// bonus; Skeedle Beadle passes `hints`, reported as they're used so the
// gauntlet clock shows their cost straight away. Word games also pass
// `answer` (the word, words or equation), shown if the game is lost or
// given up.
function GauntletReport({ gauntlet, gameId, daily, finished, won = true, ready = true, guesses, hints, answer }) {
  useEffect(() => {
    if (daily && Number.isInteger(hints)) gauntlet.onHints?.(gameId, hints);
  }, [gauntlet, gameId, daily, hints]);
  useEffect(() => {
    if (daily && answer) gauntlet.onAnswer?.(gameId, answer);
  }, [gauntlet, gameId, daily, answer]);
  useEffect(() => {
    if (daily && ready && finished) gauntlet.onResult(gameId, won ? 'won' : 'lost', { guesses, hints });
  }, [gauntlet, gameId, daily, ready, finished, won, guesses, hints]);
  return null;
}

function DailySession({ gameId, title, date, daily, finished, won = true, seconds, ready = true,
  manualOpen = false, onClose, legacyStats, started, clockRunning, autoOpen = true, onLearn, guesses, maxGuesses, shareGrid, assists }) {
  const archive = !!useArchive()?.archive;
  const statsId = archiveStatsId(gameId, archive);
  const [stats, setStats] = useState(() => readDailyStats(statsId));
  const [syncStatus, setSyncStatus] = useState('');
  // Counts results actually sent this visit (not ones sent on an earlier visit),
  // so the community numbers are only re-read when they've changed.
  const [sentCount, setSentCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [clock, setClock] = useState(() => {
    const saved = readLocal(clockKey(statsId, date), 0);
    return validSeconds(saved) ? saved : 0;
  });
  const elapsed = useRef(clock);
  const handled = useRef(false);
  const hasTimer = seconds !== undefined;
  // An attempt starts with the first move. Games that time themselves from
  // load (dailies, see useDailyClock.js) say so with `started`; older ones
  // without it count any time on their clock.
  const attemptStarted = !!started || finished || (started === undefined && hasTimer && seconds > 0);
  // This built-in clock (for games without their own) runs while
  // `clockRunning` says so, or else once the player has started.
  const running = clockRunning ?? !!started;
  useEffect(() => {
    if (!daily || !ready || !attemptStarted) return;
    let active = true, retry;
    const sync = () => {
      clearTimeout(retry);
      sendPuzzleResult(gameId, date, archive ? 'archive' : 'daily', finished ? won ? 'won' : 'lost' : 'started', seconds ?? elapsed.current, { assists })
        .then(sent => { if (active) { setSyncStatus(sent ? 'Community result synced.' : 'Saved locally. Community reporting is not enabled yet.'); if (sent === true) setSentCount(count => count + 1); } })
        .catch(() => { if (active) { setSyncStatus('Saved locally. Community sync pending.'); retry = setTimeout(sync, 30000); } });
    };
    sync(); window.addEventListener('online', sync);
    return () => { active = false; clearTimeout(retry); window.removeEventListener('online', sync); };
    // Only transitions matter; ticking timers must not write every second.
  }, [gameId, date, archive, daily, ready, attemptStarted, finished, won]);

  useEffect(() => {
    if (!daily || !running || hasTimer || finished || !ready || stats.results[date]) return;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      if (document.visibilityState !== 'hidden') elapsed.current += (now - last) / 1000;
      last = now;
      writeLocal(clockKey(statsId, date), elapsed.current);
      setClock(elapsed.current);
    };
    const visibility = () => { last = performance.now(); };
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
      // Persist the fraction since the last tick, including a fast final move.
      if (document.visibilityState !== 'hidden') elapsed.current += (performance.now() - last) / 1000;
      writeLocal(clockKey(statsId, date), elapsed.current);
    };
  }, [gameId, date, daily, running, finished, ready, hasTimer, stats]);

  useEffect(() => {
    if (!daily || !finished || !ready) { handled.current = false; return; }
    if (handled.current) return;
    // Let the game's completion render settle; cleanup cancels stale mode
    // transitions and StrictMode's first effect run.
    const timer = setTimeout(() => {
      handled.current = true;
      const time = hasTimer ? seconds : elapsed.current >= 1 ? elapsed.current : null;
      setStats(recordDailyResult(statsId, date, won, time));
      if (autoOpen) setOpen(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [gameId, date, daily, finished, ready, won, seconds, hasTimer, autoOpen]);

  const visible = open || (daily && manualOpen);
  const close = () => { setOpen(false); onClose?.(); };
  // Signed in: results saved on the account (from other devices) count too.
  const account = useAccountHistory();
  const summary = summarizeDailyStats(archive ? stats : mergeDailyResults(stats, account?.daily?.[gameId]), date);
  const result = stats.results[date];
  // Today's fastest times: live daily puzzles only (not archive or practice).
  const showBoard = dailyBoardEnabled && daily && !archive;
  // Share result: word games add guesses used (and an emoji grid); rated
  // puzzles add their peppers. Links to this game (and this archive date).
  const [shareNote, setShareNote] = useState('');
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname.replace(/\/$/, '')}${archive ? `?date=${date}` : ''}`;
    const level = RATED_GAMES.includes(gameId) ? dailyDifficulty(gameId, date) : null;
    const text = dailyShareText({ title, date, archive, won: result.won, seconds: result.seconds,
      guesses, maxGuesses, level, grid: result.won || maxGuesses ? shareGrid : [], url });
    const outcome = await shareResult(text);
    setShareNote(outcome === 'copied' ? 'Copied! Paste it anywhere to share.' : outcome === 'failed' ? 'Couldn\'t copy automatically. Select the text below to share it.' : '');
    if (outcome === 'failed') setShareNote(text);
  };
  return <>
    <GameToolbar gameId={gameId} title={title} onStats={() => { setStats(readDailyStats(statsId)); setOpen(true); }}
      onBoard={showBoard ? () => setBoardOpen(true) : undefined} onLearn={onLearn}>
      {daily && !hasTimer && <span aria-label="Daily elapsed time"><span className="game-utility-time-label">Time: </span><span className="fixed-time">{formatDuration(result?.seconds ?? clock)}</span></span>}
    </GameToolbar>
    {visible && <GameModal titleId={`daily-title-${gameId}`} onClose={close}>
        <p className="daily-results-eyebrow">{title} · {archive ? 'Archive · ' : ''}{date}</p>
        <h2 id={`daily-title-${gameId}`}>{result ? result.won ? 'Puzzle complete!' : 'Game finished' : archive ? 'Your archive statistics' : 'Your daily statistics'}</h2>
        {result && <div className="daily-results-time"><span>{result.won ? 'Completion time' : 'Time played'}</span><strong>{formatDuration(result.seconds)}</strong></div>}
        {result && daily && <div className="daily-results-share">
          <button type="button" className="daily-results-share-btn" onClick={share}>Share result</button>
          {shareNote && (shareNote.includes('\n') ? <textarea readOnly value={shareNote} rows={6} aria-label="Result to share" onFocus={event => event.target.select()} />
            : <p role="status">{shareNote}</p>)}
        </div>}
        <div className="daily-results-grid">
          {[[summary.played, 'Finished'], [summary.wins, 'Wins'], [`${summary.winRate}%`, 'Win rate'],
            ...(!archive ? [[summary.currentStreak, 'Current streak'], [summary.maxStreak, 'Best streak']] : []),
            [summary.bestTime === null ? '—' : formatDuration(summary.bestTime), 'Best solve'],
            [summary.averageTime === null ? '—' : formatDuration(summary.averageTime), 'Average solve']].map(([value, label]) =>
            <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
        </div>
        <PuzzleRate gameId={gameId} date={date} mode={archive ? 'archive' : 'daily'} refresh={sentCount} />
        {showBoard && result && <DailyLeaderboard gameId={gameId} date={date} refresh={syncStatus} compact />}
        {legacyStats?.played > 0 && <details className="daily-results-legacy"><summary>Legacy local statistics</summary>
          <p>{legacyStats.played} games in the original statistics. These totals may include replays or practice and are kept separate from dated daily results.</p>
          {legacyStats.wins != null && <p>Wins: {legacyStats.wins}</p>}
          {(legacyStats.maxStreak ?? legacyStats.streak) != null && <p>Recorded streak: {legacyStats.maxStreak ?? legacyStats.streak}</p>}
          {legacyStats.bestTime != null && <p>Best time: {formatDuration(legacyStats.bestTime)}</p>}
          {legacyStats.guessDistribution && <p>Guess distribution: {Object.entries(legacyStats.guessDistribution).map(([guesses, count]) => `${guesses} guesses: ${count}`).join(' · ')}</p>}
        </details>}
        <p className="daily-results-note">{archive ? 'Archive results are saved separately and never affect your live daily streak.' : 'Saved in this browser. Only your first result each day counts. Streaks require consecutive daily wins; solve times include wins only.'}</p>
        <p className="daily-results-note">{syncStatus || (puzzleLoggingEnabled ? 'Community results count the first attempt per player and puzzle date.' : 'Community reporting is not enabled yet.')}</p>
    </GameModal>}
    {boardOpen && <GameModal titleId={`board-title-${gameId}`} onClose={() => setBoardOpen(false)}>
      <p className="daily-results-eyebrow">{title} · {date}</p>
      <h2 id={`board-title-${gameId}`}>Today's leaderboard</h2>
      <DailyLeaderboard gameId={gameId} date={date} refresh={syncStatus} />
      <p className="daily-results-note">Your first solve of today's puzzle counts. Times come from the game clock.
        {ASSIST_GAMES[gameId] && ` Fewest ${ASSIST_GAMES[gameId].toLowerCase()} ranks first, then the fastest time.`}</p>
    </GameModal>}
  </>;
}
