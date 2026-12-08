import { useState, useEffect, useRef, useCallback } from 'react';
import { PRESET_MATCHES } from './data/matches';
import type { MatchData, PossessionMode, CameraPreset, MatchEvent } from './types/match';
import { getPossessionAtMinute } from './utils/possessionMath';
import { soundManager } from './utils/sound';
import { triggerGoalCelebration } from './utils/confetti';
import { GlowBackdrop } from './components/Pitch3D/GlowBackdrop';
import { PitchCanvas } from './components/Pitch3D/PitchCanvas';
import { Scoreboard } from './components/Scoreboard';
import { VerticalScrubber } from './components/Timeline/VerticalScrubber';
import { HorizontalTimeline } from './components/Timeline/HorizontalTimeline';
import { PlaybackControls } from './components/Timeline/PlaybackControls';
import { MatchSelector } from './components/Controls/MatchSelector';
import { CameraControls } from './components/Controls/CameraControls';
import { CustomDataModal } from './components/Controls/CustomDataModal';
import { Footer } from './components/Footer';

export function App() {
  const [matches, setMatches] = useState<MatchData[]>(PRESET_MATCHES);
  const [selectedMatchId, setSelectedMatchId] = useState<string>(PRESET_MATCHES[0].id);
  const [currentMinute, setCurrentMinute] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [mode, setMode] = useState<PossessionMode>('cumulative');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('broadcast');
  const [parallax, setParallax] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );
  const [waveIntensity, setWaveIntensity] = useState<number>(1.2);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [activeGoalEvent, setActiveGoalEvent] = useState<MatchEvent | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastTimeRef = useRef<number | null>(null);
  const lastIntegerMinuteRef = useRef<number>(1);
  const goalTimeoutRef = useRef<number | null>(null);

  // Active match data
  const currentMatch =
    matches.find((m) => m.id === selectedMatchId) || matches[0];
  const maxMinute =
    currentMatch.timeline[currentMatch.timeline.length - 1]?.minute || 90;

  // Calculate dynamic possession data for current minute
  const possessionData = getPossessionAtMinute(currentMatch, currentMinute, mode);

  const clearGoalBanner = useCallback(() => {
    if (goalTimeoutRef.current !== null) {
      clearTimeout(goalTimeoutRef.current);
      goalTimeoutRef.current = null;
    }
    setActiveGoalEvent(null);
  }, []);

  useEffect(() => {
    return () => {
      if (goalTimeoutRef.current !== null) {
        clearTimeout(goalTimeoutRef.current);
      }
    };
  }, []);

  // Trigger Goal Celebration (Confetti + Sound + Banner)
  const handleGoalEventTrigger = useCallback(
    (ev: MatchEvent) => {
      const scoringTeam = ev.team === 'home' ? currentMatch.home : currentMatch.away;
      triggerGoalCelebration(scoringTeam.color, scoringTeam.secondaryColor);
      soundManager.playGoalFanfare();
      setActiveGoalEvent(ev);

      if (goalTimeoutRef.current) {
        clearTimeout(goalTimeoutRef.current);
      }
      goalTimeoutRef.current = window.setTimeout(() => {
        setActiveGoalEvent(null);
      }, 3500);
    },
    [currentMatch]
  );

  // Check for goal events when minute increments
  useEffect(() => {
    const intMin = Math.floor(currentMinute);
    if (intMin !== lastIntegerMinuteRef.current) {
      lastIntegerMinuteRef.current = intMin;
      const goalsAtMin = currentMatch.events.filter(
        (e) => e.minute === intMin && e.type === 'goal'
      );
      if (goalsAtMin.length > 0) {
        handleGoalEventTrigger(goalsAtMin[0]);
      }
      if (intMin === 45 || intMin === 90) {
        soundManager.playWhistle();
      }
    }
  }, [currentMinute, currentMatch, handleGoalEventTrigger]);

  // Smooth animation playback loop
  useEffect(() => {
    let animationFrameId: number;

    const tick = (time: number) => {
      if (lastTimeRef.current !== null && isPlaying) {
        const deltaSeconds = (time - lastTimeRef.current) / 1000;
        // 1 minute per 1.2 seconds at 1x speed
        const minutesPerSecond = (1 / 1.2) * playbackSpeed;

        setCurrentMinute((prev) => {
          const next = prev + deltaSeconds * minutesPerSecond;
          if (next >= maxMinute) {
            setIsPlaying(false);
            return maxMinute;
          }
          return next;
        });
      }
      lastTimeRef.current = time;
      if (isPlaying) {
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    if (isPlaying) {
      lastTimeRef.current = null;
      animationFrameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, playbackSpeed, maxMinute]);

  const handleTogglePlay = useCallback(() => {
    if (!isPlaying && currentMinute >= maxMinute) {
      setCurrentMinute(0);
    }
    setIsPlaying((prev) => !prev);
    soundManager.playBlip(600, 0.03);
  }, [isPlaying, currentMinute, maxMinute]);

  const handleStep = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      setCurrentMinute((prev) =>
        Math.max(0, Math.min(maxMinute, Math.floor(prev) + delta))
      );
      soundManager.playBlip(500, 0.03);
    },
    [maxMinute]
  );

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentMinute(0);
    soundManager.playBlip(400, 0.04);
  }, []);

  const handleSeek = useCallback(
    (min: number) => {
      const targetMin = Math.max(0, Math.min(maxMinute, min));
      setCurrentMinute(targetMin);
      soundManager.playBlip(550, 0.02);

      // If clicked right on a goal minute, trigger celebration
      const goalsAtMin = currentMatch.events.filter(
        (e) => e.minute === Math.round(targetMin) && e.type === 'goal'
      );
      if (goalsAtMin.length > 0) {
        handleGoalEventTrigger(goalsAtMin[0]);
      }
    },
    [maxMinute, currentMatch, handleGoalEventTrigger]
  );

  // Keyboard playback controls (Space = play/pause, Left/Right = step minute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || isCustomModalOpen) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleStep, isCustomModalOpen]);

  const handleLoadStatsBombMatch = useCallback((sbMatch: MatchData) => {
    clearGoalBanner();
    setMatches((prev) => {
      const exists = prev.some((m) => m.id === sbMatch.id);
      return exists ? prev : [sbMatch, ...prev];
    });
    setSelectedMatchId(sbMatch.id);
    setCurrentMinute(1);
    setIsPlaying(false);
  }, [clearGoalBanner]);

  const handleImportCustom = useCallback((customMatch: MatchData) => {
    clearGoalBanner();
    setMatches((prev) => [customMatch, ...prev]);
    setSelectedMatchId(customMatch.id);
    setCurrentMinute(0);
    setIsPlaying(false);
  }, [clearGoalBanner]);

  // Export clean broadcast screenshot
  const handleExportImage = async () => {
    try {
      const { toPng } = await import('html-to-image');
      if (!containerRef.current) return;
      const dataUrl = await toPng(containerRef.current, {
        quality: 0.98,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `${currentMatch.home.code}-vs-${currentMatch.away.code}-min${Math.floor(
        currentMinute
      )}-possession.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-[100dvh] bg-[#020308] text-white flex flex-col justify-between overflow-hidden select-none font-sans"
    >
      {/* Dynamic Glowing Radial Background */}
      <GlowBackdrop
        homeColor={currentMatch.home.color}
        awayColor={currentMatch.away.color}
        homePossessionPct={possessionData.homePct}
      />

      {/* Goal Celebration Broadcast Banner */}
      {activeGoalEvent && (
        <div className="absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 apple-glass-heavy px-5 py-2.5 rounded-full animate-materialize pointer-events-none max-w-[90vw]">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor:
                activeGoalEvent.team === 'home'
                  ? currentMatch.home.color
                  : currentMatch.away.color,
            }}
          />
          <div className="flex flex-col text-left min-w-0">
            <span className="text-[10px] font-mono font-semibold tracking-[0.14em] text-amber-300 uppercase tabular-nums">
              GOAL · {activeGoalEvent.minute}'
            </span>
            <span className="text-xs sm:text-sm font-semibold text-white truncate">
              {activeGoalEvent.player} (
              {activeGoalEvent.team === 'home'
                ? currentMatch.home.code
                : currentMatch.away.code}
              )
            </span>
          </div>
        </div>
      )}

      {/* Top Header Row: Match Selector & Camera Presets */}
      <header className="relative w-full px-4 sm:px-8 md:px-12 pt-[max(0.75rem,env(safe-area-inset-top))] flex flex-wrap items-center justify-between gap-2 z-30 pointer-events-auto">
        <div className="flex items-center min-w-0">
          <MatchSelector
            matches={matches}
            selectedMatchId={selectedMatchId}
            onSelectMatch={(id) => {
              clearGoalBanner();
              setSelectedMatchId(id);
              setCurrentMinute(1);
              setIsPlaying(false);
            }}
            onLoadStatsBombMatch={handleLoadStatsBombMatch}
            onOpenCustomModal={() => setIsCustomModalOpen(true)}
          />
        </div>

        <div className="flex items-center">
          <CameraControls
            preset={cameraPreset}
            onPresetChange={setCameraPreset}
            parallax={parallax}
            onToggleParallax={() => setParallax(!parallax)}
          />
        </div>
      </header>

      {/* Match Scoreboard & Minute Header */}
      <Scoreboard
        home={currentMatch.home}
        away={currentMatch.away}
        score={possessionData.score}
        minute={currentMinute}
        period={possessionData.period}
        homePct={possessionData.homePct}
        awayPct={possessionData.awayPct}
      />

      {/* 3D Pitch Centerpiece Area */}
      <main className="absolute inset-0 z-0 flex items-center justify-center pointer-events-auto">
        <PitchCanvas
          homeColor={currentMatch.home.color}
          awayColor={currentMatch.away.color}
          possessionPct={possessionData.homePct}
          isPlaying={isPlaying}
          cameraPreset={cameraPreset}
          enableParallax={parallax}
          waveIntensity={waveIntensity}
        />
      </main>

      {/* Bottom Area: Controls & Timeline */}
      <div className="relative z-20 w-full flex flex-col gap-2 pb-1 pointer-events-none">
        <div className="w-full px-4 sm:px-8 md:px-12 flex items-end justify-between gap-3">
          {/* Bottom-Left: Vertical Scrubber (desktop/tablet) */}
          <div className="pointer-events-auto hidden md:flex flex-col items-center">
            <VerticalScrubber
              currentMinute={currentMinute}
              maxMinute={maxMinute}
              onChange={handleSeek}
            />
          </div>

          {/* Center Playback Controls */}
          <div className="pointer-events-auto mx-auto w-full sm:w-auto flex justify-center pb-0.5">
            <PlaybackControls
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              onStep={handleStep}
              onReset={handleReset}
              playbackSpeed={playbackSpeed}
              onSpeedChange={setPlaybackSpeed}
              mode={mode}
              onModeChange={setMode}
              waveIntensity={waveIntensity}
              onWaveIntensityChange={setWaveIntensity}
            />
          </div>

          {/* Right Spacer for symmetry */}
          <div className="w-8 hidden md:block" />
        </div>

        {/* Horizontal Broadcast Timeline Scrubber */}
        <div className="pointer-events-auto w-full">
          <HorizontalTimeline
            match={currentMatch}
            currentMinute={currentMinute}
            maxMinute={maxMinute}
            onSeek={handleSeek}
          />
        </div>
      </div>

      {/* Footer */}
      <Footer onExportImage={handleExportImage} sourceCredit={currentMatch.sourceCredit} />

      {/* Custom Match Import Modal */}
      <CustomDataModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        onImport={handleImportCustom}
      />
    </div>
  );
}

export default App;
