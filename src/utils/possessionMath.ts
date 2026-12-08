import type { MatchData, PossessionMode, PossessionPoint } from '../types/match';

/**
 * Linear interpolation
 */
export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

/**
 * Calculates effective possession percentage based on mode and current minute.
 */
export function getPossessionAtMinute(
  match: MatchData,
  currentMinuteFloat: number,
  mode: PossessionMode
): {
  homePct: number;
  awayPct: number;
  score: [number, number];
  period: string;
  closestPoint: PossessionPoint;
} {
  const timeline = match.timeline;
  if (!timeline || timeline.length === 0) {
    return {
      homePct: 50,
      awayPct: 50,
      score: [0, 0],
      period: '1ST HALF',
      closestPoint: {
        minute: 0,
        homePossessionPct: 50,
        awayPossessionPct: 50,
        period: '1ST HALF',
        score: [0, 0],
      },
    };
  }

  const maxMinute = timeline[timeline.length - 1].minute;
  const clampedMinute = Math.max(0, Math.min(maxMinute, currentMinuteFloat));

  const minFloor = Math.floor(clampedMinute);
  const minCeil = Math.min(maxMinute, Math.ceil(clampedMinute));
  const t = clampedMinute - minFloor;

  const ptFloor = timeline[minFloor] || timeline[0];
  const ptCeil = timeline[minCeil] || ptFloor;

  // Closest integer minute point for metadata (score, period)
  const roundMinute = Math.round(clampedMinute);
  const closestPoint = timeline[roundMinute] || ptFloor;

  if (mode === 'fullMatch') {
    // Average across the whole match
    const avgHome =
      timeline.reduce((acc, p) => acc + p.homePossessionPct, 0) / timeline.length;
    return {
      homePct: Math.round(avgHome * 10) / 10,
      awayPct: Math.round((100 - avgHome) * 10) / 10,
      score: match.finalScore,
      period: 'FT',
      closestPoint,
    };
  }

  if (mode === 'rolling5' || mode === 'rolling15') {
    const windowSize = mode === 'rolling5' ? 5 : 15;
    const startMin = Math.max(0, minFloor - windowSize + 1);
    const windowPoints = timeline.slice(startMin, minFloor + 1);

    if (windowPoints.length > 0) {
      const avgHome =
        windowPoints.reduce((acc, p) => acc + p.homePossessionPct, 0) /
        windowPoints.length;
      return {
        homePct: Math.round(avgHome * 10) / 10,
        awayPct: Math.round((100 - avgHome) * 10) / 10,
        score: closestPoint.score,
        period: closestPoint.period,
        closestPoint,
      };
    }
  }

  // Cumulative / instantaneous point with smooth fractional interpolation
  const interpolatedHome = lerp(ptFloor.homePossessionPct, ptCeil.homePossessionPct, t);
  const roundedHome = Math.round(interpolatedHome * 10) / 10;

  return {
    homePct: roundedHome,
    awayPct: Math.round((100 - roundedHome) * 10) / 10,
    score: closestPoint.score,
    period: closestPoint.period,
    closestPoint,
  };
}

/**
 * Format minute string e.g. 45+2' or 90'
 */
export function formatMinuteString(minute: number): string {
  return `${Math.floor(minute)}'`;
}
