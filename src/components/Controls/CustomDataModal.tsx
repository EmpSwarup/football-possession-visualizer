import React, { useState } from 'react';
import { X, Check, Code, AlertCircle, RefreshCw } from 'lucide-react';
import type { MatchData } from '../../types/match';

interface CustomDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (customMatch: MatchData) => void;
}

const sampleTemplate = {
  id: 'custom-match-1',
  title: 'Brazil vs Germany',
  competition: 'FIFA World Cup Semi-Final',
  date: '2014-07-08',
  home: {
    code: 'BRA',
    name: 'Brazil',
    flagEmoji: '🇧🇷',
    color: '#FFDF00',
    secondaryColor: '#009C3B',
  },
  away: {
    code: 'GER',
    name: 'Germany',
    flagEmoji: '🇩🇪',
    color: '#FFFFFF',
    secondaryColor: '#000000',
  },
  finalScore: [1, 7],
  timeline: [
    { minute: 0, homePossessionPct: 50, awayPossessionPct: 50, period: '1ST HALF', score: [0, 0] },
    { minute: 11, homePossessionPct: 48, awayPossessionPct: 52, period: '1ST HALF', score: [0, 1] },
    { minute: 23, homePossessionPct: 42, awayPossessionPct: 58, period: '1ST HALF', score: [0, 2] },
    { minute: 24, homePossessionPct: 39, awayPossessionPct: 61, period: '1ST HALF', score: [0, 3] },
    { minute: 26, homePossessionPct: 35, awayPossessionPct: 65, period: '1ST HALF', score: [0, 4] },
    { minute: 29, homePossessionPct: 32, awayPossessionPct: 68, period: '1ST HALF', score: [0, 5] },
    { minute: 45, homePossessionPct: 36, awayPossessionPct: 64, period: 'HT', score: [0, 5] },
    { minute: 69, homePossessionPct: 44, awayPossessionPct: 56, period: '2ND HALF', score: [0, 6] },
    { minute: 79, homePossessionPct: 46, awayPossessionPct: 54, period: '2ND HALF', score: [0, 7] },
    { minute: 90, homePossessionPct: 52, awayPossessionPct: 48, period: 'FT', score: [1, 7] },
  ],
  events: [
    { minute: 11, team: 'away', type: 'goal', player: 'T. Müller', score: [0, 1] },
    { minute: 23, team: 'away', type: 'goal', player: 'M. Klose', score: [0, 2] },
    { minute: 24, team: 'away', type: 'goal', player: 'T. Kroos', score: [0, 3] },
    { minute: 26, team: 'away', type: 'goal', player: 'T. Kroos', score: [0, 4] },
    { minute: 29, team: 'away', type: 'goal', player: 'S. Khedira', score: [0, 5] },
    { minute: 69, team: 'away', type: 'goal', player: 'A. Schürrle', score: [0, 6] },
    { minute: 79, team: 'away', type: 'goal', player: 'A. Schürrle', score: [0, 7] },
    { minute: 90, team: 'home', type: 'goal', player: 'Oscar', score: [1, 7] },
  ],
  sourceCredit: 'Custom Data Ingestion',
};

export const CustomDataModal: React.FC<CustomDataModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [jsonText, setJsonText] = useState(JSON.stringify(sampleTemplate, null, 2));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleValidateAndImport = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed.home || !parsed.away || !parsed.home.color || !parsed.away.color) {
        throw new Error("Missing 'home' or 'away' team configuration with hex color.");
      }
      if (!Array.isArray(parsed.timeline) || parsed.timeline.length === 0) {
        throw new Error("Timeline must be an array of possession points.");
      }

      // Validate and sort timeline entries by minute
      const sortedTimeline = [...parsed.timeline].map((pt, idx) => {
        if (!pt || typeof pt !== 'object') {
          throw new Error(`Timeline entry #${idx + 1} must be an object.`);
        }
        const minute = Number(pt.minute);
        if (typeof pt.minute !== 'number' || !Number.isFinite(minute) || minute < 0) {
          throw new Error(`Timeline entry #${idx + 1} must have a valid non-negative 'minute'.`);
        }
        const rawHomePct = pt.homePossessionPct ?? 50;
        if (typeof rawHomePct !== 'number' || !Number.isFinite(rawHomePct)) {
          throw new Error(`Timeline entry at minute ${minute} has an invalid 'homePossessionPct'.`);
        }
        return {
          ...pt,
          minute,
          homePossessionPct: Math.max(0, Math.min(100, rawHomePct)),
        };
      }).sort((a, b) => a.minute - b.minute);

      // Fill in gaps if sparse timeline was provided
      const rawMax = Math.floor(sortedTimeline[sortedTimeline.length - 1].minute);
      const maxMinute = Math.max(1, Math.min(150, rawMax || 90));
      const fullTimeline = [];
      let lastPoint = sortedTimeline[0];
      let tIdx = 0;

      for (let m = 0; m <= maxMinute; m++) {
        while (
          tIdx < sortedTimeline.length - 1 &&
          sortedTimeline[tIdx + 1].minute <= m
        ) {
          tIdx++;
          lastPoint = sortedTimeline[tIdx];
        }
        const homePct = Math.round(lastPoint.homePossessionPct * 10) / 10;
        fullTimeline.push({
          minute: m,
          homePossessionPct: homePct,
          awayPossessionPct: Math.round((100 - homePct) * 10) / 10,
          period: lastPoint.period ?? (m < 45 ? '1ST HALF' : m === 45 ? 'HT' : '2ND HALF'),
          score: lastPoint.score ?? [0, 0],
        });
      }

      const validatedMatch: MatchData = {
        id: parsed.id || `custom-${Date.now()}`,
        title: parsed.title || `${parsed.home.code} vs ${parsed.away.code}`,
        competition: parsed.competition || 'Custom Exhibition',
        date: parsed.date || new Date().toISOString().split('T')[0],
        home: parsed.home,
        away: parsed.away,
        finalScore: parsed.finalScore || lastPoint.score || [0, 0],
        timeline: fullTimeline,
        events: parsed.events || [],
        sourceCredit: parsed.sourceCredit || 'Custom Imported Match',
      };

      onImport(validatedMatch);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid JSON format.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-950 border border-white/20 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Code className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white">Import Custom Match JSON</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-3">
          <p className="text-xs text-white/60">
            Paste match metadata and possession time-series data below. You can customize team names, hex colors, minute-by-minute possession, and key match events.
          </p>

          {errorMsg && (
            <div className="flex items-center gap-2 bg-red-950/60 border border-red-500/40 text-red-300 text-xs px-3.5 py-2 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="relative">
            <textarea
              rows={15}
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setErrorMsg(null);
              }}
              className="w-full bg-slate-900/90 border border-white/15 rounded-xl p-4 font-mono text-xs text-cyan-100/90 focus:outline-none focus:border-cyan-400 leading-relaxed resize-none selection:bg-cyan-500/30"
              spellCheck={false}
            />
            <button
              onClick={() => setJsonText(JSON.stringify(sampleTemplate, null, 2))}
              className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white/70 hover:text-white text-[11px] px-2.5 py-1 rounded-lg backdrop-blur-sm transition-all cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Reset Template
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-slate-900/40">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleValidateAndImport}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs px-5 py-2 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Load Match Visualizer
          </button>
        </div>
      </div>
    </div>
  );
};
