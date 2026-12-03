import assert from 'node:assert/strict';
import test from 'node:test';
import { fixTeamNames, playersFromSheets } from './eplSpreadsheet.js';

const sheet = (name, rows) => ({ name, rows });
const header = [null, 'MATCHDAY', null, 'TEAM 1', 'W/T/L', 'TEAM 2', 'W/T/L', 'TEAM 3', 'W/T/L'];

test('reads player sheets and skips summary sheets', () => {
  const players = playersFromSheets([
    sheet('STANDINGS', [[null, 'PLACE', null, 'ENTRIES']]),
    sheet('KYLE ', [header, [null, 1, null, 'Arsenal', 'W', 'Everton', 'W', 'Manchester United', 'L'], [null, 2, null, 'Chelsea', null, 'Fulham', null, 'Liverpool', null], [null, 3, null, null, null, null, null, null, null]]),
    sheet('EMPTY', [header, [null, 1, null, null]]),
  ]);
  assert.deepEqual(players, [{ name: 'KYLE', weeks: { 1: ['Arsenal', 'Everton', 'Manchester United'], 2: ['Chelsea', 'Fulham', 'Liverpool'] } }]);
});

test("matches small typos to that week's teams, and leaves unclear ones alone", () => {
  const fixtures = [
    { matchday: 1, home: { fullName: 'Nottingham Forest FC', name: "Nott'm Forest" }, away: { fullName: 'Ipswich Town FC', name: 'Ipswich' } },
    { matchday: 1, home: { fullName: 'Arsenal FC', name: 'Arsenal' }, away: { fullName: 'Chelsea FC', name: 'Chelsea' } },
  ];
  const { players, fixed } = fixTeamNames([{ name: 'A', weeks: { 1: ['Nottingham Foret', 'Ipwich Town', 'Arsenal', 'Barcelona'] } }], fixtures);
  assert.deepEqual(players[0].weeks[1], ['Nottingham Forest FC', 'Ipswich Town FC', 'Arsenal', 'Barcelona']);
  assert.equal(fixed.length, 2);
});
