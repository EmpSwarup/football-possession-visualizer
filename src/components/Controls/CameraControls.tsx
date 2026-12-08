import React from 'react';
import { Video, Eye, Compass, Camera } from 'lucide-react';
import type { CameraPreset } from '../../types/match';

interface CameraControlsProps {
  preset: CameraPreset;
  onPresetChange: (p: CameraPreset) => void;
  parallax: boolean;
  onToggleParallax: () => void;
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  preset,
  onPresetChange,
  parallax,
  onToggleParallax,
}) => {
  const options: { id: CameraPreset; label: string; icon: React.ReactNode }[] = [
    { id: 'broadcast', label: 'Broadcast 3D', icon: <Video className="w-3.5 h-3.5" /> },
    { id: 'tactical', label: 'Top-Down 2D', icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'sideline', label: 'Sideline', icon: <Camera className="w-3.5 h-3.5" /> },
    { id: 'cinematic', label: 'Free Orbit', icon: <Compass className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      role="group"
      aria-label="Camera presets"
      className="flex items-center gap-1 apple-glass p-1 rounded-full max-w-full"
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onPresetChange(opt.id)}
          aria-pressed={preset === opt.id}
          title={opt.label}
          className={`apple-press flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-full text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
            preset === opt.id
              ? 'bg-white text-slate-950 font-semibold shadow-sm'
              : 'text-white/65 hover:text-white hover:bg-white/10'
          }`}
        >
          {opt.icon}
          <span className="hidden lg:inline">{opt.label}</span>
        </button>
      ))}

      <button
        onClick={onToggleParallax}
        aria-pressed={parallax}
        className={`apple-press hidden md:inline-flex items-center px-2.5 py-1 text-[11px] font-mono rounded-full border cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
          parallax
            ? 'border-cyan-400/40 text-cyan-200 bg-cyan-500/15'
            : 'border-white/15 text-white/55 hover:text-white hover:bg-white/10'
        }`}
        title="Toggle Mouse Parallax"
      >
        Parallax {parallax ? 'ON' : 'OFF'}
      </button>
    </div>
  );
};
