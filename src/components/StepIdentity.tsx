import React, { useRef, useState } from 'react';
import { Sparkles, Upload, Trash2, Plus, FileCheck2, AlertCircle } from 'lucide-react';
import { PortfolioData, PortfolioProfile } from '../types/portfolio';
import { SAMPLE_PRESETS, createId } from '../data/presets';
import { processDocumentUpload, processImageUpload } from '../utils/imageHelpers';

interface StepIdentityProps {
  data: PortfolioData;
  onUpdateProfile: (patch: Partial<PortfolioProfile>) => void;
  onLoadPreset: (presetId: string) => void;
  onOpenAiImport: () => void;
  onNext: () => void;
}

export const StepIdentity: React.FC<StepIdentityProps> = ({
  data,
  onUpdateProfile,
  onLoadPreset,
  onOpenAiImport,
  onNext,
}) => {
  const { profile } = data;
  const headshotInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  const [tone, setTone] = useState<'editorial' | 'technical' | 'concise'>('editorial');
  const [polishing, setPolishing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleHeadshotSelect = async (file: File) => {
    try {
      setUploadError(null);
      const asset = await processImageUpload(file, 1000);
      onUpdateProfile({ headshot: asset });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload image.');
    }
  };

  const handleResumeSelect = async (file: File) => {
    try {
      setUploadError(null);
      const asset = await processDocumentUpload(file);
      onUpdateProfile({ resumeFile: asset });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload resume.');
    }
  };

  const handlePolishBio = async () => {
    if (!profile.bio.trim() && !profile.headline.trim()) {
      setAiError('Write a rough headline or a few lines of bio first so AI can refine it.');
      return;
    }
    setPolishing(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/polish-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'bio',
          tone,
          payload: {
            fullName: profile.fullName,
            headline: profile.headline,
            bio: profile.bio,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not polish intro copy.');
      onUpdateProfile({
        headline: json.polished?.headline || profile.headline,
        bio: json.polished?.bio || profile.bio,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI polish request failed.');
    } finally {
      setPolishing(false);
    }
  };

  const addHeroStat = () => {
    if (profile.heroStats.length >= 4) return;
    onUpdateProfile({
      heroStats: [...profile.heroStats, { id: createId('stat'), value: '', label: '' }],
    });
  };

  const updateHeroStat = (id: string, field: 'value' | 'label', val: string) => {
    onUpdateProfile({
      heroStats: profile.heroStats.map((s) => (s.id === id ? { ...s, [field]: val } : s)),
    });
  };

  const removeHeroStat = (id: string) => {
    onUpdateProfile({
      heroStats: profile.heroStats.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="space-y-8">
      {/* Quick Start Options */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              01. Start &amp; Identity
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Start from a sample, paste a resume for instant AI structuring, or fill in your details manually below.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAiImport}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Paste Resume / Notes (AI)
          </button>
        </div>

        <div className="mt-5 pt-5 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-3">
            Or explore with a discipline sample
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset.id)}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-left transition-colors hover:border-blue-500 hover:bg-blue-50/40"
              >
                <span className="block text-sm font-semibold text-slate-900">{preset.name}</span>
                <span className="block text-xs font-medium text-blue-600 mt-0.5">{preset.discipline}</span>
                <span className="block text-xs text-slate-500 mt-1 line-clamp-2">{preset.summary}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Core Identity Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Headshot Upload */}
          <div className="w-full md:w-44 shrink-0">
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Profile Photo / Avatar
            </label>
            <input
              ref={headshotInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleHeadshotSelect(file);
                e.target.value = '';
              }}
            />
            {profile.headshot ? (
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-square">
                <img
                  src={profile.headshot.dataUrl}
                  alt="Profile headshot preview"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-2 bottom-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => headshotInputRef.current?.click()}
                    className="flex-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-slate-800 shadow-xs hover:bg-white"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateProfile({ headshot: null })}
                    className="rounded-md bg-white/95 p-1 text-red-600 shadow-xs hover:bg-white"
                    aria-label="Remove headshot"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => headshotInputRef.current?.click()}
                className="flex aspect-square w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/30"
              >
                <Upload className="h-5 w-5 text-slate-400" />
                <span className="mt-2 text-xs font-medium text-slate-700">Upload Photo</span>
                <span className="mt-0.5 text-[11px] text-slate-400">JPG, PNG, WebP</span>
              </button>
            )}
          </div>

          {/* Fields */}
          <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="id-fullname" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name or Studio Name
              </label>
              <input
                id="id-fullname"
                type="text"
                value={profile.fullName}
                onChange={(e) => onUpdateProfile({ fullName: e.target.value })}
                placeholder="e.g., Jordan Taylor"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="id-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Location
              </label>
              <input
                id="id-location"
                type="text"
                value={profile.location}
                onChange={(e) => onUpdateProfile({ location: e.target.value })}
                placeholder="e.g., Toronto · Remote"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="id-availability" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Availability Status
              </label>
              <input
                id="id-availability"
                type="text"
                value={profile.availability}
                onChange={(e) => onUpdateProfile({ availability: e.target.value })}
                placeholder="e.g., Open to Senior roles"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="id-headline" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hero Headline (1 high-impact sentence)
              </label>
              <input
                id="id-headline"
                type="text"
                value={profile.headline}
                onChange={(e) => onUpdateProfile({ headline: e.target.value })}
                placeholder="e.g., Full-stack engineer building fast, accessible web products."
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Bio + AI Polish */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <label htmlFor="id-bio" className="text-xs font-semibold text-slate-700">
              Introduction / About Summary
            </label>
            <div className="flex items-center gap-2">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as typeof tone)}
                aria-label="AI writing tone"
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="editorial">Editorial tone</option>
                <option value="technical">Technical tone</option>
                <option value="concise">Ultra-concise</option>
              </select>
              <button
                type="button"
                onClick={handlePolishBio}
                disabled={polishing}
                className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {polishing ? 'Polishing...' : 'Polish Intro with AI'}
              </button>
            </div>
          </div>
          <textarea
            id="id-bio"
            rows={4}
            value={profile.bio}
            onChange={(e) => onUpdateProfile({ bio: e.target.value })}
            placeholder="Share your background, core strengths, and the type of projects you love tackling..."
            className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          {aiError && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {aiError}
            </p>
          )}
        </div>

        {/* CTA & Resume File */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="id-cta-label" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Button Label
            </label>
            <input
              id="id-cta-label"
              type="text"
              value={profile.primaryCtaLabel}
              onChange={(e) => onUpdateProfile({ primaryCtaLabel: e.target.value })}
              placeholder="Get in Touch"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="id-cta-url" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Button Link (URL or mailto:)
            </label>
            <input
              id="id-cta-url"
              type="text"
              value={profile.primaryCtaUrl}
              onChange={(e) => onUpdateProfile({ primaryCtaUrl: e.target.value })}
              placeholder="mailto:you@domain.com or booking link"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Attach Resume / CV (Bundled in ZIP)
            </label>
            <input
              ref={resumeInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleResumeSelect(file);
                e.target.value = '';
              }}
            />
            {profile.resumeFile ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 text-slate-800 truncate">
                  <FileCheck2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span className="truncate">{profile.resumeFile.filename}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ resumeFile: null })}
                  className="text-slate-400 hover:text-red-600"
                  aria-label="Remove resume file"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => resumeInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload PDF / CV
              </button>
            )}
          </div>
        </div>

        {/* Hero Highlights Strip */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <h2 className="text-xs font-semibold text-slate-700">
                Credibility Highlights Strip (Optional, max 4)
              </h2>
              <p className="text-xs text-slate-500">
                Displayed cleanly below your hero (e.g., &ldquo;8+ yrs · Product Design&rdquo; or &ldquo;99.9% · Uptime&rdquo;).
              </p>
            </div>
            {profile.heroStats.length < 4 && (
              <button
                type="button"
                onClick={addHeroStat}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Metric
              </button>
            )}
          </div>

          {profile.heroStats.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.heroStats.map((stat) => (
                <div key={stat.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => updateHeroStat(stat.id, 'value', e.target.value)}
                    placeholder="e.g., 12+"
                    className="w-24 rounded-md border border-slate-200 px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => updateHeroStat(stat.id, 'label', e.target.value)}
                    placeholder="e.g., Shipped Launches"
                    className="flex-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeHeroStat(stat.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    aria-label="Remove metric"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {uploadError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Continue to Theme &amp; Layout &rarr;
        </button>
      </div>
    </div>
  );
};
