import React, { useState } from 'react';
import { Volume2, VolumeX, Download, Maximize, Activity } from 'lucide-react';
import { soundManager } from '../utils/sound';

interface FooterProps {
  onExportImage: () => void;
  sourceCredit?: string;
}

export const Footer: React.FC<FooterProps> = ({ onExportImage, sourceCredit }) => {
  const [audioEnabled, setAudioEnabled] = useState(false);

  const toggleSound = () => {
    const newState = soundManager.toggle();
    setAudioEnabled(newState);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <footer className="w-full select-none z-20">
      {/* Thin Horizontal Divider Line */}
      <div className="w-full h-[1px] bg-white/10" />

      {/* Footer Content */}
      <div className="w-full px-8 md:px-12 py-3 flex items-center justify-between gap-4 text-xs font-sans text-white/50">
        {/* Left: Minimal live broadcast telemetry badge */}
        <div className="flex items-center gap-2 text-white/50 font-mono text-[11px]">
          <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>3D POSSESSION ENGINE</span>
          {sourceCredit && (
            <>
              <span className="text-white/25">·</span>
              <span className="text-white/60">{sourceCredit}</span>
            </>
          )}
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2">
          {/* Audio Toggle */}
          <button
            onClick={toggleSound}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              audioEnabled
                ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
                : 'border-white/10 text-white/40 hover:text-white hover:border-white/25'
            }`}
            title={audioEnabled ? 'Mute Broadcast Audio' : 'Enable Broadcast Sound SFX'}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Export / Snapshot */}
          <button
            onClick={onExportImage}
            className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 text-white/70 hover:text-white rounded-lg transition-all text-xs cursor-pointer"
            title="Download Broadcast Visualizer Snapshot"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export HD</span>
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/25 text-white/60 hover:text-white rounded-lg transition-all cursor-pointer"
            title="Toggle Fullscreen"
          >
            <Maximize className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
