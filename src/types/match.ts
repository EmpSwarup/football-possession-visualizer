export type MatchPeriod = '1ST HALF' | 'HT' | '2ND HALF' | 'FT' | 'ET 1ST' | 'ET HT' | 'ET 2ND' | 'PENS';

export type EventType = 'goal' | 'yellow_card' | 'red_card' | 'substitution' | 'big_chance' | 'penalty_miss';

export interface MatchEvent {
  minute: number;
  addedTime?: number;
  team: 'home' | 'away';
  type: EventType;
  player: string;
  description?: string;
  score?: [number, number]; // [home, away] score after this event
}

export interface PossessionPoint {
  minute: number;
  homePossessionPct: number; // 0 - 100
  awayPossessionPct: number; // 0 - 100
  period: MatchPeriod;
  score: [number, number];
  momentum?: number; // -100 (full away pressure) to +100 (full home pressure)
}

export interface TeamInfo {
  code: string; // e.g. "ARG"
  name: string; // e.g. "Argentina"
  flagSvg?: string;
  flagEmoji?: string;
  color: string; // hex color for home e.g. "#2E8FE0"
  secondaryColor?: string;
}

export interface MatchData {
  id: string;
  title: string;
  competition: string;
  date: string;
  home: TeamInfo;
  away: TeamInfo;
  finalScore: [number, number];
  timeline: PossessionPoint[];
  events: MatchEvent[];
  sourceCredit: string;
}

export type PossessionMode = 'cumulative' | 'rolling5' | 'rolling15' | 'fullMatch';

export type CameraPreset = 'broadcast' | 'tactical' | 'sideline' | 'cinematic';
