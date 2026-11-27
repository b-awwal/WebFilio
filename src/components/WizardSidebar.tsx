import React, { useRef } from 'react';
import { Check, Upload, RotateCcw } from 'lucide-react';
import { PortfolioData, WizardStepId } from '../types/portfolio';

export interface WizardStepMeta {
  id: WizardStepId;
  number: string;
  label: string;
  subtitle: string;
}

export const WIZARD_STEPS: WizardStepMeta[] = [
  { id: 'identity', number: '01', label: 'Start & Identity', subtitle: 'Bio, headshot, CTA' },
  { id: 'theme', number: '02', label: 'Theme & Layout', subtitle: 'Visual system & sections' },
  { id: 'projects', number: '03', label: 'Projects & Works', subtitle: 'Case studies, media, KPIs' },
  { id: 'experience', number: '04', label: 'Experience & Proof', subtitle: 'Roles, skills, quotes' },
  { id: 'socials', number: '05', label: 'Social & Contact', subtitle: 'Platforms & direct links' },
  { id: 'review', number: '06', label: 'Review & Export', subtitle: 'Readiness & ZIP bundle' },
];

interface WizardSidebarProps {
  currentStep: WizardStepId;
  data: PortfolioData;
  onSelectStep: (step: WizardStepId) => void;
  onImportJson: (file: File) => void;
  onResetBlank: () => void;
}

function isStepComplete(step: WizardStepId, data: PortfolioData): boolean {
  switch (step) {
    case 'identity':
      return Boolean(data.profile.fullName.trim() && data.profile.headline.trim());
    case 'theme':
      return Boolean(data.theme.templateId);
    case 'projects':
      return data.projects.length > 0;
    case 'experience':
      return data.experience.length > 0 || data.skillGroups.length > 0;
    case 'socials':
      return Boolean(data.profile.email.trim() || data.socialLinks.length > 0);
    case 'review':
      return Boolean(data.profile.fullName.trim() && data.projects.length > 0);
  }
}

export const WizardSidebar: React.FC<WizardSidebarProps> = ({
  currentStep,
  data,
  onSelectStep,
  onImportJson,
  onResetBlank,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <aside className="w-full lg:w-[260px] shrink-0">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="px-2 pb-3 border-b border-slate-100">
          <p className="text-xs font-medium text-slate-500">Portfolio Builder</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
            {data.profile.fullName.trim() || 'Untitled Portfolio'}
          </p>
        </div>

        <nav className="mt-3 space-y-1" aria-label="Wizard steps">
          {WIZARD_STEPS.map((step) => {
            const active = currentStep === step.id;
            const complete = isStepComplete(step.id, data);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.id)}
                className={`w-full flex items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-900'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-medium tabular-nums ${
                    active
                      ? 'bg-blue-600 text-white'
                      : complete
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {complete && !active ? <Check className="h-3 w-3" /> : step.number}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-tight truncate">{step.label}</span>
                  <span className="mt-0.5 block text-xs text-slate-500 truncate">{step.subtitle}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportJson(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Backup JSON
          </button>
          <button
            type="button"
            onClick={onResetBlank}
            className="w-full flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Draft
          </button>
        </div>
      </div>
    </aside>
  );
};
