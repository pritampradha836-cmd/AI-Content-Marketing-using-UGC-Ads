import { useEffect, useMemo, useState } from 'react';
import { Loader2, Play } from 'lucide-react';
import { PROMPT_TEMPLATES } from '../data/promptTemplates';
import { UGCAdPack } from '../types';
import { CopyButton } from './CopyButton';

interface PromptSystemViewProps {
  pack: UGCAdPack;
}

const VARIABLE_LABELS: Record<string, string> = {
  brandName: 'Brand Name',
  productName: 'Product / Service',
  brandType: 'Brand Type',
  locationOrMarket: 'Location / Market',
  targetAudience: 'Target Audience',
  coreProblem: 'Core Problem',
  keySolution: 'Key Solution',
  tone: 'Voice & Tone',
  platform: 'Primary Platform',
  offerOrCta: 'Offer / CTA',
};

export function PromptSystemView({ pack }: PromptSystemViewProps) {
  const [selectedId, setSelectedId] = useState<string>(PROMPT_TEMPLATES[0].id);
  const [vars, setVars] = useState<Record<string, string>>({});
  const [output, setOutput] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setVars({
      brandName: pack.brandName,
      productName: pack.productName,
      brandType: pack.brandType,
      locationOrMarket: pack.locationOrMarket,
      targetAudience: pack.targetAudience,
      coreProblem: pack.coreProblem,
      keySolution: pack.keySolution,
      tone: pack.tone,
      platform: pack.platforms[0] || 'Instagram Reels',
      offerOrCta: pack.offerOrCta,
    });
    setOutput('');
    setError(null);
  }, [pack.id, pack.brandName, pack.productName, pack.brandType, pack.locationOrMarket, pack.targetAudience, pack.coreProblem, pack.keySolution, pack.tone, pack.platforms, pack.offerOrCta]);

  const activeTemplate =
    PROMPT_TEMPLATES.find((t) => t.id === selectedId) || PROMPT_TEMPLATES[0];

  const compiledPrompt = useMemo(() => {
    let text = activeTemplate.template;
    Object.entries(vars).forEach(([key, val]) => {
      text = text.replaceAll(`{{${key}}}`, val || `[${key}]`);
    });
    return text;
  }, [activeTemplate, vars]);

  const handleRunPrompt = async () => {
    setLoading(true);
    setError(null);
    setOutput('');
    try {
      const response = await fetch('/api/run-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: activeTemplate.systemInstruction,
          promptText: compiledPrompt,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to run prompt.');
      }
      setOutput(data.output || '');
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
          Reusable across ChatGPT, Claude, and Gemini · {PROMPT_TEMPLATES.length} agency templates
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
          Prompt System
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Swap variables below to reuse the exact agency prompt architecture for any new client, product, or niche. Copy directly into your preferred LLM or test live with Gemini.
        </p>
      </div>

      {/* Template Picker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PROMPT_TEMPLATES.map((tpl) => {
          const active = tpl.id === selectedId;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setSelectedId(tpl.id);
                setOutput('');
                setError(null);
              }}
              className={`text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                active
                  ? 'border-blue-700 bg-blue-50/40'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <p className="text-xs text-slate-500 mb-1">{tpl.brandType}</p>
              <p className="font-display text-sm font-semibold text-slate-900 leading-snug">
                {tpl.name}
              </p>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {tpl.goal}
              </p>
            </button>
          );
        })}
      </div>

      {/* Split Workspace: Variables + Compiled Prompt / Output */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <section className="xl:col-span-5 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Template Variables
          </h2>
          <div className="space-y-3.5">
            {activeTemplate.variables.map((vKey) => (
              <div key={vKey}>
                <label
                  htmlFor={`var-${vKey}`}
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  {VARIABLE_LABELS[vKey] || vKey}{' '}
                  <span className="font-mono text-slate-400 font-normal">
                    {`{{${vKey}}}`}
                  </span>
                </label>
                {vKey === 'coreProblem' || vKey === 'keySolution' || vKey === 'targetAudience' ? (
                  <textarea
                    id={`var-${vKey}`}
                    rows={2}
                    value={vars[vKey] || ''}
                    onChange={(e) => setVars((prev) => ({ ...prev, [vKey]: e.target.value }))}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 leading-relaxed resize-y"
                  />
                ) : (
                  <input
                    id={`var-${vKey}`}
                    type="text"
                    value={vars[vKey] || ''}
                    onChange={(e) => setVars((prev) => ({ ...prev, [vKey]: e.target.value }))}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="xl:col-span-7 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <div>
                <h2 className="text-xs font-medium text-slate-900">Compiled Prompt Preview</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">{activeTemplate.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <CopyButton
                  text={`SYSTEM INSTRUCTION:\n${activeTemplate.systemInstruction}\n\nUSER PROMPT:\n${compiledPrompt}`}
                  label="Copy full prompt"
                />
                <button
                  type="button"
                  onClick={handleRunPrompt}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Run prompt</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="px-5 py-4 space-y-4">
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1.5">System Instruction</p>
                <p className="font-mono text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 rounded-md p-3 border border-slate-100">
                  {activeTemplate.systemInstruction}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1.5">Prompt Body</p>
                <pre className="font-mono text-xs text-slate-900 leading-relaxed whitespace-pre-wrap bg-slate-50 rounded-md p-3 border border-slate-100 overflow-x-auto">
                  {compiledPrompt}
                </pre>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800" role="alert">
              {error}
            </div>
          )}

          {output && (
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-slate-200 bg-slate-50/70">
                <h3 className="text-xs font-medium text-slate-900">Generated Output</h3>
                <CopyButton text={output} label="Copy output" variant="ghost" />
              </div>
              <pre className="px-5 py-4 text-xs font-sans text-slate-800 leading-relaxed whitespace-pre-wrap overflow-x-auto">
                {output}
              </pre>
            </div>
          )}
        </section>
      </div>

      {/* Active Pack Psychology Notes */}
      <section className="pt-6 border-t border-slate-200 space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Why This Pack Converts — Prompt Psychology Logic
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          {pack.promptDocs.psychologyNotes}
        </p>
      </section>
    </div>
  );
}
