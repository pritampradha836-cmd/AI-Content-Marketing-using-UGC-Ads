import { useState } from 'react';
import { Clapperboard, Trash2, Sparkles, ArrowUpRight } from 'lucide-react';
import { Platform, UGCAdPack, UGCScript } from '../types';
import { CopyButton } from './CopyButton';

interface AdPackViewProps {
  pack: UGCAdPack;
  onDeletePack: (id: string) => void;
  onOpenHookLab: () => void;
  onOpenExport: () => void;
}

function formatScriptForCopy(script: UGCScript, pack: UGCAdPack): string {
  const rows = script.beats
    .map(
      (b) =>
        `[${b.timeRange}] ${b.stage.toUpperCase()}\nSpoken: "${b.spokenLine}"\nVisual: ${b.visualDirection}\nOn-screen: ${b.onScreenText}`,
    )
    .join('\n\n');

  return `${pack.brandName} — ${script.title} (${script.platform} · ${script.duration})\nAngle: ${script.angle}\nPersona: ${script.creatorPersona}\n\n${rows}\n\nCapCut Editing Notes: ${script.editingNotes}\nAI B-Roll Idea (Runway/Pika): ${script.aiVideoIdea}\n\nCaption:\n${script.caption}\n${script.hashtags.join(' ')}\n\nCTA: ${script.ctaLine}`;
}

export function AdPackView({ pack, onDeletePack, onOpenHookLab, onOpenExport }: AdPackViewProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<'All' | Platform>('All');
  const [imageError, setImageError] = useState(false);

  const visibleScripts =
    selectedPlatform === 'All'
      ? pack.scripts
      : pack.scripts.filter((s) => s.platform === selectedPlatform);

  const showImage = Boolean(pack.imageUrl && !imageError);

  return (
    <div className="space-y-10">
      {/* Editorial Brief Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-10 border-b border-slate-200">
        <div className={`${showImage ? 'lg:col-span-8' : 'lg:col-span-12'} flex flex-col justify-between gap-6`}>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{pack.brandType}</span>
              <span aria-hidden="true">·</span>
              <span>{pack.locationOrMarket}</span>
              <span aria-hidden="true">·</span>
              <span>{pack.tone}</span>
              {pack.isStarter && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Starter Example</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {pack.brandName}: {pack.productName}
            </h1>

            <p className="text-[15px] leading-relaxed text-slate-600 max-w-2xl">
              {pack.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-5 border-t border-slate-200">
            <div>
              <p className="text-xs text-slate-500 mb-1">Scroll-Stopping Hooks</p>
              <p className="font-mono text-lg font-medium text-slate-900 tabular-nums">{pack.hooks.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Platform Scripts</p>
              <p className="font-mono text-lg font-medium text-slate-900 tabular-nums">{pack.scripts.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Conversion CTAs</p>
              <p className="font-mono text-lg font-medium text-slate-900 tabular-nums">{pack.ctaBank.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Created</p>
              <p className="font-mono text-sm font-medium text-slate-900 tabular-nums pt-1">{pack.createdAt}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenHookLab}
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
              <span>Generate more hooks</span>
            </button>
            <button
              type="button"
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Export for GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {!pack.isStarter && (
              <button
                type="button"
                onClick={() => onDeletePack(pack.id)}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:ml-auto"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete pack</span>
              </button>
            )}
          </div>
        </div>

        {showImage && (
          <div className="lg:col-span-4 min-h-[220px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
            <img
              src={pack.imageUrl}
              alt={`${pack.brandName} — ${pack.productName}`}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </section>

      {/* Strategic Brief Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 pb-10 border-b border-slate-200">
        <div>
          <h2 className="text-xs font-medium text-slate-500 mb-1.5">Target Audience</h2>
          <p className="text-sm text-slate-800 leading-relaxed">{pack.targetAudience}</p>
        </div>
        <div>
          <h2 className="text-xs font-medium text-slate-500 mb-1.5">Core Customer Problem</h2>
          <p className="text-sm text-slate-800 leading-relaxed">{pack.coreProblem}</p>
        </div>
        <div>
          <h2 className="text-xs font-medium text-slate-500 mb-1.5">Product Solution & Proof</h2>
          <p className="text-sm text-slate-800 leading-relaxed">{pack.keySolution}</p>
        </div>
        <div>
          <h2 className="text-xs font-medium text-slate-500 mb-1.5">Offer & Primary CTA</h2>
          <p className="text-sm text-slate-800 leading-relaxed">{pack.offerOrCta}</p>
        </div>
      </section>

      {/* Platform Scripts Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Problem–Solution–CTA Scripts
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Authentic vertical-video scripts adapted for pacing, viewer attention, and platform format.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter scripts by platform"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto overflow-x-auto max-w-full"
          >
            {(['All', 'Instagram Reels', 'Facebook Ads', 'YouTube Shorts'] as const).map((plat) => (
              <button
                key={plat}
                role="tab"
                type="button"
                aria-selected={selectedPlatform === plat}
                onClick={() => setSelectedPlatform(plat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPlatform === plat
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {plat === 'All' ? 'All Platforms' : plat}
              </button>
            ))}
          </div>
        </div>

        {visibleScripts.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-6 py-10 text-center">
            <p className="text-sm text-slate-700">No script in this pack is tagged for {selectedPlatform}.</p>
            <button
              type="button"
              onClick={() => setSelectedPlatform('All')}
              className="mt-3 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Show all scripts
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {visibleScripts.map((script, idx) => (
              <article
                key={script.id}
                className="rounded-lg border border-slate-200 bg-white overflow-hidden"
              >
                {/* Script Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 px-6 py-5 border-b border-slate-200 bg-slate-50/70">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">0{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-800 font-medium">{script.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{script.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>{script.angle}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      {script.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Creator persona: {script.creatorPersona}
                    </p>
                  </div>
                  <CopyButton
                    text={formatScriptForCopy(script, pack)}
                    label="Copy script"
                    copiedLabel="Script copied"
                  />
                </div>

                {/* 6-Beat Breakdown Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-3 pl-6 pr-4 w-28">Beat</th>
                        <th className="py-3 px-4 w-28">Time</th>
                        <th className="py-3 px-4 min-w-[260px]">Spoken Line</th>
                        <th className="py-3 px-4 min-w-[220px]">Visual Direction</th>
                        <th className="py-3 pl-4 pr-6 min-w-[160px]">On-Screen Text</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm align-top">
                      {script.beats.map((beat, bIdx) => (
                        <tr key={`${script.id}-${bIdx}`} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 pl-6 pr-4 font-medium text-slate-900 whitespace-nowrap">
                            {beat.stage}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap pt-4">
                            {beat.timeRange}
                          </td>
                          <td className="py-3.5 px-4 text-slate-800 leading-relaxed">
                            “{beat.spokenLine}”
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 leading-relaxed">
                            {beat.visualDirection}
                          </td>
                          <td className="py-3.5 pl-4 pr-6 font-mono text-xs text-slate-700 leading-relaxed">
                            {beat.onScreenText}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Editing Notes, AI B-Roll & Caption Footer */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 py-5 border-t border-slate-200 bg-slate-50/40">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5">
                        <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>CapCut Editing Notes</span>
                      </h4>
                      <p className="text-xs text-slate-700 leading-relaxed">{script.editingNotes}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-medium text-slate-500 mb-1">
                        Runway / Pika B-Roll Idea
                      </h4>
                      <p className="text-xs text-slate-700 leading-relaxed">{script.aiVideoIdea}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-medium text-slate-500">Post Caption & Hashtags</h4>
                      <CopyButton
                        text={`${script.caption}\n\n${script.hashtags.join(' ')}`}
                        label="Copy caption"
                        variant="ghost"
                      />
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                      {script.caption}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {script.hashtags.join('  ')}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CTA Bank */}
      <section className="pt-6 border-t border-slate-200 space-y-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Low-Friction CTA Bank
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Rotate these closing lines across paid split-tests to avoid ad fatigue.
          </p>
        </div>

        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {pack.ctaBank.map((cta, idx) => (
            <div
              key={`${pack.id}-cta-${idx}`}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="text-sm text-slate-800">{cta}</p>
              </div>
              <CopyButton text={cta} variant="ghost" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
