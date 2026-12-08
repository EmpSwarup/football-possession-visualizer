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
      <div className="w-full px-4 sm:px-8 md:px-12 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 text-xs font-sans text-white/55">
        {/* Left: Minimal live broadcast telemetry badge */}
        <div className="flex items-center gap-2 text-white/50 font-mono text-[11px] min-w-0">
          <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="hidden sm:inline shrink-0">3D POSSESSION ENGINE</span>
          {sourceCredit && (
            <>
              <span className="hidden sm:inline text-white/25">·</span>
              <span className="text-white/65 truncate">{sourceCredit}</span>
            </>
          )}
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Audio Toggle */}
          <button
            onClick={toggleSound}
            aria-label={audioEnabled ? 'Mute sound' : 'Enable sound'}
            className={`apple-press p-2 sm:p-1.5 rounded-lg border cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              audioEnabled
                ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                : 'border-white/15 text-white/55 hover:text-white hover:border-white/30'
            }`}
            title={audioEnabled ? 'Mute Broadcast Audio' : 'Enable Broadcast Sound SFX'}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Export / Snapshot */}
          <button
            onClick={onExportImage}
            aria-label="Export HD snapshot"
            className="apple-press flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-1 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 text-white/75 hover:text-white rounded-lg text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
            title="Download Broadcast Visualizer Snapshot"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export HD</span>
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="apple-press p-2 sm:p-1.5 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 text-white/65 hover:text-white rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400"
            title="Toggle Fullscreen"
          >
            <Maximize className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
