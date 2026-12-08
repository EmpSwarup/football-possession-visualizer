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
    <div className="flex items-center gap-1.5 bg-slate-950/80 border border-white/10 p-1 rounded-full backdrop-blur-md">
      {options.map((opt) => (
        <button
          key={opt.id}
          onClick={() => onPresetChange(opt.id)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans transition-all cursor-pointer ${
            preset === opt.id
              ? 'bg-white text-black font-semibold shadow-xs'
              : 'text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          {opt.icon}
          <span className="hidden sm:inline">{opt.label}</span>
        </button>
      ))}

      <button
        onClick={onToggleParallax}
        className={`px-2.5 py-1 text-[11px] font-mono rounded-full border transition-all cursor-pointer ${
          parallax
            ? 'border-cyan-400/40 text-cyan-300 bg-cyan-950/40'
            : 'border-white/10 text-white/40 hover:text-white'
        }`}
        title="Toggle Mouse Parallax"
      >
        Parallax {parallax ? 'ON' : 'OFF'}
      </button>
    </div>
  );
};
