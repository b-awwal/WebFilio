import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, AlertCircle } from 'lucide-react';
import {
  ExperienceItem,
  PortfolioData,
  SkillGroup,
  TestimonialItem,
} from '../types/portfolio';
import { createId } from '../data/presets';

interface StepExperienceProps {
  data: PortfolioData;
  onUpdateExperience: (items: ExperienceItem[]) => void;
  onUpdateSkills: (groups: SkillGroup[]) => void;
  onUpdateTestimonials: (items: TestimonialItem[]) => void;
  onBack: () => void;
  onNext: () => void;
}

export const StepExperience: React.FC<StepExperienceProps> = ({
  data,
  onUpdateExperience,
  onUpdateSkills,
  onUpdateTestimonials,
  onBack,
  onNext,
}) => {
  const [polishingId, setPolishingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handlePolishRole = async (item: ExperienceItem) => {
    if (!item.description.trim()) {
      setAiError('Write a brief note about your responsibilities first so AI can polish it.');
      return;
    }
    setPolishingId(item.id);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/polish-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'experience',
          tone: 'editorial',
          payload: {
            role: item.role,
            organization: item.organization,
            description: item.description,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to polish role.');
      onUpdateExperience(
        data.experience.map((e) =>
          e.id === item.id
            ? { ...e, description: json.polished?.description || e.description }
            : e
        )
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI request failed.');
    } finally {
      setPolishingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Experience Timeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              04. Experience, Skills &amp; Proof
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Add your career history, core capabilities, and client or colleague endorsements to establish credibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateExperience([
                ...data.experience,
                { id: createId('exp'), role: '', organization: '', period: '', description: '' },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Role
          </button>
        </div>

        {data.experience.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
            No work experience added yet. Click &ldquo;Add Role&rdquo; to include past positions or clients.
          </p>
        ) : (
          <div className="space-y-4">
            {data.experience.map((exp) => (
              <div key={exp.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      onUpdateExperience(
                        data.experience.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x))
                      )
                    }
                    placeholder="Role / Title"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={exp.organization}
                    onChange={(e) =>
                      onUpdateExperience(
                        data.experience.map((x) =>
                          x.id === exp.id ? { ...x, organization: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Company or Studio"
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) =>
                        onUpdateExperience(
                          data.experience.map((x) => (x.id === exp.id ? { ...x, period: e.target.value } : x))
                        )
                      }
                      placeholder="2022 — Present"
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateExperience(data.experience.filter((x) => x.id !== exp.id))}
                      className="p-1.5 text-slate-400 hover:text-red-600"
                      aria-label="Remove experience"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <textarea
                    rows={2}
                    value={exp.description}
                    onChange={(e) =>
                      onUpdateExperience(
                        data.experience.map((x) =>
                          x.id === exp.id ? { ...x, description: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Summarize key scope, shipped initiatives, or leadership impact..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handlePolishRole(exp)}
                      disabled={polishingId === exp.id}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {polishingId === exp.id ? 'Polishing...' : 'Polish Description with AI'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {aiError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}
      </section>

      {/* Capabilities / Skill Groups */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Capabilities &amp; Skills</h2>
            <p className="text-xs text-slate-500">Group skills cleanly (comma-separated inside each group).</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSkills([
                ...data.skillGroups,
                { id: createId('sk'), groupName: '', items: [] },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Skill Group
          </button>
        </div>

        <div className="space-y-3">
          {data.skillGroups.map((grp) => (
            <div key={grp.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center rounded-lg border border-slate-200 p-3">
              <input
                type="text"
                value={grp.groupName}
                onChange={(e) =>
                  onUpdateSkills(
                    data.skillGroups.map((g) => (g.id === grp.id ? { ...g, groupName: e.target.value } : g))
                  )
                }
                placeholder="e.g., Engineering, Research"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="md:col-span-2 flex items-center gap-2">
                <input
                  type="text"
                  value={grp.items.join(', ')}
                  onChange={(e) =>
                    onUpdateSkills(
                      data.skillGroups.map((g) =>
                        g.id === grp.id
                          ? {
                              ...g,
                              items: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : g
                      )
                    )
                  }
                  placeholder="TypeScript, Figma, User Interviews, Accessibility"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => onUpdateSkills(data.skillGroups.filter((g) => g.id !== grp.id))}
                  className="p-1.5 text-slate-400 hover:text-red-600"
                  aria-label="Remove skill group"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Client &amp; Peer Endorsements</h2>
            <p className="text-xs text-slate-500">Attribute each quote with full name, role, and organization.</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateTestimonials([
                ...data.testimonials,
                { id: createId('test'), quote: '', authorName: '', authorRole: '', organization: '' },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Endorsement
          </button>
        </div>

        <div className="space-y-3">
          {data.testimonials.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) =>
                  onUpdateTestimonials(
                    data.testimonials.map((x) => (x.id === t.id ? { ...x, quote: e.target.value } : x))
                  )
                }
                placeholder="Quote highlighting concrete results or collaboration..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                <input
                  type="text"
                  value={t.authorName}
                  onChange={(e) =>
                    onUpdateTestimonials(
                      data.testimonials.map((x) => (x.id === t.id ? { ...x, authorName: e.target.value } : x))
                    )
                  }
                  placeholder="Author Full Name"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={t.authorRole}
                  onChange={(e) =>
                    onUpdateTestimonials(
                      data.testimonials.map((x) => (x.id === t.id ? { ...x, authorRole: e.target.value } : x))
                    )
                  }
                  placeholder="Role (e.g., VP of Product)"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={t.organization}
                    onChange={(e) =>
                      onUpdateTestimonials(
                        data.testimonials.map((x) =>
                          x.id === t.id ? { ...x, organization: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Organization"
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTestimonials(data.testimonials.filter((x) => x.id !== t.id))
                    }
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    aria-label="Remove testimonial"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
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
          Continue to Socials &amp; Contact &rarr;
        </button>
      </div>
    </div>
  );
};
