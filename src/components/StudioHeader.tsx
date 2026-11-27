import React from 'react';

interface StudioHeaderProps {
  mode: 'wizard' | 'preview';
  onGoWizard: () => void;
  onOpenAiImport: () => void;
  onEnterPreview: () => void;
  onDownloadZip: () => void;
  isExporting: boolean;
}

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  mode,
  onGoWizard,
  onOpenAiImport,
  onEnterPreview,
  onDownloadZip,
  isExporting,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onGoWizard();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          WebFolio
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={onGoWizard}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
              mode === 'wizard' ? 'text-slate-900 underline underline-offset-8 decoration-blue-600 decoration-2' : ''
            }`}
          >
            Builder Wizard
          </button>
          <button
            type="button"
            onClick={onOpenAiImport}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900"
          >
            AI Draft Import
          </button>
          <button
            type="button"
            onClick={onEnterPreview}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
              mode === 'preview' ? 'text-slate-900 underline underline-offset-8 decoration-blue-600 decoration-2' : ''
            }`}
          >
            Preview Mode
          </button>
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 disabled:opacity-50"
          >
            {isExporting ? 'Packaging ZIP...' : 'Export ZIP'}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {mode === 'wizard' ? (
            <button
              type="button"
              onClick={onEnterPreview}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
            >
              Preview Portfolio
            </button>
          ) : (
            <button
              type="button"
              onClick={onDownloadZip}
              disabled={isExporting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isExporting ? 'Building ZIP...' : 'Download ZIP'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
