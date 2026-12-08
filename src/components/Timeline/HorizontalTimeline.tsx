import React, { useRef, useState } from 'react';
import type { MatchData, MatchEvent } from '../../types/match';

interface HorizontalTimelineProps {
  match: MatchData;
  currentMinute: number;
  maxMinute: number;
  onSeek: (minute: number) => void;
}

export const HorizontalTimeline: React.FC<HorizontalTimelineProps> = ({
  match,
  currentMinute,
  maxMinute,
  onSeek,
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  const [hoverEvent, setHoverEvent] = useState<MatchEvent | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons > 0) {
      updateFromPointer(e);
    }
  };

  const updateFromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!barRef.current) return;
    const rect = barRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newMinute = Math.round(ratio * maxMinute);
    onSeek(newMinute);
  };

  const currentPct = (currentMinute / maxMinute) * 100;

  // Major minute tick markers
  const ticks = [0, 15, 30, 45, 60, 75, 90];
  if (maxMinute > 90) {
    ticks.push(105, 120);
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-0.5 px-4 select-none">
      {/* Event Tooltip on Hover */}
      <div className="h-4 flex items-center justify-center">
        {hoverEvent && (
          <div className="flex items-center gap-1.5 bg-slate-900/95 border border-white/20 text-white text-[11px] px-2.5 py-0.5 rounded-full shadow-lg backdrop-blur-md animate-fade-in -translate-y-1">
            <span>
              {hoverEvent.type === 'goal'
                ? '⚽ GOAL'
                : hoverEvent.type === 'yellow_card'
                ? '🟨 YELLOW'
                : hoverEvent.type === 'red_card'
                ? '🟥 RED CARD'
                : '⭐ EVENT'}
            </span>
            <span className="font-bold">{hoverEvent.minute}'</span>
            <span>{hoverEvent.player}</span>
            <span className="text-white/60">({hoverEvent.team === 'home' ? match.home.code : match.away.code})</span>
          </div>
        )}
      </div>

      {/* Main Track Bar */}
      <div
        ref={barRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        className="relative h-7 sm:h-6 flex items-center cursor-pointer group touch-none"
      >
        {/* Background Track */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden relative backdrop-blur-xs">
          {/* Progress Filled Track */}
          <div
            className="h-full transition-all duration-75 rounded-full"
            style={{
              width: `${currentPct}%`,
              background: `linear-gradient(90deg, ${match.home.color}90 0%, #FFFFFF 100%)`,
            }}
          />
        </div>

        {/* Half-Time Divider Notch (at 45 min) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3.5 bg-white/40 pointer-events-none"
          style={{ left: `${(45 / maxMinute) * 100}%` }}
        />

        {/* Event Pins on Timeline */}
        {match.events.map((ev, idx) => {
          const evPct = (ev.minute / maxMinute) * 100;
          const isHome = ev.team === 'home';
          const isGoal = ev.type === 'goal';

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoverEvent(ev)}
              onMouseLeave={() => setHoverEvent(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSeek(ev.minute);
              }}
              className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 flex items-center justify-center transition-transform hover:scale-130 cursor-pointer ${
                isGoal ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'
              }`}
              style={{ left: `${evPct}%` }}
            >
              {isGoal ? (
                <div
                  className="w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center shadow-lg text-[9px]"
                  style={{
                    backgroundColor: isHome ? match.home.color : match.away.color,
                  }}
                >
                  ⚽
                </div>
              ) : (
                <div
                  className="w-2 h-2 rounded-full border border-white/60 shadow-sm"
                  style={{
                    backgroundColor: isHome ? match.home.color : match.away.color,
                  }}
                />
              )}
            </div>
          );
        })}

        {/* Draggable Playhead Scrubber */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,1)] ring-2 ring-white/40 cursor-grab active:cursor-grabbing z-30 transition-transform group-hover:scale-120 flex items-center justify-center"
          style={{ left: `${currentPct}%` }}
        >
          <div className="w-1 h-1 rounded-full bg-[#020308]" />
        </div>
      </div>

      {/* Time Labels / Ticks */}
      <div className="w-full flex justify-between text-[10px] font-mono tabular-nums text-white/45 px-1 pointer-events-none">
        {ticks.map((t) => (
          <span
            key={t}
            className={`${t === 45 || t === 90 ? 'text-white/75 font-semibold' : ''} ${
              t === 15 || t === 30 || t === 60 || t === 75 || t === 105 ? 'hidden sm:inline' : ''
            }`}
          >
            {t === 45 ? 'HT' : t === 90 ? '90\'' : `${t}'`}
          </span>
        ))}
      </div>
    </div>
  );
};
