export type BrandType = 'D2C Brand' | 'Local Business' | 'SaaS Tool' | 'Creator Brand';

export type Platform = 'Instagram Reels' | 'Facebook Ads' | 'YouTube Shorts';

export type HookTrigger =
  | 'Pattern Interrupt'
  | 'Relatable Pain'
  | 'Curiosity Gap'
  | 'Contrarian'
  | 'Social Proof';

export type AdTone =
  | 'Raw & Honest Friend'
  | 'Founder Story'
  | 'Dry Humor & Relatable'
  | 'Calm Tutorial'
  | 'Direct & Skeptical Reviewer';

export interface UGCHook {
  id: string;
  trigger: HookTrigger;
  text: string;
  visualCue: string;
  onScreenText: string;
  platformFit: Platform;
  starred?: boolean;
}

export interface ScriptBeat {
  stage: 'Hook' | 'Problem' | 'Agitation' | 'Solution' | 'Proof' | 'CTA';
  timeRange: string;
  spokenLine: string;
  visualDirection: string;
  onScreenText: string;
}

export interface UGCScript {
  id: string;
  title: string;
  platform: Platform;
  duration: string;
  angle: string;
  creatorPersona: string;
  beats: ScriptBeat[];
  editingNotes: string;
  aiVideoIdea: string;
  caption: string;
  hashtags: string[];
  ctaLine: string;
}

export interface PromptDocumentation {
  systemPrompt: string;
  userPromptTemplate: string;
  variablesUsed: Record<string, string>;
  psychologyNotes: string;
}

export interface SocialShowcase {
  instagramCaption: string;
  linkedinPost: string;
}

export interface ClientPitch {
  coldEmailSubject: string;
  coldEmailBody: string;
  instagramDm: string;
  whatsappMessage: string;
}

export interface UGCAdPack {
  id: string;
  isStarter?: boolean;
  createdAt: string;
  brandName: string;
  productName: string;
  brandType: BrandType;
  locationOrMarket: string;
  targetAudience: string;
  coreProblem: string;
  keySolution: string;
  offerOrCta: string;
  tone: AdTone;
  platforms: Platform[];
  imageUrl?: string;
  summary: string;
  hooks: UGCHook[];
  scripts: UGCScript[];
  ctaBank: string[];
  promptDocs: PromptDocumentation;
  socialShowcase: SocialShowcase;
  clientPitch?: ClientPitch;
}

export interface BriefFormValues {
  brandName: string;
  productName: string;
  brandType: BrandType;
  locationOrMarket: string;
  targetAudience: string;
  coreProblem: string;
  keySolution: string;
  offerOrCta: string;
  tone: AdTone;
  platforms: Platform[];
}

export interface PromptTemplate {
  id: string;
  name: string;
  brandType: BrandType | 'All Brands';
  goal: string;
  description: string;
  systemInstruction: string;
  template: string;
  variables: string[];
}
