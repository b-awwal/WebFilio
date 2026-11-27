import React from 'react';
import { Check } from 'lucide-react';
import { PortfolioData, PortfolioThemeId, ThemeConfig } from '../types/portfolio';

interface StepThemeProps {
  data: PortfolioData;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  onBack: () => void;
  onNext: () => void;
}

const THEMES: Array<{
  id: PortfolioThemeId;
  name: string;
  fonts: string;
  description: string;
  defaultAccent: string;
  previewBg: string;
  previewCard: string;
  previewText: string;
  previewBorder: string;
}> = [
  {
    id: 'minimal',
    name: 'Architectural Minimal',
    fonts: 'Outfit · Plus Jakarta Sans',
    description: 'Crisp pure white canvas with hairline dividers and structured precision.',
    defaultAccent: '#2563EB',
    previewBg: '#FFFFFF',
    previewCard: '#F8FAFC',
    previewText: '#0F172A',
    previewBorder: '#E2E8F0',
  },
  {
    id: 'monograph',
    name: 'Editorial Monograph',
    fonts: 'Playfair Display · DM Sans',
    description: 'Warm archival paper tone paired with literary serif headlines for directors and writers.',
    defaultAccent: '#E11D48',
    previewBg: '#FAF8F5',
    previewCard: '#FFFFFF',
    previewText: '#1C1917',
    previewBorder: '#E5DFD5',
  },
  {
    id: 'noir',
    name: 'Studio Noir',
    fonts: 'Bricolage Grotesque · Manrope',
    description: 'Stark obsidian backdrop engineered to make photography, film, and software UI pop.',
    defaultAccent: '#F2B705',
    previewBg: '#050505',
    previewCard: '#141416',
    previewText: '#F4F4F5',
    previewBorder: '#27272A',
  },
];

const ACCENT_SWATCHES = [
  { label: 'Electric Cobalt', hex: '#2563EB' },
  { label: 'Cinnabar Red', hex: '#E11D48' },
  { label: 'Studio Mustard', hex: '#F2B705' },
  { label: 'Forest Slate', hex: '#0F766E' },
  { label: 'Deep Indigo', hex: '#4338CA' },
  { label: 'Graphite Ink', hex: '#18181B' },
];

export const StepTheme: React.FC<StepThemeProps> = ({
  data,
  onUpdateTheme,
  onBack,
  onNext,
}) => {
  const { theme } = data;

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          02. Visual Theme &amp; Layout
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select an aesthetic system that matches your craft. You can switch themes anytime inside Preview Mode as well.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {THEMES.map((item) => {
            const selected = theme.templateId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onUpdateTheme({
                    templateId: item.id,
                    accentColor: item.defaultAccent,
                  })
                }
                className={`group flex flex-col rounded-xl border p-4 text-left transition-all ${
                  selected
                    ? 'border-blue-600 ring-2 ring-blue-600/15 bg-blue-50/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {/* Theme Miniature Frame */}
                <div
                  className="mb-4 w-full rounded-lg p-3.5 border"
                  style={{
                    backgroundColor: item.previewBg,
                    borderColor: item.previewBorder,
                    color: item.previewText,
                  }}
                >
                  <div className="flex items-center justify-between pb-2.5 border-b" style={{ borderColor: item.previewBorder }}>
                    <div className="h-2 w-14 rounded-xs opacity-80" style={{ backgroundColor: item.previewText }} />
                    <div className="h-2.5 w-8 rounded-xs" style={{ backgroundColor: item.defaultAccent }} />
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <div className="h-2.5 w-3/4 rounded-xs" style={{ backgroundColor: item.previewText }} />
                    <div className="h-1.5 w-1/2 rounded-xs opacity-45" style={{ backgroundColor: item.previewText }} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="h-10 rounded-md border" style={{ backgroundColor: item.previewCard, borderColor: item.previewBorder }} />
                    <div className="h-10 rounded-md border" style={{ backgroundColor: item.previewCard, borderColor: item.previewBorder }} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-slate-900">{item.name}</span>
                  {selected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <span className="mt-1 text-xs font-medium text-slate-500">{item.fonts}</span>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Accent & Sections */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Focal Accent Color</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Applied sparingly to primary actions, links, and active interactive highlights.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {ACCENT_SWATCHES.map((swatch) => {
              const active = theme.accentColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onUpdateTheme({ accentColor: swatch.hex })}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? 'border-slate-900 bg-slate-50 text-slate-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/10"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  {swatch.label}
                </button>
              );
            })}
            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
              <input
                type="color"
                value={theme.accentColor}
                onChange={(e) => onUpdateTheme({ accentColor: e.target.value })}
                className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
              />
              Custom ({theme.accentColor.toUpperCase()})
            </label>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">Visible Portfolio Sections</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Toggle optional sections on or off depending on what strengthens your story.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                key: 'showStatsBar' as const,
                title: 'Hero Highlights Strip',
                desc: 'Show up to 4 key career numbers under your intro.',
              },
              {
                key: 'showExperience' as const,
                title: 'Experience Timeline',
                desc: 'List past roles, organizations, and impact periods.',
              },
              {
                key: 'showSkills' as const,
                title: 'Capabilities Matrix',
                desc: 'Display grouped technical, creative, or domain skills.',
              },
              {
                key: 'showTestimonials' as const,
                title: 'Client & Peer Endorsements',
                desc: 'Include attributable quotes from people you worked with.',
              },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-start gap-3 rounded-lg border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={theme[toggle.key]}
                  onChange={(e) => onUpdateTheme({ [toggle.key]: e.target.checked })}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-900">{toggle.title}</span>
                  <span className="block text-xs text-slate-500 mt-0.5">{toggle.desc}</span>
                </span>
              </label>
            ))}
          </div>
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
          onClick={onNext}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Continue to Projects &rarr;
        </button>
      </div>
    </div>
  );
};
