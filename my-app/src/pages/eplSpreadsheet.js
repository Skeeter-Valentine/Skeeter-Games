// Turns the pool spreadsheet (one sheet per player) into import data for
// poolAdmin('importPlayers'): [{ name, weeks: { matchday: [team names] } }].
// A player sheet has "MATCHDAY" in column B of its header row, then one row
// per game week: the week in column B and the three picks in D, F and H.
// Summary sheets (STANDINGS, SURVIVOR, RULES, CASHIER...) are skipped.
const PICK_COLUMNS = [3, 5, 7]; // D, F, H

export function playersFromSheets(sheets) {
  const players = [];
  for (const { name, rows } of sheets) {
    const header = rows.findIndex(row => String(row?.[1] ?? '').trim().toUpperCase() === 'MATCHDAY');
    if (header < 0 || header > 5) continue;
    const weeks = {};
    for (const row of rows.slice(header + 1)) {
      const week = row?.[1];
      if (!Number.isInteger(week) || week < 1 || week > 38) continue;
      const teams = PICK_COLUMNS.map(column => String(row[column] ?? '').trim()).filter(Boolean);
      if (teams.length) weeks[week] = teams;
    }
    if (Object.keys(weeks).length) players.push({ name: name.trim(), weeks });
  }
  return players;
}

// Same normalising as the server's teamKey (functions/eplPool.js).
export const teamKey = name => String(name ?? '').toLowerCase()
  .replace(/\b(a?fc|albion|hotspur|wanderers)\b/g, '').replace(/&|\band\b/g, '').replace(/[^a-z]/g, '');

function distance(a, b) {
  const previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = previous[j];
      previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[b.length];
}

// Fixes small typos ("Nottingham Foret", "Ipwich Town") by matching each name
// to the closest team playing that game week: at most 2 letters off (3 for
// longer names), and only when no other team is nearly as close. Returns
// { players, fixed: [notes] }.
export function fixTeamNames(players, fixtures) {
  const fixed = [];
  const teamsByWeek = new Map();
  for (const fixture of fixtures) {
    const list = teamsByWeek.get(fixture.matchday) ?? [];
    for (const side of [fixture.home, fixture.away]) list.push({ name: side.fullName || side.name, keys: [side.fullName, side.name].filter(Boolean).map(teamKey) });
    teamsByWeek.set(fixture.matchday, list);
  }
  const result = players.map(player => ({ ...player, weeks: Object.fromEntries(Object.entries(player.weeks).map(([week, names]) => {
    const teams = teamsByWeek.get(Number(week)) ?? [];
    return [week, names.map(name => {
      const key = teamKey(name);
      if (teams.some(team => team.keys.includes(key))) return name;
      const scored = teams.map(team => ({ team, score: Math.min(...team.keys.map(other => distance(key, other))) })).sort((a, b) => a.score - b.score);
      if (scored[0] && scored[0].score <= (key.length >= 10 ? 3 : 2) && (!scored[1] || scored[1].score >= scored[0].score + 2)) {
        fixed.push(`${player.name}, week ${week}: "${name}" read as ${scored[0].team.name}`);
        return scored[0].team.name;
      }
      return name;
    })];
  })) }));
  return { players: result, fixed };
}
