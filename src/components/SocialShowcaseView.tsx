import { useState } from 'react';
import { ExternalLink, Loader2, Sparkles } from 'lucide-react';
import { SocialShowcase, UGCAdPack } from '../types';
import { CopyButton } from './CopyButton';

interface SocialShowcaseViewProps {
  pack: UGCAdPack;
  onUpdateSocial: (packId: string, social: SocialShowcase) => void;
}

export function SocialShowcaseView({ pack, onUpdateSocial }: SocialShowcaseViewProps) {
  const [loadingChannel, setLoadingChannel] = useState<'instagram' | 'linkedin' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRegenerate = async (channel: 'instagram' | 'linkedin') => {
    setLoadingChannel(channel);
    setError(null);
    try {
      const response = await fetch('/api/generate-social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: pack.brandName,
          productName: pack.productName,
          brandType: pack.brandType,
          coreProblem: pack.coreProblem,
          keySolution: pack.keySolution,
          channel,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not regenerate showcase post.');
      }
      if (channel === 'instagram') {
        onUpdateSocial(pack.id, { ...pack.socialShowcase, instagramCaption: data.text });
      } else {
        onUpdateSocial(pack.id, { ...pack.socialShowcase, linkedinPost: data.text });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoadingChannel(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2 pb-6 border-b border-slate-200">
        <p className="text-xs text-slate-500">
          {pack.brandName} · Ready to publish & tag
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
          Social Showcase
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Share your finished UGC ad scripts or screenshots on Instagram and LinkedIn, explain the real problem solved, and tag Future Interns to build portfolio credibility.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800" role="alert">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Instagram */}
        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Instagram Showcase Post
              </h2>
              <a
                href="https://www.instagram.com/future_interns/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline mt-0.5"
              >
                <span>Tag @future_interns</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRegenerate('instagram')}
                disabled={loadingChannel !== null}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loadingChannel === 'instagram' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                )}
                <span>Regenerate</span>
              </button>
              <CopyButton text={pack.socialShowcase.instagramCaption} label="Copy" />
            </div>
          </div>

          <div className="p-5">
            <label htmlFor="ig-caption" className="sr-only">Instagram caption</label>
            <textarea
              id="ig-caption"
              rows={13}
              value={pack.socialShowcase.instagramCaption}
              onChange={(e) =>
                onUpdateSocial(pack.id, {
                  ...pack.socialShowcase,
                  instagramCaption: e.target.value,
                })
              }
              className="w-full rounded-md border border-slate-200 bg-slate-50/40 px-3.5 py-3 text-sm text-slate-800 leading-relaxed resize-y"
            />
          </div>
        </section>

        {/* LinkedIn */}
        <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                LinkedIn Case Study Post
              </h2>
              <a
                href="https://www.linkedin.com/company/future-interns"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline mt-0.5"
              >
                <span>Tag Future Interns</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRegenerate('linkedin')}
                disabled={loadingChannel !== null}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {loadingChannel === 'linkedin' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                )}
                <span>Regenerate</span>
              </button>
              <CopyButton text={pack.socialShowcase.linkedinPost} label="Copy" />
            </div>
          </div>

          <div className="p-5">
            <label htmlFor="li-post" className="sr-only">LinkedIn post</label>
            <textarea
              id="li-post"
              rows={13}
              value={pack.socialShowcase.linkedinPost}
              onChange={(e) =>
                onUpdateSocial(pack.id, {
                  ...pack.socialShowcase,
                  linkedinPost: e.target.value,
                })
              }
              className="w-full rounded-md border border-slate-200 bg-slate-50/40 px-3.5 py-3 text-sm text-slate-800 leading-relaxed resize-y"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
