import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { MatchData } from '../../types/match';
import {
  fetchCompetitions,
  fetchCompetitionMatches,
  fetchStatsBombMatchData,
  type StatsBombCompetition,
  type StatsBombMatchSummary,
} from '../../utils/statsbomb';
import {
  ChevronDown,
  Trophy,
  PlusCircle,
  Check,
  Database,
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

interface MatchSelectorProps {
  matches: MatchData[];
  selectedMatchId: string;
  onSelectMatch: (matchId: string) => void;
  onLoadStatsBombMatch: (match: MatchData) => void;
  onOpenCustomModal: () => void;
}

type SelectorTab = 'statsbomb' | 'saved';

export const MatchSelector: React.FC<MatchSelectorProps> = ({
  matches,
  selectedMatchId,
  onSelectMatch,
  onLoadStatsBombMatch,
  onOpenCustomModal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SelectorTab>('statsbomb');

  // StatsBomb browser state
  const [competitions, setCompetitions] = useState<StatsBombCompetition[]>([]);
  const [selectedCompKey, setSelectedCompKey] = useState<string>('');
  const [sbMatches, setSbMatches] = useState<StatsBombMatchSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingComps, setLoadingComps] = useState(false);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [loadingMatchId, setLoadingMatchId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const currentMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Load matches for a given "compId:seasonId" key
  const loadMatchesForKey = async (key: string) => {
    const [compIdStr, seasonIdStr] = key.split(':');
    const compId = Number(compIdStr);
    const seasonId = Number(seasonIdStr);
    if (!Number.isFinite(compId) || !Number.isFinite(seasonId)) return;

    const reqId = ++requestIdRef.current;
    setLoadingMatches(true);
    setErrorMsg(null);
    try {
      const list = await fetchCompetitionMatches(compId, seasonId);
      if (reqId !== requestIdRef.current) return;
      setSbMatches(list);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setErrorMsg(err instanceof Error ? err.message : 'Could not load matches.');
      setSbMatches([]);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoadingMatches(false);
      }
    }
  };

  // Load competitions list when opening the StatsBomb browser
  const loadCompetitions = async () => {
    setLoadingComps(true);
    setErrorMsg(null);
    try {
      const list = await fetchCompetitions();
      setCompetitions(list);
      if (list.length > 0) {
        const wc22 = list.find((c) => c.competition_id === 43 && c.season_id === 106);
        const initial = wc22 || list[0];
        const initialKey = `${initial.competition_id}:${initial.season_id}`;
        setSelectedCompKey(initialKey);
        await loadMatchesForKey(initialKey);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load StatsBomb competitions.');
    } finally {
      setLoadingComps(false);
    }
  };

  const handleToggleOpen = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen && activeTab === 'statsbomb' && competitions.length === 0 && !loadingComps) {
      void loadCompetitions();
    }
  };

  const filteredSbMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sbMatches;
    return sbMatches.filter((m) => {
      const text = `${m.home_team.home_team_name} ${m.away_team.away_team_name} ${m.competition_stage?.name || ''} ${m.match_date}`.toLowerCase();
      return text.includes(q);
    });
  }, [sbMatches, searchQuery]);

  const handleSelectStatsBombMatch = async (summary: StatsBombMatchSummary) => {
    setLoadingMatchId(summary.match_id);
    setErrorMsg(null);
    try {
      const matchData = await fetchStatsBombMatchData(summary);
      onLoadStatsBombMatch(matchData);
      setIsOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load match events.');
    } finally {
      setLoadingMatchId(null);
    }
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={handleToggleOpen}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className="apple-press apple-glass flex items-center gap-2 text-white px-3 sm:px-3.5 py-1.5 rounded-full text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-400 max-w-[calc(100vw-2rem)]"
      >
        <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span className="font-semibold text-white/95 truncate max-w-[130px] sm:max-w-[210px]">
          {currentMatch.title}
        </span>
        <span className="text-white/55 font-mono tabular-nums text-[11px] shrink-0">
          {currentMatch.finalScore[0]}-{currentMatch.finalScore[1]}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-white/60 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div
            role="dialog"
            aria-label="Select match"
            className="apple-glass-heavy animate-materialize origin-top-left absolute top-full mt-2 left-0 w-[min(calc(100vw-2rem),380px)] rounded-2xl p-2.5 z-50 flex flex-col gap-2"
          >
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
              <button
                onClick={() => {
                  setActiveTab('statsbomb');
                  if (competitions.length === 0 && !loadingComps) {
                    void loadCompetitions();
                  }
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'statsbomb'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Real Matches</span>
              </button>
              <button
                onClick={() => setActiveTab('saved')}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'saved'
                    ? 'bg-white/15 text-white border border-white/15'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Loaded ({matches.length})</span>
              </button>
            </div>

            {activeTab === 'statsbomb' ? (
              <div className="flex flex-col gap-2">
                {/* Competition Selector */}
                <select
                  aria-label="Select competition"
                  value={selectedCompKey}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setSelectedCompKey(nextKey);
                    setSearchQuery('');
                    void loadMatchesForKey(nextKey);
                  }}
                  disabled={loadingComps || competitions.length === 0}
                  className="w-full bg-slate-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer disabled:opacity-50"
                >
                  {loadingComps ? (
                    <option value="">Loading competitions...</option>
                  ) : (
                    competitions.map((c) => {
                      const key = `${c.competition_id}:${c.season_id}`;
                      return (
                        <option key={key} value={key} className="bg-slate-950 text-white">
                          {c.competition_name} · {c.season_name}
                          {c.competition_gender === 'female' ? ' (Women)' : ''}
                        </option>
                      );
                    })
                  )}
                </select>

                {/* Search Input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by team, stage, or date..."
                    className="w-full bg-slate-900/90 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Error State */}
                {errorMsg && (
                  <div className="flex items-center justify-between gap-2 bg-red-950/60 border border-red-500/40 text-red-200 text-xs px-3 py-2 rounded-xl">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                      <span className="truncate">{errorMsg}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (competitions.length === 0) void loadCompetitions();
                        else if (selectedCompKey) void loadMatchesForKey(selectedCompKey);
                      }}
                      className="flex items-center gap-1 text-[11px] font-semibold text-white hover:text-cyan-300 shrink-0 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry
                    </button>
                  </div>
                )}

                {/* Match List */}
                <div className="apple-scroll max-h-60 sm:max-h-64 overflow-y-auto flex flex-col gap-1 pr-0.5">
                  {loadingComps || loadingMatches ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-xs text-white/60">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                      <span>Loading StatsBomb matches...</span>
                    </div>
                  ) : filteredSbMatches.length === 0 ? (
                    <div className="py-6 text-center text-xs text-white/50">
                      No matches match "{searchQuery}".
                    </div>
                  ) : (
                    filteredSbMatches.map((m) => {
                      const isSelected = selectedMatchId === `sb-${m.match_id}`;
                      const isLoadingThis = loadingMatchId === m.match_id;
                      return (
                        <button
                          key={m.match_id}
                          disabled={loadingMatchId !== null}
                          onClick={() => handleSelectStatsBombMatch(m)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all cursor-pointer disabled:opacity-60 ${
                            isSelected
                              ? 'bg-cyan-500/15 border border-cyan-400/30 text-white'
                              : 'text-white/80 hover:bg-white/10 hover:text-white border border-transparent'
                          }`}
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-semibold truncate">
                              {m.home_team.home_team_name} vs {m.away_team.away_team_name}
                            </span>
                            <span className="text-[11px] text-white/50 truncate">
                              {m.competition_stage?.name || 'Match'} · {m.match_date}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono font-bold tabular-nums">
                              {m.home_score} - {m.away_score}
                            </span>
                            {isLoadingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                            ) : isSelected ? (
                              <Check className="w-3.5 h-3.5 text-cyan-400" />
                            ) : null}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="px-1 text-[10px] text-white/40 flex items-center justify-between">
                  <span>Source: StatsBomb Open Data</span>
                  <span className="font-mono tabular-nums">{filteredSbMatches.length} matches</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1 max-h-72 overflow-y-auto pr-0.5">
                {matches.map((m) => {
                  const isSelected = m.id === selectedMatchId;
                  const isReal = m.id.startsWith('sb-');
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        onSelectMatch(m.id);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white/15 text-white font-medium'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold truncate">{m.title}</span>
                          {isReal && (
                            <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 shrink-0">
                              Real
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-white/50 truncate">{m.competition}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-mono font-bold tabular-nums">
                          {m.finalScore[0]} - {m.finalScore[1]}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                      </div>
                    </button>
                  );
                })}

                <div className="h-[1px] bg-white/10 my-1" />

                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenCustomModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-cyan-300 hover:bg-cyan-950/40 border border-cyan-500/20 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Import Custom Match JSON...</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
