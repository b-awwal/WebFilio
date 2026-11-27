import React, { useState, useRef } from 'react';
import { X, Sparkles, FileText, AlertCircle } from 'lucide-react';
import { PortfolioData } from '../types/portfolio';
import { createId } from '../data/presets';

interface AiImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyDraft: (incoming: Partial<PortfolioData>, mode: 'replace' | 'merge') => void;
}

export const AiImportModal: React.FC<AiImportModalProps> = ({
  isOpen,
  onClose,
  onApplyDraft,
}) => {
  const [rawText, setRawText] = useState('');
  const [applyMode, setApplyMode] = useState<'replace' | 'merge'>('replace');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (file: File) => {
    try {
      const text = await file.text();
      setRawText(text.slice(0, 34000));
      setError(null);
    } catch {
      setError('Could not read the selected file. Please paste your text directly.');
    }
  };

  const handleGenerate = async () => {
    if (rawText.trim().length < 20) {
      setError('Please paste at least a short bio, resume, or project summary (20+ characters).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/parse-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to structure portfolio draft.');
      }

      const d = json.draft || {};
      const parsedProjects = Array.isArray(d.projects)
        ? d.projects.map((p: Record<string, unknown>, idx: number) => ({
            id: createId('proj'),
            title: String(p.title || `Project ${idx + 1}`),
            role: String(p.role || ''),
            clientOrContext: String(p.clientOrContext || ''),
            timeframe: String(p.timeframe || ''),
            category: String(p.category || 'Selected Work'),
            featured: idx === 0,
            summary: String(p.summary || ''),
            challenge: String(p.challenge || ''),
            process: String(p.process || ''),
            outcome: String(p.outcome || ''),
            tags: Array.isArray(p.tags) ? p.tags.map(String) : [],
            metrics: Array.isArray(p.metrics)
              ? p.metrics.slice(0, 3).map((m: Record<string, unknown>) => ({
                  id: createId('met'),
                  value: String(m.value || ''),
                  label: String(m.label || ''),
                }))
              : [],
            coverImage: null,
            galleryImages: [],
            links: Array.isArray(p.links)
              ? p.links.map((l: Record<string, unknown>) => ({
                  id: createId('lnk'),
                  label: String(l.label || 'View Project'),
                  url: String(l.url || ''),
                  type: 'live' as const,
                }))
              : [],
          }))
        : [];

      const parsedExperience = Array.isArray(d.experience)
        ? d.experience.map((e: Record<string, unknown>) => ({
            id: createId('exp'),
            role: String(e.role || ''),
            organization: String(e.organization || ''),
            period: String(e.period || ''),
            description: String(e.description || ''),
          }))
        : [];

      const parsedSkills = Array.isArray(d.skillGroups)
        ? d.skillGroups.map((g: Record<string, unknown>) => ({
            id: createId('sk'),
            groupName: String(g.groupName || 'Core Skills'),
            items: Array.isArray(g.items) ? g.items.map(String) : [],
          }))
        : [];

      const parsedSocials = Array.isArray(d.socialLinks)
        ? d.socialLinks.map((s: Record<string, unknown>) => ({
            id: createId('soc'),
            platform: (String(s.platform || 'website').toLowerCase() as PortfolioData['socialLinks'][0]['platform']),
            label: String(s.label || 'Link'),
            url: String(s.url || ''),
          }))
        : [];

      const incoming: Partial<PortfolioData> = {
        profile: {
          fullName: String(d.profile?.fullName || ''),
          headline: String(d.profile?.headline || ''),
          location: String(d.profile?.location || ''),
          availability: String(d.profile?.availability || ''),
          bio: String(d.profile?.bio || ''),
          email: String(d.profile?.email || ''),
          primaryCtaLabel: 'Get in Touch',
          primaryCtaUrl: d.profile?.email ? `mailto:${String(d.profile.email)}` : '',
          headshot: null,
          resumeFile: null,
          heroStats: [],
          footerNote: '',
        },
        projects: parsedProjects,
        experience: parsedExperience,
        skillGroups: parsedSkills,
        socialLinks: parsedSocials,
      };

      onApplyDraft(incoming, applyMode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse input right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="AI Portfolio Draft Import"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Auto-Fill Portfolio from Resume or Notes
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Paste your resume, LinkedIn summary, or rough project notes. WebFolio structures your profile, case studies, metrics, and experience ready to refine.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3 mb-2">
            <label htmlFor="ai-raw-input" className="text-xs font-semibold text-slate-700">
              Resume, Bio, or Project Notes
            </label>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              <FileText className="h-3.5 w-3.5" />
              Upload .txt or .md file
            </button>
          </div>
          <textarea
            id="ai-raw-input"
            rows={9}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste your CV, work history, project bullets, links, and measurable results here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setApplyMode('replace')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                applyMode === 'replace' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Replace Current Draft
            </button>
            <button
              type="button"
              onClick={() => setApplyMode('merge')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                applyMode === 'merge' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Append Projects & Roles
            </button>
          </div>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {rawText.length.toLocaleString()} / 35,000 chars
          </span>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Structuring Draft...' : 'Generate Portfolio Draft'}
          </button>
        </div>
      </div>
    </div>
  );
};
