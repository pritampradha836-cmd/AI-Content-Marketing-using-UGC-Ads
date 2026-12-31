import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { HookTrigger, Platform, UGCAdPack, UGCHook } from '../types';
import { CopyButton } from './CopyButton';

interface HookLabViewProps {
  pack: UGCAdPack;
  onAddHooks: (packId: string, newHooks: UGCHook[]) => void;
}

const TRIGGERS: Array<'All' | HookTrigger> = [
  'All',
  'Pattern Interrupt',
  'Relatable Pain',
  'Curiosity Gap',
  'Contrarian',
  'Social Proof',
];

export function HookLabView({ pack, onAddHooks }: HookLabViewProps) {
  const [filter, setFilter] = useState<'All' | HookTrigger>('All');
  const [genTrigger, setGenTrigger] = useState<'All mixed triggers' | HookTrigger>('All mixed triggers');
  const [genPlatform, setGenPlatform] = useState<Platform>('Instagram Reels');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const visibleHooks =
    filter === 'All' ? pack.hooks : pack.hooks.filter((h) => h.trigger === filter);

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

  return (
    <div className="space-y-8">
      <div className="space-y-2 pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">
          {pack.brandName} · {pack.hooks.length} saved hooks
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
          Hook Lab
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Test multiple scroll-stopping opening lines (0:00–0:03) for the exact same script body. Keep visual framing natural and film the first line twice for split-testing.
        </p>
      </div>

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
              {item}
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
          <p className="text-sm text-slate-700">No hooks match “{filter}” yet.</p>
          <button
            type="button"
            onClick={() => setFilter('All')}
            className="mt-2 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
          >
            Show all triggers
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

              <div className="lg:col-span-5 space-y-2 text-xs text-slate-600 leading-relaxed">
                <p>
                  <span className="font-medium text-slate-700">Frame 1 visual: </span>
                  {hook.visualCue}
                </p>
                <p>
                  <span className="font-medium text-slate-700">On-screen text: </span>
                  <span className="font-mono text-slate-800">{hook.onScreenText}</span>
                </p>
              </div>

              <div className="lg:col-span-1 flex lg:justify-end">
                <CopyButton text={hook.text} variant="ghost" />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
