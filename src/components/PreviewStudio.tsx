import React, { useMemo, useState } from 'react';
import { Monitor, Tablet, Smartphone, ArrowLeft, Download } from 'lucide-react';
import { PortfolioData, PortfolioThemeId, ThemeConfig } from '../types/portfolio';
import { generatePortfolioBundle } from '../utils/portfolioGenerator';

interface PreviewStudioProps {
  data: PortfolioData;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  onExitPreview: () => void;
  onDownloadZip: () => void;
  isExporting: boolean;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile';

export const PreviewStudio: React.FC<PreviewStudioProps> = ({
  data,
  onUpdateTheme,
  onExitPreview,
  onDownloadZip,
  isExporting,
}) => {
  const [viewport, setViewport] = useState<ViewportSize>('desktop');

  const previewHtml = useMemo(() => {
    return generatePortfolioBundle(data, 'preview').indexHtml;
  }, [data]);

  const frameWidthClass =
    viewport === 'mobile'
      ? 'w-[390px] max-w-full'
      : viewport === 'tablet'
        ? 'w-[820px] max-w-full'
        : 'w-full max-w-[1400px]';

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-slate-100">
      {/* Preview Toolbar */}
      <div className="border-b border-slate-200 bg-white px-6 py-3">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitPreview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Editor
            </button>
            <span className="hidden sm:inline text-xs text-slate-400">·</span>
            <span className="hidden sm:inline text-xs text-slate-600">
              Click any project card inside the preview to test its case study modal
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Theme Quick Switcher */}
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'minimal', label: 'Minimal' },
                  { id: 'monograph', label: 'Monograph' },
                  { id: 'noir', label: 'Noir' },
                ] as Array<{ id: PortfolioThemeId; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateTheme({ templateId: t.id })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    data.theme.templateId === t.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Viewport Switcher */}
            <div className="hidden md:flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop viewport"
                className={`rounded-md p-1.5 transition-colors ${
                  viewport === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                aria-label="Tablet viewport"
                className={`rounded-md p-1.5 transition-colors ${
                  viewport === 'tablet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Tablet className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile viewport"
                className={`rounded-md p-1.5 transition-colors ${
                  viewport === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onDownloadZip}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              {isExporting ? 'Packaging ZIP...' : 'Download ZIP'}
            </button>
          </div>
        </div>
      </div>

      {/* Sandboxed 1:1 Output Iframe */}
      <div className="flex-1 flex justify-center p-4 md:p-6">
        <div
          className={`${frameWidthClass} overflow-hidden rounded-xl border border-slate-300 bg-white shadow-lg transition-all duration-200`}
        >
          <iframe
            title="Live Portfolio Preview"
            srcDoc={previewHtml}
            className="h-[calc(100vh-11.5rem)] min-h-[640px] w-full border-0"
            sandbox="allow-scripts allow-popups allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
};
