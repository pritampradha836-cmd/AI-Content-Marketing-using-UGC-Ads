import { PromptTemplate } from '../types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl-d2c-script',
    name: 'D2C Problem-Solution-CTA Script',
    brandType: 'D2C Brand',
    goal: 'Full 30-second vertical video script ready for creators',
    description:
      'Turns any physical D2C product brief into a natural iPhone-style testimonial with sensory proof and a low-friction trial offer.',
    systemInstruction:
      'You are a senior UGC scriptwriter for performance D2C brands. Write like a real buyer talking candidly to their camera. Never use "game-changer", "elevate", "unlock", "seamless", or "must-have". Every sentence must sound effortless when spoken out loud.',
    template: `Write a 25-35 second UGC ad script for {{brandName}}'s {{productName}}.

Target buyer: {{targetAudience}}
Core frustration: {{coreProblem}}
Product mechanism / difference: {{keySolution}}
Voice tone: {{tone}}
Target platform: {{platform}}
Offer / CTA: {{offerOrCta}}

Format strictly into 6 beats with realistic timestamps:
1. Hook (0:00–0:03) — pattern interrupt or relatable confession
2. Problem (0:03–0:09) — everyday annoyance
3. Agitation (0:09–0:13) — cost of ignoring it or bad alternatives tried
4. Solution (0:13–0:20) — tangible physical demo
5. Proof (0:20–0:25) — honest sensory observation after real use
6. CTA (0:25–0:30) — calm, low-friction invitation

Include: Spoken Line, iPhone Visual Direction, On-Screen Text (max 6 words), plus one CapCut editing tip.`,
    variables: ['brandName', 'productName', 'targetAudience', 'coreProblem', 'keySolution', 'tone', 'platform', 'offerOrCta'],
  },
  {
    id: 'tpl-local-business',
    name: 'Local Business Footfall Ad',
    brandType: 'Local Business',
    goal: 'Drive DM, WhatsApp, or in-store consultation bookings',
    description:
      'Built for salons, cafes, gyms, dental clinics, and studios. Uses neighborhood anchors and removes unspoken pricing/trust fears.',
    systemInstruction:
      'You write high-converting hyper-local UGC ad scripts for neighborhood businesses. Avoid glossy billboard language. Mention real local climate/commute cues and tackle hidden checkout fears honestly.',
    template: `Create 2 short-form UGC ad scripts (20–30 sec) for a local business:

Business: {{brandName}} located in {{locationOrMarket}}
Core service: {{productName}}
Who walks in: {{targetAudience}}
Why locals hesitate to book: {{coreProblem}}
What builds instant trust: {{keySolution}}
Primary platform: {{platform}}
Booking CTA: {{offerOrCta}}

Include spoken voiceover, handheld visual cues inside the location, on-screen location tag, and a DM/WhatsApp-ready caption.`,
    variables: ['brandName', 'locationOrMarket', 'productName', 'targetAudience', 'coreProblem', 'keySolution', 'platform', 'offerOrCta'],
  },
  {
    id: 'tpl-saas-screen',
    name: 'SaaS Pain-to-Trial Script',
    brandType: 'SaaS Tool',
    goal: 'Convert busy professionals to a card-free trial',
    description:
      'Translates invisible software features into a sharp before/after workflow contrast with tight screen-recording guidance.',
    systemInstruction:
      'You are a B2B SaaS UGC creative director. Strip out all corporate buzzwords ("synergy", "leverage", "streamline", "revolutionary"). Focus on one vivid moment of work friction and a calm, skeptical screen demo.',
    template: `Write a crisp 25–35 second UGC ad script for {{brandName}} ({{productName}}).

User persona: {{targetAudience}}
Daily workflow headache: {{coreProblem}}
How it fixes it simply: {{keySolution}}
Tone: {{tone}}
Platform: {{platform}}
Low-friction CTA: {{offerOrCta}}

Break into:
- Scroll-stopping hook (first 3 sec)
- Specific pain & failed workaround
- Clean UI demo moment (tell editor exactly what to crop)
- Honest result statement
- Trial CTA + post caption with 4 relevant hashtags.`,
    variables: ['brandName', 'productName', 'targetAudience', 'coreProblem', 'keySolution', 'tone', 'platform', 'offerOrCta'],
  },
  {
    id: 'tpl-hook-matrix',
    name: 'Scroll-Stopping Hook Variation Matrix',
    brandType: 'All Brands',
    goal: 'Rapidly split-test 10 opening lines for the same ad body',
    description:
      'Generates 10 modular 1–3 second opening hooks across 5 distinct psychological triggers so media buyers can test winners cheaply.',
    systemInstruction:
      'You are a paid social hook specialist focused on 3-second thumbstop rate. Every hook must feel unscripted, specific, and visually filmable in one take with an iPhone.',
    template: `Generate 10 distinct 1–3 second UGC video hooks for {{brandName}} — {{productName}} ({{brandType}}).

Target audience: {{targetAudience}}
Core problem: {{coreProblem}}
Platform: {{platform}}

Provide 2 hooks for each psychological trigger:
1. Pattern Interrupt
2. Relatable Pain
3. Curiosity Gap
4. Contrarian Take
5. Social Proof

For every hook return: exact spoken line, physical visual action in frame 1, and on-screen text (max 6 words).`,
    variables: ['brandName', 'productName', 'brandType', 'targetAudience', 'coreProblem', 'platform'],
  },
];
