import { FormEvent, useState } from 'react';
import { Loader2, Plus, Sparkles, Star, Trash2 } from 'lucide-react';
import { HookTrigger, Platform, UGCAdPack, UGCHook } from '../types';
import { CopyButton } from './CopyButton';

interface HookLabViewProps {
  pack: UGCAdPack;
  onAddHooks: (packId: string, newHooks: UGCHook[]) => void;
  onToggleStarHook: (packId: string, hookId: string) => void;
  onDeleteHook: (packId: string, hookId: string) => void;
}

const TRIGGERS: Array<'All' | 'Starred' | HookTrigger> = [
  'All',
  'Starred',
  'Pattern Interrupt',
  'Relatable Pain',
  'Curiosity Gap',
  'Contrarian',
  'Social Proof',
];

export function HookLabView({
  pack,
  onAddHooks,
  onToggleStarHook,
  onDeleteHook,
}: HookLabViewProps) {
  const [filter, setFilter] = useState<'All' | 'Starred' | HookTrigger>('All');
  const [genTrigger, setGenTrigger] = useState<'All mixed triggers' | HookTrigger>('All mixed triggers');
  const [genPlatform, setGenPlatform] = useState<Platform>('Instagram Reels');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Manual hook entry
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customText, setCustomText] = useState('');
  const [customVisual, setCustomVisual] = useState('');
  const [customOverlay, setCustomOverlay] = useState('');
  const [customTrigger, setCustomTrigger] = useState<HookTrigger>('Pattern Interrupt');
  const [customPlatform, setCustomPlatform] = useState<Platform>('Instagram Reels');

  const starredCount = pack.hooks.filter((h) => h.starred).length;

  const visibleHooks =
    filter === 'All'
      ? pack.hooks
      : filter === 'Starred'
        ? pack.hooks.filter((h) => h.starred)
        : pack.hooks.filter((h) => h.trigger === filter);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const response = await fetch('/api/generate-hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: pack.brandName,
          productName: pack.productName,
          brandType: pack.brandType,
          targetAudience: pack.targetAudience,
          coreProblem: pack.coreProblem,
          trigger: genTrigger,
          platform: genPlatform,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate new hooks.');
      }
      if (Array.isArray(data.hooks) && data.hooks.length > 0) {
        onAddHooks(pack.id, data.hooks);
        setSuccessMsg(`Added ${data.hooks.length} new hooks to ${pack.brandName}.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomHook = (e: FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    const newHook: UGCHook = {
      id: `hook-manual-${Date.now().toString(36)}`,
      trigger: customTrigger,
      text: customText.trim(),
      visualCue: customVisual.trim() || 'Handheld natural-light talking head framed at eye level.',
      onScreenText: customOverlay.trim() || customText.trim().split(' ').slice(0, 6).join(' '),
      platformFit: customPlatform,
      starred: true,
    };
    onAddHooks(pack.id, [newHook]);
    setCustomText('');
    setCustomVisual('');
    setCustomOverlay('');
    setShowCustomForm(false);
    setSuccessMsg('Added your custom hook and starred it.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            {pack.brandName} · {pack.hooks.length} saved hooks · {starredCount} starred
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Hook Lab
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Star your winning opening lines to shortlist them for filming and automatically feature them in your GitHub export.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showCustomForm ? 'Close form' : 'Write custom hook'}</span>
        </button>
      </div>

      {/* Manual Custom Hook Form */}
      {showCustomForm && (
        <form
          onSubmit={handleAddCustomHook}
          className="rounded-lg border border-slate-200 bg-white p-5 space-y-4"
        >
          <h2 className="font-display text-sm font-semibold text-slate-900">Add a Custom Hook</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-hook-trigger" className="block text-xs font-medium text-slate-700 mb-1">
                Psychological Trigger
              </label>
              <select
                id="custom-hook-trigger"
                value={customTrigger}
                onChange={(e) => setCustomTrigger(e.target.value as HookTrigger)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="Pattern Interrupt">Pattern Interrupt</option>
                <option value="Relatable Pain">Relatable Pain</option>
                <option value="Curiosity Gap">Curiosity Gap</option>
                <option value="Contrarian">Contrarian</option>
                <option value="Social Proof">Social Proof</option>
              </select>
            </div>
            <div>
              <label htmlFor="custom-hook-platform" className="block text-xs font-medium text-slate-700 mb-1">
                Best Platform
              </label>
              <select
                id="custom-hook-platform"
                value={customPlatform}
                onChange={(e) => setCustomPlatform(e.target.value as Platform)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="Instagram Reels">Instagram Reels</option>
                <option value="Facebook Ads">Facebook Ads</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="custom-hook-text" className="block text-xs font-medium text-slate-700 mb-1">
              Spoken Hook (0:00–0:03) *
            </label>
            <textarea
              id="custom-hook-text"
              required
              rows={2}
              placeholder="Write the exact line a creator says to the camera..."
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 resize-y"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="custom-hook-visual" className="block text-xs font-medium text-slate-700 mb-1">
                Visual Cue (Frame 1)
              </label>
              <input
                id="custom-hook-visual"
                type="text"
                placeholder="e.g. Close-up dropping keys onto counter"
                value={customVisual}
                onChange={(e) => setCustomVisual(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="custom-hook-overlay" className="block text-xs font-medium text-slate-700 mb-1">
                On-Screen Text Overlay
              </label>
              <input
                id="custom-hook-overlay"
                type="text"
                placeholder="Max 6 punchy words"
                value={customOverlay}
                onChange={(e) => setCustomOverlay(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-blue-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800 cursor-pointer"
            >
              Save hook
            </button>
          </div>
        </form>
      )}

      {/* Live AI Hook Generator Strip */}
      <section className="rounded-lg border border-slate-200 bg-slate-50 p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label htmlFor="hook-trigger" className="block text-xs font-medium text-slate-700 mb-1.5">
              Psychological Trigger
            </label>
            <select
              id="hook-trigger"
              value={genTrigger}
              onChange={(e) => setGenTrigger(e.target.value as 'All mixed triggers' | HookTrigger)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="All mixed triggers">Mix all 5 triggers</option>
              <option value="Pattern Interrupt">Pattern Interrupt</option>
              <option value="Relatable Pain">Relatable Pain</option>
              <option value="Curiosity Gap">Curiosity Gap</option>
              <option value="Contrarian">Contrarian Take</option>
              <option value="Social Proof">Social Proof</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="hook-platform" className="block text-xs font-medium text-slate-700 mb-1.5">
              Target Platform
            </label>
            <select
              id="hook-platform"
              value={genPlatform}
              onChange={(e) => setGenPlatform(e.target.value as Platform)}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="Instagram Reels">Instagram Reels</option>
              <option value="Facebook Ads">Facebook Ads</option>
              <option value="YouTube Shorts">YouTube Shorts</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Generate 5 hooks</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-xs text-red-700" role="alert">
            {error}
          </p>
        )}
        {successMsg && (
          <p className="mt-3 text-xs text-emerald-700" role="status">
            {successMsg}
          </p>
        )}
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter hooks by psychological trigger"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {TRIGGERS.map((item) => (
            <button
              key={item}
              role="tab"
              type="button"
              aria-selected={filter === item}
              onClick={() => setFilter(item)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === item
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item === 'Starred' ? `Starred (${starredCount})` : item}
            </button>
          ))}
        </div>

        <CopyButton
          text={visibleHooks.map((h, i) => `${i + 1}. [${h.trigger} · ${h.platformFit}] "${h.text}"`).join('\n')}
          label="Copy visible hooks"
        />
      </div>

      {/* Hooks List */}
      {visibleHooks.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-6 py-10 text-center">
          <p className="text-sm text-slate-700">
            {filter === 'Starred'
              ? 'No hooks starred yet. Click the star next to your strongest opening lines to build a shoot shortlist.'
              : `No hooks match “${filter}” yet.`}
          </p>
          <button
            type="button"
            onClick={() => setFilter('All')}
            className="mt-2 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
          >
            Show all hooks
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {visibleHooks.map((hook, index) => (
            <article
              key={hook.id}
              className="py-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
            >
              <div className="lg:col-span-6 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{String(index + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-800">{hook.trigger}</span>
                  <span aria-hidden="true">·</span>
                  <span>{hook.platformFit}</span>
                </div>
                <p className="text-[15px] font-medium text-slate-900 leading-relaxed">
                  “{hook.text}”
                </p>
              </div>

              <div className="lg:col-span-4 space-y-2 text-xs text-slate-600 leading-relaxed">
                <p>
                  <span className="font-medium text-slate-700">Frame 1 visual: </span>
                  {hook.visualCue}
                </p>
                <p>
                  <span className="font-medium text-slate-700">On-screen text: </span>
                  <span className="font-mono text-slate-800">{hook.onScreenText}</span>
                </p>
              </div>

              <div className="lg:col-span-2 flex items-center lg:justify-end gap-1">
                <button
                  type="button"
                  onClick={() => onToggleStarHook(pack.id, hook.id)}
                  aria-label={hook.starred ? 'Remove hook from shortlist' : 'Star hook to shortlist'}
                  className={`rounded-md p-1.5 transition-colors cursor-pointer ${
                    hook.starred
                      ? 'text-amber-600 bg-amber-50 hover:bg-amber-100'
                      : 'text-slate-400 hover:text-amber-600 hover:bg-slate-100'
                  }`}
                >
                  <Star className="w-4 h-4" fill={hook.starred ? 'currentColor' : 'none'} />
                </button>
                <CopyButton text={hook.text} variant="ghost" />
                {pack.hooks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteHook(pack.id, hook.id)}
                    aria-label="Delete hook"
                    className="rounded-md p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
