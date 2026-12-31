import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
    (err as Error & { status?: number }).status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; statusCode?: number; message?: string };
  const rawMessage = errObj?.message || 'Unexpected server error while calling Gemini API.';
  const status = errObj?.status || errObj?.statusCode || 500;

  if (rawMessage.includes('API_KEY_INVALID') || status === 400 && rawMessage.toLowerCase().includes('api key')) {
    return { status: 400, message: 'Invalid API key. Please verify your GEMINI_API_KEY in Settings > Secrets.' };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return { status: 403, message: 'Permission denied by Gemini API. Check your key in Settings > Secrets.' };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return { status: 429, message: 'API rate limit or quota reached. Please wait a moment and try again.' };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

function safeParseJson<T>(raw: string | undefined, fallbackMsg: string): T {
  if (!raw) {
    throw new Error(fallbackMsg);
  }
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(trimmed) as T;
}

const SYSTEM_BASE = `You are a senior UGC (User-Generated Content) creative strategist and paid social scriptwriter at a performance marketing agency.
Your writing sounds like a REAL human talking to their iPhone camera — raw, natural, conversational, slightly imperfect, zero corporate buzzwords, zero infomercial hype.
BANNED phrases: "game-changer", "revolutionize", "unlock", "elevate", "seamless", "look no further", "transform your life", "must-have", "say goodbye to".
Always follow proven direct-response psychology: specific relatable pain -> skeptical hesitation -> real moment of discovery -> concrete sensory/tangible outcome -> low-friction CTA.
Keep sentences punchy and speakable out loud.`;

const app = express();
app.use(express.json({ limit: '2mb' }));

app.post('/api/generate-pack', async (req: Request, res: Response) => {
  try {
    const {
      brandName,
      productName,
      brandType,
      locationOrMarket,
      targetAudience,
      coreProblem,
      keySolution,
      offerOrCta,
      tone,
      platforms,
    } = req.body ?? {};

    if (!brandName?.trim() || !productName?.trim() || !coreProblem?.trim() || !keySolution?.trim()) {
      res.status(400).json({ error: 'Please fill in brand name, product name, core problem, and solution.' });
      return;
    }

    const activePlatforms: string[] = Array.isArray(platforms) && platforms.length > 0
      ? platforms.slice(0, 3)
      : ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'];

    const userPrompt = `Build a complete, agency-ready UGC Ad Content Pack for this real business brief:

Brand Name: ${brandName.trim()}
Product / Service: ${productName.trim()}
Brand Type: ${brandType || 'D2C Brand'}
Location / Market: ${locationOrMarket?.trim() || 'Online / Global'}
Target Audience: ${targetAudience?.trim() || 'Everyday buyers dealing with this problem'}
Core Pain Point: ${coreProblem.trim()}
Solution / Why It Works: ${keySolution.trim()}
Offer / CTA Goal: ${offerOrCta?.trim() || 'Try it today via link in bio'}
Voice & Tone: ${tone || 'Raw & Honest Friend'}
Target Platforms: ${activePlatforms.join(', ')}

Deliverables required in strict JSON:
1. "summary": 2 concise sentences summarizing the creative angle and why it converts for this brand type.
2. "hooks": Exactly 6 scroll-stopping opening hooks (first 1-3 seconds) covering Pattern Interrupt, Relatable Pain, Curiosity Gap, Contrarian, and Social Proof. Include visualCue, onScreenText (max 6 words), and best platformFit.
3. "scripts": Exactly 3 complete short-form UGC ad scripts tailored to: ${activePlatforms.join(', ')} (if fewer than 3 platforms provided, create distinct angles across the chosen platform(s)). Each script must be 20-45 seconds, follow 6 beats (Hook, Problem, Agitation, Solution, Proof, CTA) with realistic timeRange, speakable spokenLine, iPhone-native visualDirection, punchy onScreenText, practical CapCut editingNotes, one Runway/Pika B-roll aiVideoIdea, an authentic post caption, 4-6 relevant hashtags, and a natural ctaLine.
4. "ctaBank": 5 short, varied low-friction conversion CTAs tailored to ${brandType || 'D2C Brand'}.
5. "psychologyNotes": 2-3 sentences explaining the hook psychology, objection handling, and platform pacing decisions used in this pack.
6. "socialShowcase":
   - "instagramCaption": Ready-to-post Instagram showcase caption explaining the product chosen, the problem solved, and tagging @future_interns with clean hashtags.
   - "linkedinPost": Ready-to-post LinkedIn case study post explaining the business type, problem solved, how AI structured prompting helped build reusable agency deliverables, and tagging Future Interns.`;

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: SYSTEM_BASE,
      input: userPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            hooks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  trigger: {
                    type: 'string',
                    enum: ['Pattern Interrupt', 'Relatable Pain', 'Curiosity Gap', 'Contrarian', 'Social Proof'],
                  },
                  text: { type: 'string' },
                  visualCue: { type: 'string' },
                  onScreenText: { type: 'string' },
                  platformFit: {
                    type: 'string',
                    enum: ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'],
                  },
                },
                required: ['trigger', 'text', 'visualCue', 'onScreenText', 'platformFit'],
              },
            },
            scripts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  platform: {
                    type: 'string',
                    enum: ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'],
                  },
                  duration: { type: 'string' },
                  angle: { type: 'string' },
                  creatorPersona: { type: 'string' },
                  beats: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        stage: {
                          type: 'string',
                          enum: ['Hook', 'Problem', 'Agitation', 'Solution', 'Proof', 'CTA'],
                        },
                        timeRange: { type: 'string' },
                        spokenLine: { type: 'string' },
                        visualDirection: { type: 'string' },
                        onScreenText: { type: 'string' },
                      },
                      required: ['stage', 'timeRange', 'spokenLine', 'visualDirection', 'onScreenText'],
                    },
                  },
                  editingNotes: { type: 'string' },
                  aiVideoIdea: { type: 'string' },
                  caption: { type: 'string' },
                  hashtags: { type: 'array', items: { type: 'string' } },
                  ctaLine: { type: 'string' },
                },
                required: [
                  'title',
                  'platform',
                  'duration',
                  'angle',
                  'creatorPersona',
                  'beats',
                  'editingNotes',
                  'aiVideoIdea',
                  'caption',
                  'hashtags',
                  'ctaLine',
                ],
              },
            },
            ctaBank: { type: 'array', items: { type: 'string' } },
            psychologyNotes: { type: 'string' },
            socialShowcase: {
              type: 'object',
              properties: {
                instagramCaption: { type: 'string' },
                linkedinPost: { type: 'string' },
              },
              required: ['instagramCaption', 'linkedinPost'],
            },
          },
          required: ['summary', 'hooks', 'scripts', 'ctaBank', 'psychologyNotes', 'socialShowcase'],
        },
      },
    });

    const parsed = safeParseJson<{
      summary: string;
      hooks: Array<{
        trigger: string;
        text: string;
        visualCue: string;
        onScreenText: string;
        platformFit: string;
      }>;
      scripts: Array<{
        title: string;
        platform: string;
        duration: string;
        angle: string;
        creatorPersona: string;
        beats: Array<{
          stage: string;
          timeRange: string;
          spokenLine: string;
          visualDirection: string;
          onScreenText: string;
        }>;
        editingNotes: string;
        aiVideoIdea: string;
        caption: string;
        hashtags: string[];
        ctaLine: string;
      }>;
      ctaBank: string[];
      psychologyNotes: string;
      socialShowcase: { instagramCaption: string; linkedinPost: string };
    }>(interaction.output_text, 'Gemini returned an empty response while generating the ad pack.');

    const nowId = Date.now().toString(36);
    const pack = {
      id: `pack-${nowId}`,
      isStarter: false,
      createdAt: new Date().toISOString().slice(0, 10),
      brandName: brandName.trim(),
      productName: productName.trim(),
      brandType: brandType || 'D2C Brand',
      locationOrMarket: locationOrMarket?.trim() || 'Online / Global',
      targetAudience: targetAudience?.trim() || 'Everyday buyers',
      coreProblem: coreProblem.trim(),
      keySolution: keySolution.trim(),
      offerOrCta: offerOrCta?.trim() || 'Check link in bio',
      tone: tone || 'Raw & Honest Friend',
      platforms: activePlatforms,
      summary: parsed.summary,
      hooks: parsed.hooks.map((h, i) => ({ ...h, id: `hook-${nowId}-${i}` })),
      scripts: parsed.scripts.map((s, i) => ({ ...s, id: `script-${nowId}-${i}` })),
      ctaBank: parsed.ctaBank,
      promptDocs: {
        systemPrompt: SYSTEM_BASE,
        userPromptTemplate: `Brand: {{brandName}} ({{brandType}})\nProduct: {{productName}}\nMarket: {{locationOrMarket}}\nAudience: {{targetAudience}}\nProblem: {{coreProblem}}\nSolution: {{keySolution}}\nTone: {{tone}}\nPlatforms: {{platforms}}\nOffer/CTA: {{offerOrCta}}\n\nGenerate 6 hooks across 5 psychological triggers, 3 platform-specific 6-beat Problem-Solution-CTA UGC scripts with CapCut & Runway/Pika B-roll ideas, 5 low-friction CTAs, and social showcase copy.`,
        variablesUsed: {
          brandName: brandName.trim(),
          productName: productName.trim(),
          brandType: brandType || 'D2C Brand',
          locationOrMarket: locationOrMarket?.trim() || 'Online / Global',
          targetAudience: targetAudience?.trim() || 'Everyday buyers',
          coreProblem: coreProblem.trim(),
          keySolution: keySolution.trim(),
          offerOrCta: offerOrCta?.trim() || 'Check link in bio',
          tone: tone || 'Raw & Honest Friend',
          platforms: activePlatforms.join(', '),
        },
        psychologyNotes: parsed.psychologyNotes,
      },
      socialShowcase: parsed.socialShowcase,
    };

    res.json({ pack });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/generate-hooks', async (req: Request, res: Response) => {
  try {
    const { brandName, productName, brandType, coreProblem, targetAudience, trigger, platform } = req.body ?? {};
    if (!productName?.trim() || !coreProblem?.trim()) {
      res.status(400).json({ error: 'Product name and core problem are required to generate hooks.' });
      return;
    }

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: SYSTEM_BASE,
      input: `Generate 5 distinct scroll-stopping 1-to-3 second UGC video hooks for:
Brand: ${brandName || 'Brand'} (${brandType || 'D2C Brand'})
Product: ${productName}
Target Audience: ${targetAudience || 'Everyday customers'}
Core Pain: ${coreProblem}
Requested Psychological Trigger: ${trigger || 'All mixed triggers'}
Primary Platform: ${platform || 'Instagram Reels'}

Make every hook sound like a real creator speaking candidly on camera. Include concrete visualCue and punchy 3-6 word onScreenText.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            hooks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  trigger: {
                    type: 'string',
                    enum: ['Pattern Interrupt', 'Relatable Pain', 'Curiosity Gap', 'Contrarian', 'Social Proof'],
                  },
                  text: { type: 'string' },
                  visualCue: { type: 'string' },
                  onScreenText: { type: 'string' },
                  platformFit: {
                    type: 'string',
                    enum: ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'],
                  },
                },
                required: ['trigger', 'text', 'visualCue', 'onScreenText', 'platformFit'],
              },
            },
          },
          required: ['hooks'],
        },
      },
    });

    const parsed = safeParseJson<{
      hooks: Array<{
        trigger: string;
        text: string;
        visualCue: string;
        onScreenText: string;
        platformFit: string;
      }>;
    }>(interaction.output_text, 'Gemini returned an empty response while generating hooks.');

    const nowId = Date.now().toString(36);
    res.json({
      hooks: parsed.hooks.map((h, i) => ({ ...h, id: `hook-${nowId}-${i}` })),
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/run-prompt', async (req: Request, res: Response) => {
  try {
    const { systemInstruction, promptText } = req.body ?? {};
    if (!promptText?.trim()) {
      res.status(400).json({ error: 'Prompt text cannot be empty.' });
      return;
    }

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction?.trim() || SYSTEM_BASE,
      input: promptText.trim(),
      store: false,
    });

    if (!interaction.output_text) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    res.json({ output: interaction.output_text });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/generate-social', async (req: Request, res: Response) => {
  try {
    const { brandName, productName, brandType, coreProblem, keySolution, channel } = req.body ?? {};
    if (!brandName?.trim() || !productName?.trim()) {
      res.status(400).json({ error: 'Brand name and product name are required.' });
      return;
    }

    const targetChannel = channel === 'linkedin' ? 'LinkedIn' : 'Instagram';
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'You write sharp, authentic, zero-fluff social media showcase posts for marketers building public portfolios. Never sound boastful or overly robotic.',
      input: targetChannel === 'Instagram'
        ? `Write a concise Instagram post caption showcasing a UGC Ad Content Pack built for "${brandName} — ${productName}" (${brandType}).
Briefly explain:
- What product/business was chosen
- What problem the ad solves
- Why the UGC hook/script approach feels human instead of salesy
Must tag @future_interns clearly. Keep it crisp (100-150 words) with 5 relevant hashtags at the bottom. Return plain text only.`
        : `Write a sharp LinkedIn post showcasing a UGC Ad Content Pack built for "${brandName} — ${productName}" (${brandType}).
Cover:
- Business type chosen
- Specific customer problem solved (${coreProblem})
- Solution highlighted (${keySolution})
- How structured AI prompting produced reusable hooks, scripts, CTAs, and GitHub-documented agency deliverables
Tag Future Interns naturally at the end. Keep paragraphs short and scannable (140-200 words). Return plain text only.`,
      store: false,
    });

    if (!interaction.output_text) {
      res.status(502).json({ error: 'Gemini returned an empty response.' });
      return;
    }

    res.json({ text: interaction.output_text.trim() });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/adapt-script', async (req: Request, res: Response) => {
  try {
    const {
      brandName,
      productName,
      brandType,
      coreProblem,
      keySolution,
      offerOrCta,
      sourceScript,
      targetPlatform,
      targetTone,
      targetDuration,
    } = req.body ?? {};

    if (!brandName?.trim() || !sourceScript?.title || !Array.isArray(sourceScript?.beats)) {
      res.status(400).json({ error: 'Valid source script and brand details are required.' });
      return;
    }

    const platform = targetPlatform || sourceScript.platform || 'Instagram Reels';
    const tone = targetTone || 'Raw & Honest Friend';
    const duration = targetDuration || '25 sec';

    const sourceSummary = sourceScript.beats
      .map((b: { stage: string; timeRange: string; spokenLine: string }) => `${b.stage} (${b.timeRange}): "${b.spokenLine}"`)
      .join('\n');

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: SYSTEM_BASE,
      input: `Adapt and rewrite this UGC ad script for a new variation.

Brand: ${brandName} (${brandType || 'D2C Brand'})
Product: ${productName || ''}
Core Problem: ${coreProblem || ''}
Solution: ${keySolution || ''}
Offer/CTA: ${offerOrCta || ''}

Original Script Title: ${sourceScript.title}
Original Beats:
${sourceSummary}

Rewrite targets:
- Target Platform: ${platform}
- Target Voice & Tone: ${tone}
- Target Duration: ${duration}

Keep it genuinely human, fresh, and tailored to ${platform} viewer pacing. Include 6 beats (Hook, Problem, Agitation, Solution, Proof, CTA) with accurate time ranges that fit ${duration}.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            platform: {
              type: 'string',
              enum: ['Instagram Reels', 'Facebook Ads', 'YouTube Shorts'],
            },
            duration: { type: 'string' },
            angle: { type: 'string' },
            creatorPersona: { type: 'string' },
            beats: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  stage: {
                    type: 'string',
                    enum: ['Hook', 'Problem', 'Agitation', 'Solution', 'Proof', 'CTA'],
                  },
                  timeRange: { type: 'string' },
                  spokenLine: { type: 'string' },
                  visualDirection: { type: 'string' },
                  onScreenText: { type: 'string' },
                },
                required: ['stage', 'timeRange', 'spokenLine', 'visualDirection', 'onScreenText'],
              },
            },
            editingNotes: { type: 'string' },
            aiVideoIdea: { type: 'string' },
            caption: { type: 'string' },
            hashtags: { type: 'array', items: { type: 'string' } },
            ctaLine: { type: 'string' },
          },
          required: [
            'title',
            'platform',
            'duration',
            'angle',
            'creatorPersona',
            'beats',
            'editingNotes',
            'aiVideoIdea',
            'caption',
            'hashtags',
            'ctaLine',
          ],
        },
      },
    });

    const parsed = safeParseJson<Record<string, unknown>>(
      interaction.output_text,
      'Gemini returned an empty response while adapting the script.',
    );

    const script = {
      ...parsed,
      id: `script-${Date.now().toString(36)}`,
    };

    res.json({ script });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/generate-pitch', async (req: Request, res: Response) => {
  try {
    const {
      brandName,
      productName,
      brandType,
      locationOrMarket,
      coreProblem,
      hooksCount,
      scriptsCount,
      sampleHook,
    } = req.body ?? {};

    if (!brandName?.trim() || !productName?.trim()) {
      res.status(400).json({ error: 'Brand name and product name are required.' });
      return;
    }

    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You write concise, respectful, zero-spam client outreach messages for freelance UGC scriptwriters and AI content marketers. Never sound desperate or salesy. Lead with real value — reference the actual sample hook written for their brand.',
      input: `Draft 3 ready-to-send client pitch messages pitching a custom UGC Ad Script Package to the founder/manager of "${brandName}" (${brandType || 'D2C Brand'}, ${locationOrMarket || 'Online'}).

Product / Service: ${productName}
Customer problem we addressed: ${coreProblem || ''}
Free sample work already prepared: ${scriptsCount || 3} scripts and ${hooksCount || 6} scroll-stopping hooks
Example opening hook: "${sampleHook || ''}"

Deliver in strict JSON:
1. "coldEmailSubject": crisp, un-spammy subject line (max 8 words)
2. "coldEmailBody": 110–150 word email pitching the pack with clear low-friction next step (reply to see the scripts, no pushy calendar links)
3. "instagramDm": friendly 45–65 word DM mentioning the free sample hook
4. "whatsappMessage": concise 50–75 word WhatsApp message suited for a local business owner or founder.`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            coldEmailSubject: { type: 'string' },
            coldEmailBody: { type: 'string' },
            instagramDm: { type: 'string' },
            whatsappMessage: { type: 'string' },
          },
          required: ['coldEmailSubject', 'coldEmailBody', 'instagramDm', 'whatsappMessage'],
        },
      },
    });

    const pitch = safeParseJson<{
      coldEmailSubject: string;
      coldEmailBody: string;
      instagramDm: string;
      whatsappMessage: string;
    }>(interaction.output_text, 'Gemini returned an empty response while generating outreach pitch.');

    res.json({ pitch });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hookcraft server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
