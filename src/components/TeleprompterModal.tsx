import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { UGCAdPack, UGCScript } from '../types';

interface TeleprompterModalProps {
  open: boolean;
  onClose: () => void;
  pack: UGCAdPack;
  script: UGCScript | null;
}

function parseBeatSeconds(timeRange: string): number {
  const parts = timeRange.replace(/[–—]/g, '-').split('-');
  if (parts.length !== 2) return 5;
  const toSec = (s: string) => {
    const cleaned = s.trim();
    if (cleaned.includes(':')) {
      const [m, sec] = cleaned.split(':').map(Number);
      return (m || 0) * 60 + (sec || 0);
    }
    return Number(cleaned) || 0;
  };
  const diff = toSec(parts[1]) - toSec(parts[0]);
  return diff >= 2 && diff <= 20 ? diff : 5;
}

export function TeleprompterModal({ open, onClose, pack, script }: TeleprompterModalProps) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [selectedHookId, setSelectedHookId] = useState<string>('default');

  useEffect(() => {
    if (open) {
      setBeatIndex(0);
      setPlaying(false);
      setSelectedHookId('default');
    }
  }, [open, script?.id]);

  const activeBeats = useMemo(() => {
    if (!script) return [];
    if (selectedHookId === 'default') return script.beats;
    const replacement = pack.hooks.find((h) => h.id === selectedHookId);
    if (!replacement) return script.beats;
    return script.beats.map((b, idx) =>
      idx === 0
        ? {
            ...b,
            spokenLine: replacement.text,
            visualDirection: replacement.visualCue,
            onScreenText: replacement.onScreenText,
          }
        : b,
    );
  }, [script, selectedHookId, pack.hooks]);

  const currentBeat = activeBeats[beatIndex] || activeBeats[0];
  const currentDurationSec = currentBeat ? parseBeatSeconds(currentBeat.timeRange) / speed : 5;

  useEffect(() => {
    if (!open || !playing || !currentBeat) return;
    const timer = window.setTimeout(() => {
      if (beatIndex < activeBeats.length - 1) {
        setBeatIndex((prev) => prev + 1);
      } else {
        setPlaying(false);
      }
    }, currentDurationSec * 1000);
    return () => window.clearTimeout(timer);
  }, [open, playing, beatIndex, activeBeats.length, currentDurationSec, currentBeat]);

  if (!open || !script || !currentBeat) return null;

  const progressPct = activeBeats.length > 0 ? ((beatIndex + 1) / activeBeats.length) * 100 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teleprompter-title"
    >
      <div className="w-full max-w-4xl rounded-lg border border-slate-200 bg-white shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <p className="text-xs text-slate-500">
              {pack.brandName} · {script.platform} · {script.duration}
            </p>
            <h2 id="teleprompter-title" className="font-display text-lg font-semibold text-slate-900 mt-0.5">
              Teleprompter & 9:16 Storyboard: {script.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close teleprompter preview"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Split: 9:16 Phone Preview + Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 items-start">
          {/* 9:16 Frame Preview */}
          <div className="md:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[270px] aspect-[9/16] rounded-[24px] bg-slate-900 border-4 border-slate-800 shadow-lg overflow-hidden flex flex-col justify-between p-4 text-white">
              {/* Background editorial photo if starter pack */}
              {pack.imageUrl && (
                <img
                  src={pack.imageUrl}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-45"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/50" />

              {/* Top Bar Progress */}
              <div className="relative z-10 space-y-2.5">
                <div className="grid grid-cols-6 gap-1">
                  {activeBeats.map((b, i) => (
                    <div
                      key={`${b.stage}-${i}`}
                      className={`h-1 rounded-full transition-colors ${
                        i <= beatIndex ? 'bg-white' : 'bg-white/25'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-white/85 tabular-nums">
                  <span>{currentBeat.stage}</span>
                  <span>{currentBeat.timeRange}</span>
                </div>
              </div>

              {/* Center On-Screen Text Overlay */}
              <div className="relative z-10 my-auto text-center px-2">
                <p className="inline-block rounded bg-white text-slate-950 px-3 py-1.5 text-sm font-display font-semibold leading-snug shadow-sm">
                  {currentBeat.onScreenText}
                </p>
              </div>

              {/* Bottom Spoken Caption + Camera Direction */}
              <div className="relative z-10 space-y-2">
                <p className="text-[13px] font-medium leading-relaxed text-white">
                  “{currentBeat.spokenLine}”
                </p>
                <p className="text-[11px] text-white/75 leading-snug border-t border-white/15 pt-2">
                  Shot cue: {currentBeat.visualDirection}
                </p>
              </div>
            </div>
          </div>

          {/* Right Controls & Hook Swapper */}
          <div className="md:col-span-7 space-y-6">
            {/* Swap Hook Dropdown */}
            <div>
              <label htmlFor="swap-hook-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                Split-test opening hook (Beat 01)
              </label>
              <select
                id="swap-hook-select"
                value={selectedHookId}
                onChange={(e) => {
                  setSelectedHookId(e.target.value);
                  setBeatIndex(0);
                  setPlaying(false);
                }}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="default">Original script hook</option>
                {pack.hooks.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.starred ? '★ ' : ''}[{h.trigger}] {h.text.slice(0, 72)}
                    {h.text.length > 72 ? '…' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Teleprompter Playback Controls */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBeatIndex(0);
                      setPlaying(false);
                    }}
                    aria-label="Restart teleprompter"
                    className="rounded-md border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBeatIndex((i) => Math.max(0, i - 1))}
                    disabled={beatIndex === 0}
                    aria-label="Previous beat"
                    className="rounded-md border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {playing ? (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{beatIndex === activeBeats.length - 1 ? 'Replay beat' : 'Auto-play'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBeatIndex((i) => Math.min(activeBeats.length - 1, i + 1))}
                    disabled={beatIndex === activeBeats.length - 1}
                    aria-label="Next beat"
                    className="rounded-md border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
                  {([0.75, 1, 1.25] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className={`px-2 py-1 font-mono text-[11px] rounded transition-colors cursor-pointer tabular-nums ${
                        speed === s ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${progressPct / 100})` }}
                />
              </div>
            </div>

            {/* Clickable Beat List */}
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg max-h-[290px] overflow-y-auto">
              {activeBeats.map((b, idx) => {
                const isActive = idx === beatIndex;
                return (
                  <button
                    key={`${b.stage}-${idx}`}
                    type="button"
                    onClick={() => {
                      setBeatIndex(idx);
                      setPlaying(false);
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isActive ? 'bg-blue-50/60' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className={`font-medium ${isActive ? 'text-blue-800' : 'text-slate-900'}`}>
                        {b.stage}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {b.timeRange}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                      “{b.spokenLine}”
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
