import React from 'react';
import type { TeamInfo, MatchPeriod } from '../types/match';

interface ScoreboardProps {
  home: TeamInfo;
  away: TeamInfo;
  score: [number, number];
  minute: number;
  period: MatchPeriod | string;
  homePct: number;
  awayPct: number;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  home,
  away,
  score,
  minute,
  period,
  homePct,
  awayPct,
}) => {
  return (
    <div className="w-full flex items-start justify-between px-4 sm:px-8 md:px-12 pt-3 sm:pt-6 pointer-events-none select-none z-10">
      {/* Left: Stacked Team Headers & Large Scoreline */}
      <div className="flex flex-col">
        {/* Team Names & Flags Row */}
        <div className="flex items-center gap-6 sm:gap-10">
          {/* Home Team Block */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 sm:gap-2 pb-1.5">
              {/* Flag Icon or Team Color Dot */}
              {home.flagSvg ? (
                <img
                  src={home.flagSvg}
                  alt={home.name}
                  className="w-6 h-4 sm:w-7 sm:h-4.5 object-cover rounded-[3px] shadow-sm border border-white/15"
                />
              ) : home.flagEmoji ? (
                <span className="text-lg sm:text-xl leading-none">{home.flagEmoji}</span>
              ) : (
                <span
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white/30"
                  style={{ backgroundColor: home.color }}
                />
              )}
              <span className="text-white font-semibold tracking-[0.08em] text-sm sm:text-lg md:text-xl font-sans">
                {home.code}
              </span>
            </div>
            {/* Team Color Underline */}
            <div
              className="h-1 sm:h-1.5 w-full rounded-full transition-colors duration-300"
              style={{
                backgroundColor: home.color,
                boxShadow: `0 4px 14px ${home.color}66`,
              }}
            />
          </div>

          {/* Away Team Block */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 sm:gap-2 pb-1.5">
              {/* Flag Icon or Team Color Dot */}
              {away.flagSvg ? (
                <img
                  src={away.flagSvg}
                  alt={away.name}
                  className="w-6 h-4 sm:w-7 sm:h-4.5 object-cover rounded-[3px] shadow-sm border border-white/15"
                />
              ) : away.flagEmoji ? (
                <span className="text-lg sm:text-xl leading-none">{away.flagEmoji}</span>
              ) : (
                <span
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white/30"
                  style={{ backgroundColor: away.color }}
                />
              )}
              <span className="text-white font-semibold tracking-[0.08em] text-sm sm:text-lg md:text-xl font-sans">
                {away.code}
              </span>
            </div>
            {/* Team Color Underline */}
            <div
              className="h-1 sm:h-1.5 w-full rounded-full transition-colors duration-300"
              style={{
                backgroundColor: away.color,
                boxShadow: `0 4px 14px ${away.color}66`,
              }}
            />
          </div>
        </div>

        {/* Large Broadcast Score Digits */}
        <div className="flex items-center gap-6 sm:gap-10 pt-1.5 sm:pt-2">
          {/* Home Score */}
          <div className="w-12 sm:w-18 flex justify-center">
            <span className="text-white font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-score leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
              {score[0]}
            </span>
          </div>

          {/* Away Score */}
          <div className="w-12 sm:w-18 flex justify-center">
            <span className="text-white font-extrabold text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-score leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
              {score[1]}
            </span>
          </div>
        </div>

        {/* Live Possession Breakdown Pill */}
        <div className="mt-2.5 sm:mt-3 flex items-center gap-2.5 sm:gap-3 apple-glass rounded-full px-3 sm:px-3.5 py-1 w-fit pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: home.color }}
            />
            <span className="text-xs font-mono font-semibold tabular-nums text-white/95">
              {Math.round(homePct)}%
            </span>
          </div>
          <span className="text-white/30 text-xs font-mono">|</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono font-semibold tabular-nums text-white/95">
              {Math.round(awayPct)}%
            </span>
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: away.color }}
            />
          </div>
        </div>
      </div>

      {/* Right: Match Minute & Period */}
      <div className="flex flex-col items-end text-right">
        <div className="flex items-start text-white font-extrabold leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)]">
          <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-score">
            {Math.floor(minute)}
          </span>
          <span className="text-2xl sm:text-3xl md:text-4xl text-white/80 ml-0.5 font-semibold">
            '
          </span>
        </div>
        <div className="text-[11px] sm:text-xs md:text-sm tracking-[0.2em] text-white/70 font-semibold uppercase mt-1">
          {period}
        </div>
      </div>
    </div>
  );
};
