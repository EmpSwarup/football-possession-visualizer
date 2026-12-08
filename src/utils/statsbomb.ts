import type { MatchData, MatchEvent, MatchPeriod, PossessionPoint, TeamInfo } from '../types/match';

const STATSBOMB_BASE = 'https://raw.githubusercontent.com/statsbomb/open-data/master/data';

export interface StatsBombCompetition {
  competition_id: number;
  season_id: number;
  country_name: string;
  competition_name: string;
  competition_gender: string;
  season_name: string;
}

export interface StatsBombMatchSummary {
  match_id: number;
  match_date: string;
  home_team: { home_team_id: number; home_team_name: string };
  away_team: { away_team_id: number; away_team_name: string };
  home_score: number;
  away_score: number;
  competition: { competition_id: number; competition_name: string };
  season: { season_id: number; season_name: string };
  competition_stage?: { name: string };
}

export interface StatsBombRawEvent {
  period: number;
  minute: number;
  second?: number;
  duration?: number;
  type?: { name: string };
  team?: { id: number; name: string };
  possession_team?: { id: number; name: string };
  player?: { name: string };
  shot?: {
    outcome?: { name: string };
    type?: { name: string };
    technique?: { name: string };
    body_part?: { name: string };
  };
  foul_committed?: { card?: { name: string } };
  bad_behaviour?: { card?: { name: string } };
}

// Compact palette + ISO codes for common StatsBomb teams; deterministic fallback for all others
const TEAM_META: Record<string, { code: string; color: string; secondary?: string; iso?: string }> = {
  Argentina: { code: 'ARG', color: '#58A6E8', secondary: '#FFFFFF', iso: 'ar' },
  France: { code: 'FRA', color: '#1E40AF', secondary: '#E11D48', iso: 'fr' },
  Spain: { code: 'ESP', color: '#DC2626', secondary: '#FACC15', iso: 'es' },
  England: { code: 'ENG', color: '#E2E8F0', secondary: '#DC2626', iso: 'gb-eng' },
  Germany: { code: 'GER', color: '#F8FAFC', secondary: '#111827', iso: 'de' },
  Brazil: { code: 'BRA', color: '#FACC15', secondary: '#16A34A', iso: 'br' },
  Portugal: { code: 'POR', color: '#B91C1C', secondary: '#15803D', iso: 'pt' },
  Netherlands: { code: 'NED', color: '#F97316', secondary: '#FFFFFF', iso: 'nl' },
  Italy: { code: 'ITA', color: '#2563EB', secondary: '#FFFFFF', iso: 'it' },
  Croatia: { code: 'CRO', color: '#EF4444', secondary: '#FFFFFF', iso: 'hr' },
  Belgium: { code: 'BEL', color: '#DC2626', secondary: '#FACC15', iso: 'be' },
  Uruguay: { code: 'URU', color: '#38BDF8', secondary: '#111827', iso: 'uy' },
  Morocco: { code: 'MAR', color: '#C8102E', secondary: '#15803D', iso: 'ma' },
  Japan: { code: 'JPN', color: '#1D4ED8', secondary: '#FFFFFF', iso: 'jp' },
  'United States': { code: 'USA', color: '#2563EB', secondary: '#DC2626', iso: 'us' },
  Mexico: { code: 'MEX', color: '#15803D', secondary: '#DC2626', iso: 'mx' },
  Colombia: { code: 'COL', color: '#FACC15', secondary: '#1D4ED8', iso: 'co' },
  Switzerland: { code: 'SUI', color: '#DC2626', secondary: '#FFFFFF', iso: 'ch' },
  Denmark: { code: 'DEN', color: '#C8102E', secondary: '#FFFFFF', iso: 'dk' },
  Senegal: { code: 'SEN', color: '#16A34A', secondary: '#FACC15', iso: 'sn' },
  Barcelona: { code: 'FCB', color: '#A50044', secondary: '#004D98' },
  'Real Madrid': { code: 'RMA', color: '#F1F5F9', secondary: '#E0AC2E' },
  'Atlético Madrid': { code: 'ATM', color: '#DC2626', secondary: '#1D4ED8' },
  'Manchester City': { code: 'MCI', color: '#6CABDD', secondary: '#1C2C5B' },
  Liverpool: { code: 'LIV', color: '#C8102E', secondary: '#FFFFFF' },
  Arsenal: { code: 'ARS', color: '#EF0107', secondary: '#FFFFFF' },
  Chelsea: { code: 'CHE', color: '#034694', secondary: '#FFFFFF' },
  'Manchester United': { code: 'MUN', color: '#DA291C', secondary: '#FBE122' },
  'Tottenham Hotspur': { code: 'TOT', color: '#E2E8F0', secondary: '#132257' },
  'Bayern Munich': { code: 'BAY', color: '#DC052D', secondary: '#FFFFFF' },
  'Bayer Leverkusen': { code: 'B04', color: '#E32221', secondary: '#111827' },
  'Borussia Dortmund': { code: 'BVB', color: '#FDE100', secondary: '#111827' },
  'Paris Saint-Germain': { code: 'PSG', color: '#004170', secondary: '#DA291C' },
  Juventus: { code: 'JUV', color: '#E2E8F0', secondary: '#111827' },
  'AC Milan': { code: 'ACM', color: '#FB090B', secondary: '#111827' },
  Inter: { code: 'INT', color: '#010E80', secondary: '#111827' },
};

const FALLBACK_HOME_COLORS = ['#2E8FE0', '#06B6D4', '#3B82F6', '#10B981', '#8B5CF6'];
const FALLBACK_AWAY_COLORS = ['#E8402A', '#F97316', '#F43F5E', '#EAB308', '#EC4899'];

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function makeTeamCode(name: string): string {
  const cleaned = name.replace(/\b(FC|CF|SC|AC|CD|UD|RC|SV|VfB|VfL|TSG|RB|US|AS|SS)\b/gi, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1].slice(0, 2)).toUpperCase();
  }
  return (cleaned || name).replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'TM';
}

function buildTeamInfo(name: string, side: 'home' | 'away', avoidColor?: string): TeamInfo {
  const meta = TEAM_META[name];
  const palette = side === 'home' ? FALLBACK_HOME_COLORS : FALLBACK_AWAY_COLORS;
  let color = meta?.color || palette[hashString(name) % palette.length];
  if (avoidColor && color.toLowerCase() === avoidColor.toLowerCase()) {
    color = side === 'away' ? '#E8402A' : '#2E8FE0';
  }
  return {
    code: meta?.code || makeTeamCode(name),
    name,
    flagSvg: meta?.iso ? `https://flagcdn.com/w80/${meta.iso}.png` : undefined,
    color,
    secondaryColor: meta?.secondary || '#FFFFFF',
  };
}

function formatPlayerName(fullName?: string): string {
  return fullName?.trim() || 'Unknown';
}

function normalizeMinute(minute: number, period: number, hasExtraTime: boolean): number {
  if (period === 1) return Math.min(minute, 45);
  if (period === 2) return hasExtraTime ? Math.min(minute, 90) : minute;
  if (period === 3) return Math.min(minute, 105);
  return minute;
}

function periodForMinute(minute: number, hasExtraTime: boolean, maxMinute: number): MatchPeriod {
  if (minute < 45) return '1ST HALF';
  if (minute === 45) return 'HT';
  if (!hasExtraTime) {
    return minute >= maxMinute ? 'FT' : '2ND HALF';
  }
  if (minute < 90) return '2ND HALF';
  if (minute === 90) return '2ND HALF';
  if (minute <= 105) return 'ET 1ST';
  if (minute < maxMinute) return 'ET 2ND';
  return 'FT';
}

/**
 * Pure parser: converts a StatsBomb match summary + raw events array into MatchData.
 * Excludes penalty shootouts (period >= 5) from the possession timeline and match score.
 */
export function parseStatsBombMatch(
  summary: StatsBombMatchSummary,
  rawEvents: StatsBombRawEvent[]
): MatchData {
  const homeId = summary.home_team.home_team_id;
  const homeName = summary.home_team.home_team_name;
  const awayName = summary.away_team.away_team_name;

  const home = buildTeamInfo(homeName, 'home');
  const away = buildTeamInfo(awayName, 'away', home.color);

  const playEvents = rawEvents.filter((e) => e.period >= 1 && e.period <= 4);
  const hasExtraTime = playEvents.some((e) => e.period === 3 || e.period === 4);

  let maxMinute = hasExtraTime ? 120 : 90;
  for (const e of playEvents) {
    const m = normalizeMinute(e.minute, e.period, hasExtraTime);
    if (m > maxMinute) maxMinute = m;
  }
  maxMinute = Math.min(maxMinute, hasExtraTime ? 130 : 105);

  // Accumulate duration-weighted possession per integer minute
  const homeDur = new Float64Array(maxMinute + 1);
  const awayDur = new Float64Array(maxMinute + 1);

  for (const e of playEvents) {
    if (!e.possession_team) continue;
    const m = Math.max(0, Math.min(maxMinute, normalizeMinute(e.minute, e.period, hasExtraTime)));
    // Give instant events (e.g. Ball Receipt) a tiny weight so minutes without long passes still count
    const w = typeof e.duration === 'number' && e.duration > 0 ? e.duration : 0.25;
    if (e.possession_team.id === homeId) {
      homeDur[m] += w;
    } else {
      awayDur[m] += w;
    }
  }

  // Extract real goals, own goals, and cards (period <= 4)
  const events: MatchEvent[] = [];
  for (const e of playEvents) {
    const m = Math.max(1, Math.min(maxMinute, normalizeMinute(e.minute + 1, e.period, hasExtraTime)));
    const isHomeEvent = e.team?.id === homeId;

    if (e.type?.name === 'Shot' && e.shot?.outcome?.name === 'Goal') {
      const isPen = e.shot.type?.name === 'Penalty';
      const player = formatPlayerName(e.player?.name) + (isPen ? ' (P)' : '');
      const desc = [e.shot.body_part?.name, e.shot.technique?.name, e.shot.type?.name]
        .filter((s) => s && s !== 'Normal')
        .join(' · ');
      events.push({
        minute: m,
        team: isHomeEvent ? 'home' : 'away',
        type: 'goal',
        player,
        description: desc || 'Goal',
      });
    } else if (e.type?.name === 'Own Goal Against') {
      // Credit the opposing team; ignore "Own Goal For" to avoid double counting
      events.push({
        minute: m,
        team: isHomeEvent ? 'away' : 'home',
        type: 'goal',
        player: `${formatPlayerName(e.player?.name)} (OG)`,
        description: 'Own goal',
      });
    } else {
      const cardName = e.foul_committed?.card?.name || e.bad_behaviour?.card?.name;
      if (cardName) {
        const isRed = cardName === 'Red Card' || cardName === 'Second Yellow';
        events.push({
          minute: m,
          team: isHomeEvent ? 'home' : 'away',
          type: isRed ? 'red_card' : 'yellow_card',
          player: formatPlayerName(e.player?.name),
          description: cardName,
        });
      }
    }
  }

  events.sort((a, b) => a.minute - b.minute);

  // Stamp running score onto goal events
  let runningHome = 0;
  let runningAway = 0;
  for (const ev of events) {
    if (ev.type === 'goal') {
      if (ev.team === 'home') runningHome++;
      else runningAway++;
      ev.score = [runningHome, runningAway];
    }
  }

  // Build integer-minute timeline with light 3-minute duration smoothing for fluid 3D waves
  const timeline: PossessionPoint[] = [];
  let lastPct = 50;
  let scoreH = 0;
  let scoreA = 0;
  let evIdx = 0;

  for (let m = 0; m <= maxMinute; m++) {
    while (evIdx < events.length && events[evIdx].minute <= m) {
      const ev = events[evIdx];
      if (ev.type === 'goal') {
        if (ev.team === 'home') scoreH++;
        else scoreA++;
      }
      evIdx++;
    }

    let hSum = 0;
    let aSum = 0;
    for (let k = -1; k <= 1; k++) {
      const idx = m + k;
      if (idx >= 0 && idx <= maxMinute) {
        const weight = k === 0 ? 2 : 1;
        hSum += homeDur[idx] * weight;
        aSum += awayDur[idx] * weight;
      }
    }

    const total = hSum + aSum;
    const homePct = total > 0 ? Math.round((hSum / total) * 1000) / 10 : lastPct;
    lastPct = homePct;

    timeline.push({
      minute: m,
      homePossessionPct: homePct,
      awayPossessionPct: Math.round((100 - homePct) * 10) / 10,
      period: periodForMinute(m, hasExtraTime, maxMinute),
      score: [scoreH, scoreA],
      momentum: Math.round((homePct - 50) * 2),
    });
  }

  const stage = summary.competition_stage?.name;
  const competitionLabel = stage && stage !== 'Regular Season'
    ? `${summary.competition.competition_name} ${summary.season.season_name} · ${stage}`
    : `${summary.competition.competition_name} ${summary.season.season_name}`;

  return {
    id: `sb-${summary.match_id}`,
    title: `${homeName} vs ${awayName}`,
    competition: competitionLabel,
    date: summary.match_date,
    home,
    away,
    finalScore: [summary.home_score, summary.away_score],
    timeline,
    events,
    sourceCredit: 'StatsBomb Open Data',
  };
}

// In-memory caches so browsing competitions/matches doesn't re-fetch
let competitionsCache: StatsBombCompetition[] | null = null;
const matchesCache = new Map<string, StatsBombMatchSummary[]>();
const matchDataCache = new Map<number, MatchData>();

const FEATURED_COMP_IDS = new Set([43, 55, 16, 11, 2, 9, 72]);

export async function fetchCompetitions(): Promise<StatsBombCompetition[]> {
  if (competitionsCache) return competitionsCache;
  const res = await fetch(`${STATSBOMB_BASE}/competitions.json`);
  if (!res.ok) throw new Error(`Failed to load competitions (${res.status})`);
  const data: StatsBombCompetition[] = await res.json();

  // Sort featured competitions first, then newest season descending
  data.sort((a, b) => {
    const aFeat = FEATURED_COMP_IDS.has(a.competition_id) ? 0 : 1;
    const bFeat = FEATURED_COMP_IDS.has(b.competition_id) ? 0 : 1;
    if (aFeat !== bFeat) return aFeat - bFeat;
    if (a.competition_name !== b.competition_name) {
      return a.competition_name.localeCompare(b.competition_name);
    }
    return b.season_name.localeCompare(a.season_name);
  });

  competitionsCache = data;
  return data;
}

export async function fetchCompetitionMatches(
  competitionId: number,
  seasonId: number
): Promise<StatsBombMatchSummary[]> {
  const key = `${competitionId}-${seasonId}`;
  const cached = matchesCache.get(key);
  if (cached) return cached;

  const res = await fetch(`${STATSBOMB_BASE}/matches/${competitionId}/${seasonId}.json`);
  if (!res.ok) throw new Error(`Failed to load matches (${res.status})`);
  const data: StatsBombMatchSummary[] = await res.json();

  // Newest / knockout finals first
  data.sort((a, b) => b.match_date.localeCompare(a.match_date));
  matchesCache.set(key, data);
  return data;
}

export async function fetchStatsBombMatchData(summary: StatsBombMatchSummary): Promise<MatchData> {
  const cached = matchDataCache.get(summary.match_id);
  if (cached) return cached;

  const res = await fetch(`${STATSBOMB_BASE}/events/${summary.match_id}.json`);
  if (!res.ok) throw new Error(`Failed to load match events (${res.status})`);
  const rawEvents: StatsBombRawEvent[] = await res.json();

  const matchData = parseStatsBombMatch(summary, rawEvents);
  matchDataCache.set(summary.match_id, matchData);
  return matchData;
}
