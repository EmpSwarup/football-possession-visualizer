import React, { useRef } from 'react';

interface VerticalScrubberProps {
  currentMinute: number;
  maxMinute: number;
  onChange: (minute: number) => void;
}

export const VerticalScrubber: React.FC<VerticalScrubberProps> = ({
  currentMinute,
  maxMinute,
  onChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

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
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    // In vertical reference slider, top is min 0, bottom is max minute (or vice-versa)
    const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const newMinute = Math.round(ratio * maxMinute);
    onChange(newMinute);
  };

  const progressPct = (currentMinute / maxMinute) * 100;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      className="relative w-8 h-36 flex items-center justify-center cursor-pointer group py-2 touch-none"
      title={`Scrub Match Timeline (Minute ${Math.floor(currentMinute)}')`}
    >
      {/* Background Track Line */}
      <div className="w-[1.5px] h-full bg-white/20 relative group-hover:bg-white/40 transition-colors">
        {/* Active Track Highlight */}
        <div
          className="absolute top-0 w-full bg-white/70 shadow-[0_0_8px_rgba(255,255,255,0.8)]"
          style={{ height: `${progressPct}%` }}
        />

        {/* Start / Middle / End Tick Marks */}
        <div className="absolute top-0 -left-1 w-2.5 h-[1.5px] bg-white/40" />
        <div className="absolute top-1/2 -left-1 w-2.5 h-[1.5px] bg-white/30" />
        <div className="absolute bottom-0 -left-1 w-2.5 h-[1.5px] bg-white/40" />

        {/* Draggable Playhead Dot (Matching reference) */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,1)] ring-2 ring-white/30 transition-transform duration-75 group-hover:scale-125 cursor-grab active:cursor-grabbing"
          style={{ top: `${progressPct}%` }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-[#020308] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  );
};
