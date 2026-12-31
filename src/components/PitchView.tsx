import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { ClientPitch, UGCAdPack } from '../types';
import { CopyButton } from './CopyButton';

interface PitchViewProps {
  pack: UGCAdPack;
  onUpdatePitch: (packId: string, pitch: ClientPitch) => void;
}

const PACKAGE_TIERS = {
  INR: [
    {
      name: 'Starter Test Pack',
      audience: 'For local businesses testing paid UGC',
      price: '₹4,500',
      cadence: 'one-time',
      deliverables: '3 vertical UGC scripts · 6 hooks · CapCut pacing guide · 1 revision round',
    },
    {
      name: 'Growth Split-Test Pack',
      audience: 'For D2C brands & SaaS teams running Meta ads',
      price: '₹12,000',
      cadence: 'one-time',
      deliverables: '8 platform-adapted scripts · 20 modular hooks · caption bank · AI B-roll cues',
    },
    {
      name: 'Monthly Creative Retainer',
      audience: 'For scaling agencies & recurring ad refreshes',
      price: '₹24,000',
      cadence: 'per month',
      deliverables: '12 fresh scripts/mo · weekly hook swaps · performance review notes · priority Slack access',
    },
  ],
  USD: [
    {
      name: 'Starter Test Pack',
      audience: 'For local businesses testing paid UGC',
      price: '$150',
      cadence: 'one-time',
      deliverables: '3 vertical UGC scripts · 6 hooks · CapCut pacing guide · 1 revision round',
    },
    {
      name: 'Growth Split-Test Pack',
      audience: 'For D2C brands & SaaS teams running Meta ads',
      price: '$390',
      cadence: 'one-time',
      deliverables: '8 platform-adapted scripts · 20 modular hooks · caption bank · AI B-roll cues',
    },
    {
      name: 'Monthly Creative Retainer',
      audience: 'For scaling agencies & recurring ad refreshes',
      price: '$750',
      cadence: 'per month',
      deliverables: '12 fresh scripts/mo · weekly hook swaps · performance review notes · priority Slack access',
    },
  ],
};

function getDefaultPitch(pack: UGCAdPack): ClientPitch {
  const sampleHook = pack.hooks[0]?.text || '';
  return {
    coldEmailSubject: `3 quick UGC ad hooks for ${pack.brandName}`,
    coldEmailBody: `Hi team at ${pack.brandName},\n\nI was looking at how people discover ${pack.productName} and noticed most ads in your space sound overly polished instead of like a real customer speaking to their phone.\n\nTo make this concrete, I drafted ${pack.scripts.length} short-form UGC scripts and ${pack.hooks.length} opening hooks focused on ${pack.coreProblem.toLowerCase()}\n\nOne sample opening line:\n"${sampleHook}"\n\nHappy to send over the full script breakdown with zero strings attached. Would you like me to drop the doc here?`,
    instagramDm: `Hey ${pack.brandName} team — quick idea for your Reels ads. I wrote ${pack.hooks.length} authentic UGC hooks around ${pack.productName}, starting with: "${sampleHook}" Want me to send the full script pack over?`,
    whatsappMessage: `Hi! I drafted ${pack.scripts.length} short video ad scripts for ${pack.brandName} focused on ${pack.coreProblem.toLowerCase()} (ready to shoot on a phone, zero studio needed). Can I share the sample doc here for you to take a quick look?`,
  };
}

export function PitchView({ pack, onUpdatePitch }: PitchViewProps) {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pitch = pack.clientPitch || getDefaultPitch(pack);

  const handleGeneratePitch = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: pack.brandName,
          productName: pack.productName,
          brandType: pack.brandType,
          locationOrMarket: pack.locationOrMarket,
          coreProblem: pack.coreProblem,
          hooksCount: pack.hooks.length,
          scriptsCount: pack.scripts.length,
          sampleHook: pack.hooks[0]?.text || '',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate client pitch.');
      }
      onUpdatePitch(pack.id, data.pitch as ClientPitch);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const tiers = PACKAGE_TIERS[currency];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            Client Outreach & Packaging · {pack.brandName}
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            Agency Pitch
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Turn this ad pack into a paid engagement. Pitch founders or local business owners with ready-to-send email, Instagram DM, and WhatsApp outreach referencing your sample hook.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGeneratePitch}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Writing pitch...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rewrite with Gemini</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800" role="alert">
          {error}
        </div>
      )}

      {/* Outreach Messages Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cold Email */}
        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
            <h2 className="font-display text-sm font-semibold text-slate-900">Cold Email Pitch</h2>
            <CopyButton
              text={`Subject: ${pitch.coldEmailSubject}\n\n${pitch.coldEmailBody}`}
              label="Copy email"
            />
          </div>
          <div className="p-5 space-y-3">
            <div>
              <label htmlFor="pitch-subject" className="block text-[11px] font-medium text-slate-500 mb-1">
                Subject Line
              </label>
              <input
                id="pitch-subject"
                type="text"
                value={pitch.coldEmailSubject}
                onChange={(e) =>
                  onUpdatePitch(pack.id, { ...pitch, coldEmailSubject: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50/40 px-3 py-2 text-sm font-medium text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pitch-body" className="block text-[11px] font-medium text-slate-500 mb-1">
                Email Body
              </label>
              <textarea
                id="pitch-body"
                rows={10}
                value={pitch.coldEmailBody}
                onChange={(e) =>
                  onUpdatePitch(pack.id, { ...pitch, coldEmailBody: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50/40 px-3 py-2.5 text-sm text-slate-800 leading-relaxed resize-y"
              />
            </div>
          </div>
        </section>

        {/* Short DM + WhatsApp */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <h2 className="font-display text-sm font-semibold text-slate-900">Instagram DM</h2>
              <CopyButton text={pitch.instagramDm} label="Copy DM" variant="ghost" />
            </div>
            <div className="p-5">
              <label htmlFor="pitch-dm" className="sr-only">Instagram DM message</label>
              <textarea
                id="pitch-dm"
                rows={4}
                value={pitch.instagramDm}
                onChange={(e) =>
                  onUpdatePitch(pack.id, { ...pitch, instagramDm: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50/40 px-3 py-2 text-sm text-slate-800 leading-relaxed resize-y"
              />
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <h2 className="font-display text-sm font-semibold text-slate-900">WhatsApp Message</h2>
              <CopyButton text={pitch.whatsappMessage} label="Copy" variant="ghost" />
            </div>
            <div className="p-5">
              <label htmlFor="pitch-wa" className="sr-only">WhatsApp message</label>
              <textarea
                id="pitch-wa"
                rows={4}
                value={pitch.whatsappMessage}
                onChange={(e) =>
                  onUpdatePitch(pack.id, { ...pitch, whatsappMessage: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50/40 px-3 py-2 text-sm text-slate-800 leading-relaxed resize-y"
              />
            </div>
          </section>
        </div>
      </div>

      {/* Reference Script Package Rates */}
      <section className="pt-6 border-t border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Suggested Client Service Packages
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Reference pricing tiers to quote when pitching local businesses, D2C brands, or agencies.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['INR', 'USD'] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  currency === cur ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className="rounded-lg border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500">{tier.audience}</p>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {tier.name}
                </h3>
                <p className="pt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-medium text-slate-900 tabular-nums">
                    {tier.price}
                  </span>
                  <span className="text-xs text-slate-500">/ {tier.cadence}</span>
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {tier.deliverables}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
