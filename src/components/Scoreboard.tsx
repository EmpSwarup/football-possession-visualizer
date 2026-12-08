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
    <div className="w-full flex items-start justify-between px-8 md:px-12 pt-8 pointer-events-none select-none z-10">
      {/* Left: Stacked Team Headers & Large Scoreline */}
      <div className="flex flex-col">
        {/* Team Names & Flags Row */}
        <div className="flex items-center gap-10">
          {/* Home Team Block */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 pb-1.5">
              {/* Flag Icon or Team Color Dot */}
              {home.flagSvg ? (
                <img
                  src={home.flagSvg}
                  alt={home.name}
                  className="w-7 h-4.5 object-cover rounded-xs shadow-sm border border-white/10"
                />
              ) : home.flagEmoji ? (
                <span className="text-xl leading-none">{home.flagEmoji}</span>
              ) : (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/30 shadow-xs"
                  style={{ backgroundColor: home.color }}
                />
              )}
              <span className="text-white font-bold tracking-widest text-lg md:text-xl font-sans">
                {home.code}
              </span>
            </div>
            {/* Thick Team Color Glowing Underline */}
            <div
              className="h-1.5 w-full rounded-full transition-all duration-500 shadow-lg"
              style={{
                backgroundColor: home.color,
                boxShadow: `0 0 12px ${home.color}90`,
              }}
            />
          </div>

          {/* Away Team Block */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 pb-1.5">
              {/* Flag Icon or Team Color Dot */}
              {away.flagSvg ? (
                <img
                  src={away.flagSvg}
                  alt={away.name}
                  className="w-7 h-4.5 object-cover rounded-xs shadow-sm border border-white/10"
                />
              ) : away.flagEmoji ? (
                <span className="text-xl leading-none">{away.flagEmoji}</span>
              ) : (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/30 shadow-xs"
                  style={{ backgroundColor: away.color }}
                />
              )}
              <span className="text-white font-bold tracking-widest text-lg md:text-xl font-sans">
                {away.code}
              </span>
            </div>
            {/* Thick Team Color Glowing Underline */}
            <div
              className="h-1.5 w-full rounded-full transition-all duration-500 shadow-lg"
              style={{
                backgroundColor: away.color,
                boxShadow: `0 0 12px ${away.color}90`,
              }}
            />
          </div>
        </div>

        {/* Large Broadcast Score Digits */}
        <div className="flex items-center gap-10 pt-2">
          {/* Home Score */}
          <div className="w-18 flex justify-center">
            <span className="text-white font-black text-6xl md:text-7xl lg:text-8xl tracking-tight font-score leading-none drop-shadow-[0_0_25px_rgba(255,255,255,0.25)] transition-transform duration-300">
              {score[0]}
            </span>
          </div>

          {/* Away Score */}
          <div className="w-18 flex justify-center">
            <span className="text-white font-black text-6xl md:text-7xl lg:text-8xl tracking-tight font-score leading-none drop-shadow-[0_0_25px_rgba(255,255,255,0.25)] transition-transform duration-300">
              {score[1]}
            </span>
          </div>
        </div>

        {/* Live Possession Breakdown Pill */}
        <div className="mt-3 flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-3.5 py-1 backdrop-blur-md w-fit pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shadow-xs"
              style={{ backgroundColor: home.color }}
            />
            <span className="text-xs font-mono font-bold text-white/90">
              {Math.round(homePct)}%
            </span>
          </div>
          <span className="text-white/30 text-xs font-mono">|</span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono font-bold text-white/90">
              {Math.round(awayPct)}%
            </span>
            <span
              className="w-2.5 h-2.5 rounded-full shadow-xs"
              style={{ backgroundColor: away.color }}
            />
          </div>
        </div>
      </div>

      {/* Right: Match Minute & Period */}
      <div className="flex flex-col items-end text-right">
        <div className="flex items-start text-white font-black tracking-tight leading-none drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
          <span className="text-5xl md:text-6xl lg:text-7xl font-sans font-extrabold">
            {Math.floor(minute)}
          </span>
          <span className="text-3xl md:text-4xl text-white font-serif ml-1.5 font-bold">
            '
          </span>
        </div>
        <div className="text-xs md:text-sm tracking-[0.25em] text-white/70 font-semibold uppercase mt-1">
          {period}
        </div>
      </div>
    </div>
  );
};
