import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  PortfolioData,
  PortfolioProfile,
  SocialLink,
  SocialPlatform,
} from '../types/portfolio';
import { createId } from '../data/presets';

interface StepSocialsProps {
  data: PortfolioData;
  onUpdateProfile: (patch: Partial<PortfolioProfile>) => void;
  onUpdateSocials: (links: SocialLink[]) => void;
  onBack: () => void;
  onNext: () => void;
}

const PLATFORMS: Array<{ id: SocialPlatform; label: string; placeholder: string }> = [
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' },
  { id: 'github', label: 'GitHub', placeholder: 'https://github.com/username' },
  { id: 'dribbble', label: 'Dribbble', placeholder: 'https://dribbble.com/username' },
  { id: 'behance', label: 'Behance', placeholder: 'https://behance.net/username' },
  { id: 'twitter', label: 'X / Twitter', placeholder: 'https://x.com/username' },
  { id: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/username' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@channel' },
  { id: 'substack', label: 'Substack', placeholder: 'https://username.substack.com' },
  { id: 'website', label: 'Website', placeholder: 'https://yourdomain.com' },
];

export const StepSocials: React.FC<StepSocialsProps> = ({
  data,
  onUpdateProfile,
  onUpdateSocials,
  onBack,
  onNext,
}) => {
  const quickAddPlatform = (platform: SocialPlatform, label: string) => {
    onUpdateSocials([
      ...data.socialLinks,
      { id: createId('soc'), platform, label, url: '' },
    ]);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            05. Social Platforms &amp; Contact
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Connect your public profiles, code repositories, creative galleries, and direct inquiry channel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="soc-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Direct Contact Email
            </label>
            <input
              id="soc-email"
              type="email"
              value={data.profile.email}
              onChange={(e) => onUpdateProfile({ email: e.target.value })}
              placeholder="you@domain.com"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="soc-footer" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Footer Tagline (Optional)
            </label>
            <input
              id="soc-footer"
              type="text"
              value={data.profile.footerNote}
              onChange={(e) => onUpdateProfile({ footerNote: e.target.value })}
              placeholder="e.g., Crafted in London — Available for select advisory."
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 mb-2.5">Quick-Add Social Platform</p>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((plat) => (
              <button
                key={plat.id}
                type="button"
                onClick={() => quickAddPlatform(plat.id, plat.label)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap"
              >
                <Plus className="h-3 w-3" />
                {plat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {data.socialLinks.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              Click any platform button above to connect your social links.
            </p>
          ) : (
            data.socialLinks.map((link) => {
              const placeholder =
                PLATFORMS.find((p) => p.id === link.platform)?.placeholder || 'https://...';
              return (
                <div key={link.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center rounded-lg border border-slate-200 p-2.5">
                  <select
                    value={link.platform}
                    onChange={(e) =>
                      onUpdateSocials(
                        data.socialLinks.map((s) =>
                          s.id === link.id
                            ? { ...s, platform: e.target.value as SocialPlatform }
                            : s
                        )
                      )
                    }
                    className="md:col-span-3 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                    <option value="custom">Custom</option>
                  </select>
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) =>
                      onUpdateSocials(
                        data.socialLinks.map((s) =>
                          s.id === link.id ? { ...s, label: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Display Label"
                    className="md:col-span-3 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <div className="md:col-span-6 flex items-center gap-2">
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) =>
                        onUpdateSocials(
                          data.socialLinks.map((s) =>
                            s.id === link.id ? { ...s, url: e.target.value } : s
                          )
                        )
                      }
                      placeholder={placeholder}
                      className="flex-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSocials(data.socialLinks.filter((s) => s.id !== link.id))
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600"
                      aria-label="Remove social link"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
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
          onClick={onNext}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Continue to Review &amp; Export &rarr;
        </button>
      </div>
    </div>
  );
};
