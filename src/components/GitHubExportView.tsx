import { useMemo, useState } from 'react';
import { Download, FileCode2, FileText, FolderArchive, Loader2 } from 'lucide-react';
import { UGCAdPack } from '../types';
import {
  buildCombinedMarkdown,
  buildGitHubFiles,
  downloadRepositoryZip,
  downloadTextFile,
  slugify,
} from '../utils/githubExport';
import { CopyButton } from './CopyButton';

interface GitHubExportViewProps {
  pack: UGCAdPack;
}

export function GitHubExportView({ pack }: GitHubExportViewProps) {
  const files = useMemo(() => buildGitHubFiles(pack), [pack]);
  const [selectedPath, setSelectedPath] = useState<string>(files[0].path);
  const [zipping, setZipping] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) || files[0];
  const repoSlug = `${slugify(pack.brandName)}-ugc-ad-pack`;

  const handleDownloadActive = () => {
    const filename = activeFile.path.split('/').pop() || 'export.md';
    const mime = activeFile.language === 'json' ? 'application/json;charset=utf-8' : 'text/markdown;charset=utf-8';
    downloadTextFile(filename, activeFile.content, mime);
  };

  const handleDownloadAll = () => {
    downloadTextFile(`${repoSlug}-complete.md`, buildCombinedMarkdown(pack), 'text/markdown;charset=utf-8');
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      await downloadRepositoryZip(pack);
    } finally {
      setZipping(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <p className="text-xs text-slate-500">
            Repository folder · <span className="font-mono">{repoSlug}/</span>
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900">
            GitHub Export
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Every file below is formatted cleanly for a public GitHub repository, Google Docs handoff, or client agency pitch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleDownloadAll}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Combined .md</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={zipping}
            className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {zipping ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Download repo (.zip)</span>
          </button>
        </div>
      </div>

      {/* File Tree + Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav aria-label="Export repository files" className="lg:col-span-4 rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
            <p className="font-mono text-xs font-medium text-slate-800 truncate">{repoSlug}/</p>
          </div>
          <div className="divide-y divide-slate-100">
            {files.map((file) => {
              const active = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full flex items-center gap-2.5 px-4 py-3 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-50/60 text-blue-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {file.language === 'json' ? (
                    <FileCode2 className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  )}
                  <span className="font-mono truncate">{file.path}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-200 bg-slate-50/70">
            <span className="font-mono text-xs font-medium text-slate-800 truncate">
              {activeFile.path}
            </span>
            <div className="flex items-center gap-2">
              <CopyButton text={activeFile.content} label="Copy file" />
              <button
                type="button"
                onClick={handleDownloadActive}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>
          <pre className="p-5 font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap overflow-x-auto max-h-[600px] overflow-y-auto bg-white">
            {activeFile.content}
          </pre>
        </div>
      </div>

      {/* Submission Checklist */}
      <section className="pt-6 border-t border-slate-200">
        <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
          Quick GitHub Publish Checklist
        </h2>
        <ol className="space-y-2 text-sm text-slate-600 list-decimal list-inside leading-relaxed">
          <li>Create a new public repository named <span className="font-mono text-xs text-slate-800">{repoSlug}</span> on GitHub.</li>
          <li>Download or copy each file above keeping the <span className="font-mono text-xs text-slate-800">prompts/</span>, <span className="font-mono text-xs text-slate-800">outputs/</span>, and <span className="font-mono text-xs text-slate-800">data/</span> folder structure.</li>
          <li>Add screenshots of your favorite hooks or scripts inside the README so agency recruiters can scan your work in 15 seconds.</li>
        </ol>
      </section>
    </div>
  );
}
