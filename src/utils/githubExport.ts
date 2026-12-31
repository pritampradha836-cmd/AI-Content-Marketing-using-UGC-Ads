import JSZip from 'jszip';
import { UGCAdPack } from '../types';

export interface ExportFile {
  path: string;
  label: string;
  language: 'markdown' | 'json';
  content: string;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'ugc-ad-pack';
}

export function buildGitHubFiles(pack: UGCAdPack): ExportFile[] {
  const repoSlug = `${slugify(pack.brandName)}-ugc-ad-pack`;
  const starredHooks = pack.hooks.filter((h) => h.starred);

  const readme = `# ${pack.brandName} — UGC Ad Content Pack

**Product / Service:** ${pack.productName}  
**Brand Type:** ${pack.brandType}  
**Market / Location:** ${pack.locationOrMarket}  
**Target Platforms:** ${pack.platforms.join(' · ')}  
**Voice & Tone:** ${pack.tone}  
**Created:** ${pack.createdAt}

## Campaign Summary

${pack.summary}

## Core Creative Brief

- **Target Audience:** ${pack.targetAudience}
- **Core Problem Solved:** ${pack.coreProblem}
- **Solution & Proof:** ${pack.keySolution}
- **Conversion Offer / CTA:** ${pack.offerOrCta}

## Repository Structure

\`\`\`text
${repoSlug}/
├── README.md                    # Campaign overview & brief
├── prompts/
│   └── system-prompts.md        # Reusable prompt templates & psychology logic
├── outputs/
│   ├── hooks-and-ctas.md        # ${pack.hooks.length} scroll-stopping hooks + ${pack.ctaBank.length} CTAs
│   ├── ugc-scripts.md           # ${pack.scripts.length} full 6-beat scripts with CapCut & AI B-roll notes
│   └── social-showcase.md       # Instagram (@future_interns) & LinkedIn showcase posts
└── data/
    └── pack.json                # Structured JSON export for automation
\`\`\`

## Ad Psychology Notes

${pack.promptDocs.psychologyNotes}

## How to Reuse This Prompt System

1. Open \`prompts/system-prompts.md\`.
2. Swap the variable values (\`{{brandName}}\`, \`{{coreProblem}}\`, \`{{keySolution}}\`, etc.) for any new client brief.
3. Run the prompt inside Gemini, ChatGPT, or Claude to generate platform-adapted UGC scripts.
4. Film vertically on an iPhone in natural daylight and edit in CapCut using the included pacing notes.

---

*Built as an agency-ready AI Content Marketing deliverable (Task 2 · Future Interns).*
`;

  const promptsMd = `# Structured Prompt System — ${pack.brandName}

## System Instruction

\`\`\`text
${pack.promptDocs.systemPrompt}
\`\`\`

## Reusable User Prompt Template

\`\`\`text
${pack.promptDocs.userPromptTemplate}
\`\`\`

## Variables Used for This Pack

| Variable | Value |
| --- | --- |
${Object.entries(pack.promptDocs.variablesUsed)
  .map(([k, v]) => `| \`{{${k}}}\` | ${v.replace(/\|/g, '\\|')} |`)
  .join('\n')}

## Conversion Psychology Notes

${pack.promptDocs.psychologyNotes}
`;

  const hooksMd = `# Hooks & CTAs — ${pack.brandName} (${pack.productName})
${
  starredHooks.length > 0
    ? `\n## Shortlisted Winning Hooks (${starredHooks.length})\n\n${starredHooks
        .map((h, i) => `${i + 1}. **[${h.trigger} · ${h.platformFit}]** "${h.text}"`)
        .join('\n')}\n`
    : ''
}
## Scroll-Stopping Hooks (${pack.hooks.length})

${pack.hooks
  .map(
    (h, idx) => `### ${idx + 1}. ${h.starred ? '★ ' : ''}${h.trigger} · ${h.platformFit}

- **Spoken Hook:** "${h.text}"
- **Visual Cue (Frame 1):** ${h.visualCue}
- **On-Screen Text:** ${h.onScreenText}
`,
  )
  .join('\n')}

## Low-Friction CTA Bank (${pack.ctaBank.length})

${pack.ctaBank.map((cta, idx) => `${idx + 1}. ${cta}`).join('\n')}
`;

  const scriptsMd = `# UGC Ad Scripts — ${pack.brandName} (${pack.productName})

${pack.scripts
  .map(
    (s, idx) => `## Script ${idx + 1}: ${s.title}

- **Platform:** ${s.platform}
- **Duration:** ${s.duration}
- **Angle:** ${s.angle}
- **Creator Persona:** ${s.creatorPersona}

| Stage | Time | Spoken Line | Visual Direction | On-Screen Text |
| --- | --- | --- | --- | --- |
${s.beats
  .map(
    (b) =>
      `| ${b.stage} | ${b.timeRange} | ${b.spokenLine.replace(/\|/g, '\\|')} | ${b.visualDirection.replace(/\|/g, '\\|')} | ${b.onScreenText.replace(/\|/g, '\\|')} |`,
  )
  .join('\n')}

**CapCut Editing Notes:** ${s.editingNotes}

**Runway / Pika AI B-Roll Idea:** ${s.aiVideoIdea}

**Post Caption:**
> ${s.caption}

**Hashtags:** ${s.hashtags.join(' ')}

**Primary CTA:** ${s.ctaLine}

---
`,
  )
  .join('\n')}
`;

  const socialMd = `# Social Showcase Copy — ${pack.brandName}

## Instagram Post Caption (Tag @future_interns)

\`\`\`text
${pack.socialShowcase.instagramCaption}
\`\`\`

## LinkedIn Case Study Post (Tag Future Interns)

\`\`\`text
${pack.socialShowcase.linkedinPost}
\`\`\`
`;

  return [
    { path: 'README.md', label: 'README.md', language: 'markdown', content: readme },
    { path: 'prompts/system-prompts.md', label: 'prompts/system-prompts.md', language: 'markdown', content: promptsMd },
    { path: 'outputs/hooks-and-ctas.md', label: 'outputs/hooks-and-ctas.md', language: 'markdown', content: hooksMd },
    { path: 'outputs/ugc-scripts.md', label: 'outputs/ugc-scripts.md', language: 'markdown', content: scriptsMd },
    { path: 'outputs/social-showcase.md', label: 'outputs/social-showcase.md', language: 'markdown', content: socialMd },
    {
      path: 'data/pack.json',
      label: 'data/pack.json',
      language: 'json',
      content: JSON.stringify(pack, null, 2),
    },
  ];
}

export function buildCombinedMarkdown(pack: UGCAdPack): string {
  const files = buildGitHubFiles(pack).filter((f) => f.language === 'markdown');
  return files.map((f) => `<!-- FILE: ${f.path} -->\n\n${f.content}`).join('\n\n========================================\n\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadRepositoryZip(pack: UGCAdPack): Promise<void> {
  const repoSlug = `${slugify(pack.brandName)}-ugc-ad-pack`;
  const zip = new JSZip();
  const root = zip.folder(repoSlug);
  if (!root) return;

  const files = buildGitHubFiles(pack);
  for (const file of files) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${repoSlug}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
