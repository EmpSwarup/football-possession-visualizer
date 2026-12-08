import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Layers,
  Sparkles,
} from 'lucide-react';
import type { PossessionMode } from '../../types/match';

interface PlaybackControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (delta: number) => void;
  onReset: () => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  mode: PossessionMode;
  onModeChange: (mode: PossessionMode) => void;
  waveIntensity: number;
  onWaveIntensityChange: (val: number) => void;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  onTogglePlay,
  onStep,
  onReset,
  playbackSpeed,
  onSpeedChange,
  mode,
  onModeChange,
  waveIntensity,
  onWaveIntensityChange,
}) => {
  const speeds = [0.5, 1, 2, 5, 10];

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 bg-slate-950/70 border border-white/10 px-5 py-2.5 rounded-full backdrop-blur-md shadow-2xl z-20">
      {/* Reset to Start */}
      <button
        onClick={onReset}
        className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
        title="Reset to 0'"
      >
        <RotateCcw className="w-4 h-4" />
      </button>

      {/* Step Backward 1 min */}
      <button
        onClick={() => onStep(-1)}
        className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
        title="Previous Minute"
      >
        <SkipBack className="w-4 h-4" />
      </button>

      {/* Play / Pause Primary Button */}
      <button
        onClick={onTogglePlay}
        className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.7)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        title={isPlaying ? 'Pause' : 'Play Match Animation'}
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 fill-black" />
        ) : (
          <Play className="w-5 h-5 fill-black ml-0.5" />
        )}
      </button>

      {/* Step Forward 1 min */}
      <button
        onClick={() => onStep(1)}
        className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
        title="Next Minute"
      >
        <SkipForward className="w-4 h-4" />
      </button>

      {/* Vertical Divider */}
      <div className="w-[1px] h-5 bg-white/15" />

      {/* Playback Speed Selector */}
      <div className="flex items-center gap-1 bg-white/5 rounded-full p-0.5 border border-white/5">
        {speeds.map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            className={`px-2 py-0.5 text-xs font-mono rounded-full transition-all cursor-pointer ${
              playbackSpeed === s
                ? 'bg-white text-black font-bold shadow-xs'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {s}x
          </button>
        ))}
      </div>

      {/* Vertical Divider */}
      <div className="w-[1px] h-5 bg-white/15" />

      {/* Mode Selector (Cumulative vs Rolling vs Full Match) */}
      <div className="flex items-center gap-1.5">
        <Layers className="w-3.5 h-3.5 text-white/40" />
        <select
          value={mode}
          onChange={(e) => onModeChange(e.target.value as PossessionMode)}
          className="bg-slate-900 border border-white/15 text-white text-xs rounded-lg px-2.5 py-1 font-sans focus:outline-none focus:border-white/40 cursor-pointer"
        >
          <option value="cumulative">Timeline Scrub (Cumulative)</option>
          <option value="rolling5">Rolling 5-Min Window</option>
          <option value="rolling15">Rolling 15-Min Window</option>
          <option value="fullMatch">Full Match Aggregate</option>
        </select>
      </div>

      {/* Wave / Jagged Edge Slider Popup / Control */}
      <div className="hidden lg:flex items-center gap-2 pl-2 text-xs text-white/60">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-[11px] font-mono">Organic Edge:</span>
        <input
          type="range"
          min="0"
          max="2"
          step="0.1"
          value={waveIntensity}
          onChange={(e) => onWaveIntensityChange(parseFloat(e.target.value))}
          className="w-16 accent-white cursor-pointer h-1 bg-white/20 rounded-lg"
          title="Adjust organic/jagged edge intensity"
        />
      </div>
    </div>
  );
};
