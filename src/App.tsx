import { useEffect, useState } from 'react';
import {
  FileCode2,
  FolderGit2,
  Layers,
  Menu,
  Plus,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { AdPackView } from './components/AdPackView';
import { GitHubExportView } from './components/GitHubExportView';
import { HookLabView } from './components/HookLabView';
import { NewPackModal } from './components/NewPackModal';
import { PromptSystemView } from './components/PromptSystemView';
import { SocialShowcaseView } from './components/SocialShowcaseView';
import { STARTER_PACKS } from './data/starterPacks';
import { SocialShowcase, UGCAdPack, UGCHook } from './types';

type StudioTab = 'pack' | 'hooks' | 'prompts' | 'export' | 'social';

const STORAGE_KEY = 'hookcraft_custom_packs_v1';

const NAV_ITEMS: Array<{ id: StudioTab; label: string; icon: typeof Layers }> = [
  { id: 'pack', label: 'Ad Pack Studio', icon: Layers },
  { id: 'hooks', label: 'Hook Lab', icon: Sparkles },
  { id: 'prompts', label: 'Prompt System', icon: FileCode2 },
  { id: 'export', label: 'GitHub Export', icon: FolderGit2 },
  { id: 'social', label: 'Social Showcase', icon: Share2 },
];

function loadCustomPacks(): UGCAdPack[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [customPacks, setCustomPacks] = useState<UGCAdPack[]>(() => loadCustomPacks());
  const [activePackId, setActivePackId] = useState<string>(STARTER_PACKS[0].id);
  const [activeTab, setActiveTab] = useState<StudioTab>('pack');
  const [newPackOpen, setNewPackOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [starterOverrides, setStarterOverrides] = useState<Record<string, UGCAdPack>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customPacks));
    } catch {
      // Ignore storage quota issues quietly
    }
  }, [customPacks]);

  const allPacks: UGCAdPack[] = [
    ...customPacks,
    ...STARTER_PACKS.map((sp) => starterOverrides[sp.id] || sp),
  ];

  const activePack = allPacks.find((p) => p.id === activePackId) || allPacks[0];

  const handleCreatedPack = (pack: UGCAdPack) => {
    setCustomPacks((prev) => [pack, ...prev]);
    setActivePackId(pack.id);
    setActiveTab('pack');
  };

  const handleDeletePack = (id: string) => {
    setCustomPacks((prev) => prev.filter((p) => p.id !== id));
    if (activePackId === id) {
      setActivePackId(STARTER_PACKS[0].id);
    }
  };

  const handleAddHooks = (packId: string, newHooks: UGCHook[]) => {
    const isCustom = customPacks.some((p) => p.id === packId);
    if (isCustom) {
      setCustomPacks((prev) =>
        prev.map((p) => (p.id === packId ? { ...p, hooks: [...newHooks, ...p.hooks] } : p)),
      );
      return;
    }
    const base = starterOverrides[packId] || STARTER_PACKS.find((p) => p.id === packId);
    if (base) {
      setStarterOverrides((prev) => ({
        ...prev,
        [packId]: { ...base, hooks: [...newHooks, ...base.hooks] },
      }));
    }
  };

  const handleUpdateSocial = (packId: string, socialShowcase: SocialShowcase) => {
    const isCustom = customPacks.some((p) => p.id === packId);
    if (isCustom) {
      setCustomPacks((prev) =>
        prev.map((p) => (p.id === packId ? { ...p, socialShowcase } : p)),
      );
      return;
    }
    const base = starterOverrides[packId] || STARTER_PACKS.find((p) => p.id === packId);
    if (base) {
      setStarterOverrides((prev) => ({
        ...prev,
        [packId]: { ...base, socialShowcase },
      }));
    }
  };

  const selectPack = (id: string) => {
    setActivePackId(id);
    setMobileNavOpen(false);
  };

  const selectTab = (tab: StudioTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Ad Pack Studio';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Brand Wordmark */}
      <div className="h-[60px] flex items-center justify-between px-5 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => selectTab('pack')}
          className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Hookcraft
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Workspace Navigation */}
      <nav aria-label="Studio sections" className="px-3 py-4 space-y-1 border-b border-slate-200 shrink-0">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-blue-700 border border-slate-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Saved Ad Packs Library */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-medium text-slate-500">Ad Packs</span>
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              setNewPackOpen(true);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New</span>
          </button>
        </div>

        <div className="space-y-1">
          {customPacks.map((pack) => {
            const active = pack.id === activePack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => selectPack(pack.id)}
                className={`w-full text-left rounded-md px-3 py-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border border-slate-200 text-slate-900'
                    : 'border border-transparent text-slate-700 hover:bg-slate-100'
                }`}
              >
                <p className="text-xs font-medium truncate">{pack.brandName}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {pack.brandType} · Custom
                </p>
              </button>
            );
          })}

          {STARTER_PACKS.map((sp) => {
            const pack = starterOverrides[sp.id] || sp;
            const active = pack.id === activePack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => selectPack(pack.id)}
                className={`w-full text-left rounded-md px-3 py-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white border border-slate-200 text-slate-900'
                    : 'border border-transparent text-slate-700 hover:bg-slate-100'
                }`}
              >
                <p className="text-xs font-medium truncate">{pack.brandName}</p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {pack.brandType} · {pack.hooks.length} hooks
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Footer Note */}
      <div className="px-5 py-3.5 border-t border-slate-200 text-[11px] text-slate-500 shrink-0">
        Custom packs saved locally in this browser.
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-white text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-slate-200 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full border-r border-slate-200 z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb left + 1 primary action (+ subtle export) right */}
        <header className="sticky top-0 z-30 h-[60px] bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-md p-1.5 text-slate-600 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
              <span className="text-slate-500 whitespace-nowrap hidden sm:inline">{activeNavLabel}</span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 truncate">{activePack.brandName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className="hidden sm:inline-flex items-center rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Export
            </button>
            <button
              type="button"
              onClick={() => setNewPackOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Ad Pack</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
          {activeTab === 'pack' && (
            <AdPackView
              pack={activePack}
              onDeletePack={handleDeletePack}
              onOpenHookLab={() => setActiveTab('hooks')}
              onOpenExport={() => setActiveTab('export')}
            />
          )}
          {activeTab === 'hooks' && (
            <HookLabView pack={activePack} onAddHooks={handleAddHooks} />
          )}
          {activeTab === 'prompts' && <PromptSystemView pack={activePack} />}
          {activeTab === 'export' && <GitHubExportView pack={activePack} />}
          {activeTab === 'social' && (
            <SocialShowcaseView pack={activePack} onUpdateSocial={handleUpdateSocial} />
          )}
        </main>
      </div>

      <NewPackModal
        open={newPackOpen}
        onClose={() => setNewPackOpen(false)}
        onCreated={handleCreatedPack}
      />
    </div>
  );
}
