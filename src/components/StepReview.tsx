import React from 'react';
import { CheckCircle2, AlertTriangle, Eye, Download, FolderArchive } from 'lucide-react';
import { PortfolioData, WizardStepId } from '../types/portfolio';
import { generatePortfolioBundle } from '../utils/portfolioGenerator';

interface StepReviewProps {
  data: PortfolioData;
  onJumpStep: (step: WizardStepId) => void;
  onEnterPreview: () => void;
  onDownloadZip: () => void;
  isExporting: boolean;
  onBack: () => void;
}

export const StepReview: React.FC<StepReviewProps> = ({
  data,
  onJumpStep,
  onEnterPreview,
  onDownloadZip,
  isExporting,
  onBack,
}) => {
  const bundle = generatePortfolioBundle(data, 'export');
  const assetList = Array.from(bundle.assetMap.values());

  const checks: Array<{
    label: string;
    detail: string;
    ok: boolean;
    step: WizardStepId;
  }> = [
    {
      label: 'Profile & Headline',
      detail: data.profile.fullName.trim()
        ? `${data.profile.fullName} · ${data.profile.headline ? 'Headline set' : 'Missing headline'}`
        : 'Add your name and headline',
      ok: Boolean(data.profile.fullName.trim() && data.profile.headline.trim()),
      step: 'identity',
    },
    {
      label: 'Featured Projects & Case Studies',
      detail:
        data.projects.length > 0
          ? `${data.projects.length} project${data.projects.length > 1 ? 's' : ''} · ${
              data.projects.filter((p) => p.metrics.length > 0).length
            } with impact metrics`
          : 'Add at least one project to showcase',
      ok: data.projects.length > 0,
      step: 'projects',
    },
    {
      label: 'Visual Media & Uploads',
      detail: `${assetList.length} media file${assetList.length === 1 ? '' : 's'} ready for /assets/`,
      ok: assetList.length > 0,
      step: 'projects',
    },
    {
      label: 'Contact & Social Links',
      detail:
        data.profile.email.trim() || data.socialLinks.length > 0
          ? `${[data.profile.email.trim() ? 'Email' : '', `${data.socialLinks.length} social links`].filter(Boolean).join(' · ')}`
          : 'Add an email or social link',
      ok: Boolean(data.profile.email.trim() || data.socialLinks.length > 0),
      step: 'socials',
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              06. Review &amp; ZIP Package Readiness
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Verify your portfolio completeness, inspect the live preview across desktop and mobile, and download your standalone website code.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onEnterPreview}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Eye className="h-4 w-4" />
              Open Preview Mode
            </button>
            <button
              type="button"
              onClick={onDownloadZip}
              disabled={isExporting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              {isExporting ? 'Building ZIP...' : 'Download ZIP Archive'}
            </button>
          </div>
        </div>

        {/* Readiness Checks */}
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {checks.map((chk) => (
            <div key={chk.label} className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3">
                {chk.ok ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-900">{chk.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{chk.detail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onJumpStep(chk.step)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
              >
                Edit
              </button>
            </div>
          ))}
        </div>

        {/* ZIP Archive Manifest */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
            <FolderArchive className="h-4 w-4 text-blue-600" />
            <span>Included inside your downloadable ZIP archive</span>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs text-slate-700">
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
              <span className="font-semibold text-slate-900">index.html</span>
              <span className="block font-sans text-[11px] text-slate-500 mt-0.5">
                Semantic HTML5 portfolio page &amp; case-study modals
              </span>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
              <span className="font-semibold text-slate-900">styles.css</span>
              <span className="block font-sans text-[11px] text-slate-500 mt-0.5">
                Theme tokens, responsive Bento grid &amp; typography
              </span>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
              <span className="font-semibold text-slate-900">script.js</span>
              <span className="block font-sans text-[11px] text-slate-500 mt-0.5">
                Category filter tabs, gallery switcher &amp; mobile menu
              </span>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
              <span className="font-semibold text-slate-900">portfolio-data.json + README.md</span>
              <span className="block font-sans text-[11px] text-slate-500 mt-0.5">
                Re-importable backup &amp; free hosting guide
              </span>
            </div>
          </div>
          {assetList.length > 0 && (
            <div className="mt-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
              <p className="font-mono text-xs font-semibold text-slate-900">
                assets/ ({assetList.length} bundled file{assetList.length === 1 ? '' : 's'})
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 break-all">
                {assetList.map((a) => a.exportPath).join(' · ')}
              </p>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          &larr; Back
        </button>
        <button
          type="button"
          onClick={onEnterPreview}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Enter Preview Mode &rarr;
        </button>
      </div>
    </div>
  );
};
