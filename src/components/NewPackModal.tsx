import { FormEvent, useState } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import { AdTone, BrandType, BriefFormValues, Platform, UGCAdPack } from '../types';

interface NewPackModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (pack: UGCAdPack) => void;
}

const BRAND_TYPES: BrandType[] = ['D2C Brand', 'Local Business', 'SaaS Tool', 'Creator Brand'];
const TONES: AdTone[] = [
  'Raw & Honest Friend',
  'Founder Story',
  'Dry Humor & Relatable',
  'Calm Tutorial',
  'Direct & Skeptical Reviewer',
];
const ALL_PLATFORMS: Platform[] = ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'];

export function NewPackModal({ open, onClose, onCreated }: NewPackModalProps) {
  const [form, setForm] = useState<BriefFormValues>({
    brandName: '',
    productName: '',
    brandType: 'Local Business',
    locationOrMarket: '',
    targetAudience: '',
    coreProblem: '',
    keySolution: '',
    offerOrCta: '',
    tone: 'Raw & Honest Friend',
    platforms: ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const togglePlatform = (plat: Platform) => {
    setForm((prev) => {
      const exists = prev.platforms.includes(plat);
      if (exists && prev.platforms.length === 1) return prev;
      return {
        ...prev,
        platforms: exists
          ? prev.platforms.filter((p) => p !== plat)
          : [...prev.platforms, plat],
      };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.brandName.trim() || !form.productName.trim() || !form.coreProblem.trim() || !form.keySolution.trim()) {
      setError('Please complete brand name, product/service, core problem, and solution.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate ad pack.');
      }
      onCreated(data.pack as UGCAdPack);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while generating.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-pack-title"
    >
      <div className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white shadow-xl overflow-hidden my-8">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div>
            <h2 id="new-pack-title" className="font-display text-xl font-semibold text-slate-900">
              Create UGC Ad Content Pack
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Enter any real business or product brief to generate 6 hooks, 3 platform scripts, CTAs, prompt docs, and social posts.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="brief-brand" className="block text-xs font-medium text-slate-700 mb-1">
                Brand / Business Name *
              </label>
              <input
                id="brief-brand"
                type="text"
                required
                placeholder="e.g. Third Wave Coffee Roasters"
                value={form.brandName}
                onChange={(e) => setForm((prev) => ({ ...prev, brandName: e.target.value }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="brief-product" className="block text-xs font-medium text-slate-700 mb-1">
                Product / Service *
              </label>
              <input
                id="brief-product"
                type="text"
                required
                placeholder="e.g. Cold Brew Concentrates"
                value={form.productName}
                onChange={(e) => setForm((prev) => ({ ...prev, productName: e.target.value }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="brief-type" className="block text-xs font-medium text-slate-700 mb-1">
                Brand Type
              </label>
              <select
                id="brief-type"
                value={form.brandType}
                onChange={(e) => setForm((prev) => ({ ...prev, brandType: e.target.value as BrandType }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {BRAND_TYPES.map((bt) => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="brief-location" className="block text-xs font-medium text-slate-700 mb-1">
                Location or Market
              </label>
              <input
                id="brief-location"
                type="text"
                placeholder="e.g. Koramangala, Bangalore or Pan-India"
                value={form.locationOrMarket}
                onChange={(e) => setForm((prev) => ({ ...prev, locationOrMarket: e.target.value }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="brief-audience" className="block text-xs font-medium text-slate-700 mb-1">
              Target Audience
            </label>
            <input
              id="brief-audience"
              type="text"
              placeholder="e.g. Remote engineers and founders who spend ₹300/day on delivery iced coffee"
              value={form.targetAudience}
              onChange={(e) => setForm((prev) => ({ ...prev, targetAudience: e.target.value }))}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="brief-problem" className="block text-xs font-medium text-slate-700 mb-1">
              Core Problem Solved *
            </label>
            <textarea
              id="brief-problem"
              rows={2}
              required
              placeholder="What specific frustration or hesitation stops buyers from choosing this today?"
              value={form.coreProblem}
              onChange={(e) => setForm((prev) => ({ ...prev, coreProblem: e.target.value }))}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 resize-y"
            />
          </div>

          <div>
            <label htmlFor="brief-solution" className="block text-xs font-medium text-slate-700 mb-1">
              Solution & Believable Proof *
            </label>
            <textarea
              id="brief-solution"
              rows={2}
              required
              placeholder="What tangible demo, texture, result, or guarantee makes the solution believable?"
              value={form.keySolution}
              onChange={(e) => setForm((prev) => ({ ...prev, keySolution: e.target.value }))}
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="brief-tone" className="block text-xs font-medium text-slate-700 mb-1">
                Creator Voice & Tone
              </label>
              <select
                id="brief-tone"
                value={form.tone}
                onChange={(e) => setForm((prev) => ({ ...prev, tone: e.target.value as AdTone }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {TONES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="brief-offer" className="block text-xs font-medium text-slate-700 mb-1">
                Offer / Conversion CTA
              </label>
              <input
                id="brief-offer"
                type="text"
                placeholder="e.g. 15% off first pack / DM for booking"
                value={form.offerOrCta}
                onChange={(e) => setForm((prev) => ({ ...prev, offerOrCta: e.target.value }))}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">Target Platforms</span>
            <div className="flex flex-wrap gap-2">
              {ALL_PLATFORMS.map((plat) => {
                const selected = form.platforms.includes(plat);
                return (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => togglePlatform(plat)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selected
                        ? 'border-blue-700 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {plat}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-md px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>Generating pack...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Generate ad pack</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
