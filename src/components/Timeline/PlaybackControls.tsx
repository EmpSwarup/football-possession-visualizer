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
    <div className="apple-glass rounded-2xl md:rounded-full px-3.5 py-2.5 md:px-5 md:py-2 flex flex-col md:flex-row items-center justify-center gap-2.5 md:gap-4 w-full max-w-md md:max-w-none md:w-auto z-20">
      {/* Row 1 (Mobile) / Left Group (Desktop): Transport */}
      <div className="flex items-center justify-center gap-2.5 sm:gap-3">
        <button
          onClick={onReset}
          aria-label="Reset to kickoff"
          className="apple-press p-2 text-white/65 hover:text-white hover:bg-white/10 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
          title="Reset to 0'"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          onClick={() => onStep(-1)}
          aria-label="Previous minute"
          className="apple-press p-2 text-white/75 hover:text-white hover:bg-white/10 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
          title="Previous Minute (Left Arrow)"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause match' : 'Play match'}
          className="apple-press w-10 h-10 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-[0_6px_20px_rgba(255,255,255,0.28)] hover:bg-white/95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
        >
          {isPlaying ? (
            <Pause className="w-4.5 h-4.5 fill-slate-950" />
          ) : (
            <Play className="w-4.5 h-4.5 fill-slate-950 ml-0.5" />
          )}
        </button>

        <button
          onClick={() => onStep(1)}
          aria-label="Next minute"
          className="apple-press p-2 text-white/75 hover:text-white hover:bg-white/10 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
          title="Next Minute (Right Arrow)"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Desktop Divider */}
      <div className="hidden md:block w-[1px] h-5 bg-white/15" />

      {/* Row 2 (Mobile) / Right Group (Desktop): Speed & Mode */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 w-full md:w-auto">
        {/* Speed Selector */}
        <div
          role="group"
          aria-label="Playback speed"
          className="flex items-center gap-0.5 bg-white/5 rounded-full p-0.5 border border-white/10"
        >
          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              aria-pressed={playbackSpeed === s}
              className={`apple-press px-2 py-1 text-[11px] font-mono tabular-nums rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                playbackSpeed === s
                  ? 'bg-white text-slate-950 font-semibold shadow-xs'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Desktop Divider */}
        <div className="hidden md:block w-[1px] h-5 bg-white/15" />

        {/* Mode Selector */}
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-white/45 shrink-0" />
          <select
            aria-label="Possession calculation mode"
            value={mode}
            onChange={(e) => onModeChange(e.target.value as PossessionMode)}
            className="bg-white/10 border border-white/15 text-white text-xs rounded-full px-3 py-1.5 md:py-1 font-sans focus:outline-none focus:border-cyan-400 cursor-pointer"
          >
            <option value="cumulative" className="bg-slate-950">Timeline Scrub</option>
            <option value="rolling5" className="bg-slate-950">Rolling 5m</option>
            <option value="rolling15" className="bg-slate-950">Rolling 15m</option>
            <option value="fullMatch" className="bg-slate-950">Full Match</option>
          </select>
        </div>

        {/* Wave Intensity (Desktop) */}
        <div className="hidden xl:flex items-center gap-2 pl-1 text-xs text-white/65">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          <span className="text-[11px] font-medium">Wave</span>
          <input
            type="range"
            aria-label="Wave edge intensity"
            min="0"
            max="2"
            step="0.1"
            value={waveIntensity}
            onChange={(e) => onWaveIntensityChange(parseFloat(e.target.value))}
            className="w-16 accent-white cursor-pointer h-1 bg-white/20 rounded-full"
            title="Adjust wave edge intensity"
          />
        </div>
      </div>
    </div>
  );
};
