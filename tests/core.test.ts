import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseStatsBombMatch,
  type StatsBombMatchSummary,
  type StatsBombRawEvent,
} from '../src/utils/statsbomb.ts';
import { getPossessionAtMinute } from '../src/utils/possessionMath.ts';
import type { MatchData } from '../src/types/match.ts';

const baseSummary: StatsBombMatchSummary = {
  match_id: 99999,
  match_date: '2022-12-18',
  home_team: { home_team_id: 1, home_team_name: 'Argentina' },
  away_team: { away_team_id: 2, away_team_name: 'France' },
  home_score: 2,
  away_score: 1,
  competition: { competition_id: 43, competition_name: 'FIFA World Cup' },
  season: { season_id: 106, season_name: '2022' },
  competition_stage: { name: 'Final' },
};

describe('parseStatsBombMatch', () => {
  it('handles goals, own goals without double-counting, stoppage time, and excludes shootouts', () => {
    const rawEvents: StatsBombRawEvent[] = [
      // Minute 0–1: home possession
      { period: 1, minute: 0, duration: 4, possession_team: { id: 1, name: 'Argentina' } },
      { period: 1, minute: 1, duration: 4, possession_team: { id: 1, name: 'Argentina' } },
      // Minute 10: regular home goal
      {
        period: 1,
        minute: 10,
        type: { name: 'Shot' },
        team: { id: 1, name: 'Argentina' },
        possession_team: { id: 1, name: 'Argentina' },
        player: { name: 'Lionel Messi' },
        shot: { outcome: { name: 'Goal' }, type: { name: 'Penalty' } },
      },
      // Minute 20: own goal by away player -> credited once to home (Own Goal For ignored)
      {
        period: 1,
        minute: 20,
        type: { name: 'Own Goal Against' },
        team: { id: 2, name: 'France' },
        player: { name: 'Defender X' },
      },
      {
        period: 1,
        minute: 20,
        type: { name: 'Own Goal For' },
        team: { id: 1, name: 'Argentina' },
      },
      // First-half stoppage time (minute 47 in period 1) clamped to 45
      { period: 1, minute: 47, duration: 5, possession_team: { id: 2, name: 'France' } },
      // Second-half stoppage time (minute 93 in period 2) extends timeline to 93
      {
        period: 2,
        minute: 92,
        duration: 5,
        type: { name: 'Shot' },
        team: { id: 2, name: 'France' },
        possession_team: { id: 2, name: 'France' },
        player: { name: 'Kylian Mbappé' },
        shot: { outcome: { name: 'Goal' } },
      },
      { period: 2, minute: 93, duration: 5, possession_team: { id: 2, name: 'France' } },
      // Penalty shootout (period 5) must be ignored
      {
        period: 5,
        minute: 120,
        type: { name: 'Shot' },
        team: { id: 1, name: 'Argentina' },
        player: { name: 'Shootout Taker' },
        shot: { outcome: { name: 'Goal' }, type: { name: 'Penalty' } },
      },
    ];

    const match = parseStatsBombMatch(baseSummary, rawEvents);

    assert.equal(match.timeline.length, 94); // 0..93
    assert.equal(match.timeline[93].period, 'FT');
    assert.equal(match.timeline[45].period, 'HT');

    const goals = match.events.filter((e) => e.type === 'goal');
    assert.equal(goals.length, 3);
    assert.deepEqual(
      goals.map((g) => ({ minute: g.minute, team: g.team, player: g.player, score: g.score })),
      [
        { minute: 11, team: 'home', player: 'Lionel Messi (P)', score: [1, 0] },
        { minute: 21, team: 'home', player: 'Defender X (OG)', score: [2, 0] },
        { minute: 93, team: 'away', player: 'Kylian Mbappé', score: [2, 1] },
      ]
    );
    assert.deepEqual(match.timeline[93].score, [2, 1]);
    assert.equal(match.timeline[0].homePossessionPct, 100);
    assert.equal(match.timeline[93].homePossessionPct, 0);
  });
});

describe('getPossessionAtMinute', () => {
  const sampleMatch: MatchData = {
    id: 'test-1',
    title: 'Home vs Away',
    competition: 'Test Cup',
    date: '2025-01-01',
    home: { code: 'HOM', name: 'Home', color: '#0000ff' },
    away: { code: 'AWY', name: 'Away', color: '#ff0000' },
    finalScore: [2, 1],
    events: [],
    timeline: [
      { minute: 0, homePossessionPct: 40, awayPossessionPct: 60, period: '1ST HALF', score: [0, 0] },
      { minute: 1, homePossessionPct: 50, awayPossessionPct: 50, period: '1ST HALF', score: [0, 0] },
      { minute: 2, homePossessionPct: 60, awayPossessionPct: 40, period: '1ST HALF', score: [1, 0] },
      { minute: 3, homePossessionPct: 70, awayPossessionPct: 30, period: '1ST HALF', score: [1, 0] },
      { minute: 4, homePossessionPct: 80, awayPossessionPct: 20, period: '1ST HALF', score: [1, 1] },
      { minute: 5, homePossessionPct: 90, awayPossessionPct: 10, period: '1ST HALF', score: [2, 1] },
    ],
  };

  it('interpolates fractional minutes in cumulative mode', () => {
    const res = getPossessionAtMinute(sampleMatch, 1.5, 'cumulative');
    assert.equal(res.homePct, 55);
    assert.equal(res.awayPct, 45);
  });

  it('computes rolling5 window average', () => {
    // At minute 5, window is minutes 1..5 -> (50+60+70+80+90)/5 = 70
    const res = getPossessionAtMinute(sampleMatch, 5, 'rolling5');
    assert.equal(res.homePct, 70);
    assert.equal(res.awayPct, 30);
    assert.deepEqual(res.score, [2, 1]);
  });

  it('computes fullMatch average and clamps out-of-range minutes', () => {
    const full = getPossessionAtMinute(sampleMatch, 0, 'fullMatch');
    assert.equal(full.homePct, 65);
    assert.equal(full.awayPct, 35);
    assert.equal(full.period, 'FT');
    assert.deepEqual(full.score, [2, 1]);

    const clampedLow = getPossessionAtMinute(sampleMatch, -10, 'cumulative');
    assert.equal(clampedLow.homePct, 40);

    const clampedHigh = getPossessionAtMinute(sampleMatch, 999, 'cumulative');
    assert.equal(clampedHigh.homePct, 90);
  });
});
