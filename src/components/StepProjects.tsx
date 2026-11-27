import React, { useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  Sparkles,
  Upload,
  Star,
  AlertCircle,
  Link2,
  ImagePlus,
} from 'lucide-react';
import {
  PortfolioData,
  ProjectItem,
  ProjectLinkType,
} from '../types/portfolio';
import { createId } from '../data/presets';
import { processImageUpload } from '../utils/imageHelpers';

interface StepProjectsProps {
  data: PortfolioData;
  onUpdateProjects: (projects: ProjectItem[]) => void;
  onBack: () => void;
  onNext: () => void;
}

function makeEmptyProject(featured = false): ProjectItem {
  return {
    id: createId('proj'),
    title: 'Untitled Project',
    role: '',
    clientOrContext: '',
    timeframe: String(new Date().getFullYear()),
    category: 'Case Study',
    featured,
    summary: '',
    challenge: '',
    process: '',
    outcome: '',
    metrics: [],
    tags: [],
    coverImage: null,
    galleryImages: [],
    links: [],
  };
}

export const StepProjects: React.FC<StepProjectsProps> = ({
  data,
  onUpdateProjects,
  onBack,
  onNext,
}) => {
  const { projects } = data;
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null);
  const [tagInput, setTagInput] = useState('');
  const [polishing, setPolishing] = useState(false);
  const [tone, setTone] = useState<'editorial' | 'technical' | 'concise'>('editorial');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const activeProject =
    projects.find((p) => p.id === selectedId) ?? projects[0] ?? null;

  const updateActive = (patch: Partial<ProjectItem>) => {
    if (!activeProject) return;
    onUpdateProjects(
      projects.map((p) => (p.id === activeProject.id ? { ...p, ...patch } : p))
    );
  };

  const handleAddProject = () => {
    const next = makeEmptyProject(projects.length === 0);
    onUpdateProjects([...projects, next]);
    setSelectedId(next.id);
    setErrorMsg(null);
  };

  const handleDuplicate = (proj: ProjectItem) => {
    const copy: ProjectItem = {
      ...proj,
      id: createId('proj'),
      title: `${proj.title} (Copy)`,
      featured: false,
      metrics: proj.metrics.map((m) => ({ ...m, id: createId('met') })),
      links: proj.links.map((l) => ({ ...l, id: createId('lnk') })),
    };
    onUpdateProjects([...projects, copy]);
    setSelectedId(copy.id);
  };

  const handleDelete = (id: string) => {
    const filtered = projects.filter((p) => p.id !== id);
    onUpdateProjects(filtered);
    if (selectedId === id) {
      setSelectedId(filtered[0]?.id ?? null);
    }
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, item);
    onUpdateProjects(copy);
  };

  const handleCoverUpload = async (file: File) => {
    try {
      setErrorMsg(null);
      const asset = await processImageUpload(file, 1600);
      updateActive({ coverImage: asset });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Cover upload failed.');
    }
  };

  const handleGalleryUpload = async (files: FileList) => {
    if (!activeProject) return;
    try {
      setErrorMsg(null);
      const uploaded = await Promise.all(
        Array.from(files).slice(0, 6).map((f) => processImageUpload(f, 1500))
      );
      updateActive({
        galleryImages: [...activeProject.galleryImages, ...uploaded].slice(0, 8),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gallery upload failed.');
    }
  };

  const handlePolishProject = async () => {
    if (!activeProject) return;
    if (
      !activeProject.summary.trim() &&
      !activeProject.challenge.trim() &&
      !activeProject.process.trim() &&
      !activeProject.outcome.trim()
    ) {
      setErrorMsg('Enter at least rough notes in Summary, Challenge, or Outcome before polishing with AI.');
      return;
    }

    setPolishing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/polish-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'project',
          tone,
          payload: {
            title: activeProject.title,
            role: activeProject.role,
            clientOrContext: activeProject.clientOrContext,
            summary: activeProject.summary,
            challenge: activeProject.challenge,
            process: activeProject.process,
            outcome: activeProject.outcome,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'AI polish failed.');
      updateActive({
        summary: json.polished?.summary || activeProject.summary,
        challenge: json.polished?.challenge || activeProject.challenge,
        process: json.polished?.process || activeProject.process,
        outcome: json.polished?.outcome || activeProject.outcome,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI polish request failed.');
    } finally {
      setPolishing(false);
    }
  };

  const handleAddTag = () => {
    if (!activeProject) return;
    const cleaned = tagInput.trim();
    if (!cleaned) return;
    if (!activeProject.tags.includes(cleaned)) {
      updateActive({ tags: [...activeProject.tags, cleaned] });
    }
    setTagInput('');
  };

  return (
    <div className="space-y-8">
      {/* Header & Project Selector */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              03. Projects &amp; Past Works
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Highlight your strongest work with structured case studies, measurable outcomes, uploaded visuals, and live links.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddProject}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              No projects added yet
            </p>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              Add your first case study, client engagement, engineering build, or creative showcase to anchor your portfolio.
            </p>
            <button
              type="button"
              onClick={handleAddProject}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Create First Project
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.map((proj, idx) => {
              const selected = activeProject?.id === proj.id;
              return (
                <div
                  key={proj.id}
                  onClick={() => setSelectedId(proj.id)}
                  className={`cursor-pointer rounded-lg border p-3.5 transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-900 truncate">
                        {proj.title || 'Untitled Project'}
                      </span>
                      <span className="block text-xs text-slate-500 truncate mt-0.5">
                        {[proj.category, proj.timeframe].filter(Boolean).join(' · ') || 'Draft'}
                      </span>
                    </div>
                    {proj.featured && (
                      <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-500" aria-label="Featured project" />
                    )}
                  </div>
                  <div
                    className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        aria-label="Move project up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === projects.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        aria-label="Move project down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(proj)}
                        className="p-1 text-slate-400 hover:text-slate-700"
                        aria-label="Duplicate project"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(proj.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Project Editor */}
      {activeProject && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Editing: {activeProject.title || 'Untitled Project'}
              </h2>
              <p className="text-xs text-slate-500">
                Great portfolios highlight the problem solved, your specific role, and tangible outcomes.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={activeProject.featured}
                onChange={(e) => updateActive({ featured: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              Featured Wide Card
            </label>
          </div>

          {/* Core Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Project Title
              </label>
              <input
                type="text"
                value={activeProject.title}
                onChange={(e) => updateActive({ title: e.target.value })}
                placeholder="e.g., Meridian Treasury Console"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your Role
              </label>
              <input
                type="text"
                value={activeProject.role}
                onChange={(e) => updateActive({ role: e.target.value })}
                placeholder="e.g., Lead Designer, Solo Developer"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Client / Organization / Context
              </label>
              <input
                type="text"
                value={activeProject.clientOrContext}
                onChange={(e) => updateActive({ clientOrContext: e.target.value })}
                placeholder="e.g., Acme Corp or Open Source"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category (Used for Filter Tabs)
              </label>
              <input
                type="text"
                value={activeProject.category}
                onChange={(e) => updateActive({ category: e.target.value })}
                placeholder="e.g., Web Apps, Branding, Photography"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Year / Timeframe
              </label>
              <input
                type="text"
                value={activeProject.timeframe}
                onChange={(e) => updateActive({ timeframe: e.target.value })}
                placeholder="e.g., 2025 or Q3 2024"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Case Study Narrative + AI Polish */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Case Study Storytelling
              </h3>
              <div className="flex items-center gap-2">
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as typeof tone)}
                  aria-label="Case study AI tone"
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  <option value="editorial">Editorial tone</option>
                  <option value="technical">Technical tone</option>
                  <option value="concise">Executive concise</option>
                </select>
                <button
                  type="button"
                  onClick={handlePolishProject}
                  disabled={polishing}
                  className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {polishing ? 'Polishing...' : 'Polish Case Study with AI'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                One-Sentence Summary Hook (Shown on Card)
              </label>
              <textarea
                rows={2}
                value={activeProject.summary}
                onChange={(e) => updateActive({ summary: e.target.value })}
                placeholder="What did you build or achieve in one clear sentence?"
                className="w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  01. The Challenge
                </label>
                <textarea
                  rows={4}
                  value={activeProject.challenge}
                  onChange={(e) => updateActive({ challenge: e.target.value })}
                  placeholder="What problem, constraint, or user friction needed solving?"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  02. Process &amp; Key Decisions
                </label>
                <textarea
                  rows={4}
                  value={activeProject.process}
                  onChange={(e) => updateActive({ process: e.target.value })}
                  placeholder="How did you research, architect, or design the solution?"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  03. Outcome &amp; Impact
                </label>
                <textarea
                  rows={4}
                  value={activeProject.outcome}
                  onChange={(e) => updateActive({ outcome: e.target.value })}
                  placeholder="What changed after launch? What measurable result was achieved?"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Quantifiable Metrics */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between gap-4 mb-3">
              <div>
                <h3 className="text-xs font-semibold text-slate-700">
                  Measurable Impact Metrics (Up to 3)
                </h3>
                <p className="text-xs text-slate-500">
                  Numbers prove real-world impact (e.g., &ldquo;+42%&rdquo; · &ldquo;Conversion&rdquo; or &ldquo;1.4s&rdquo; · &ldquo;Load Time&rdquo;).
                </p>
              </div>
              {activeProject.metrics.length < 3 && (
                <button
                  type="button"
                  onClick={() =>
                    updateActive({
                      metrics: [...activeProject.metrics, { id: createId('met'), value: '', label: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add KPI
                </button>
              )}
            </div>

            {activeProject.metrics.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activeProject.metrics.map((met) => (
                  <div key={met.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                    <input
                      type="text"
                      value={met.value}
                      onChange={(e) =>
                        updateActive({
                          metrics: activeProject.metrics.map((m) =>
                            m.id === met.id ? { ...m, value: e.target.value } : m
                          ),
                        })
                      }
                      placeholder="+42%"
                      className="w-20 rounded-md border border-slate-200 px-2 py-1 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={met.label}
                      onChange={(e) =>
                        updateActive({
                          metrics: activeProject.metrics.map((m) =>
                            m.id === met.id ? { ...m, label: e.target.value } : m
                          ),
                        })
                      }
                      placeholder="Metric label"
                      className="flex-1 min-w-0 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateActive({
                          metrics: activeProject.metrics.filter((m) => m.id !== met.id),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Remove metric"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Media Uploads (Cover + Past Work Gallery) */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Primary Cover Image
              </label>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCoverUpload(file);
                  e.target.value = '';
                }}
              />
              {activeProject.coverImage ? (
                <div className="relative overflow-hidden rounded-xl border border-slate-200 aspect-video bg-slate-100">
                  <img
                    src={activeProject.coverImage.dataUrl}
                    alt={activeProject.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-2 right-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs hover:bg-white"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => updateActive({ coverImage: null })}
                      className="rounded-md bg-white/95 p-1.5 text-red-600 shadow-xs hover:bg-white"
                      aria-label="Remove cover image"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/30"
                >
                  <Upload className="h-5 w-5 text-slate-400" />
                  <span className="mt-2 text-xs font-medium text-slate-700">Upload Cover Visual</span>
                  <span className="mt-0.5 text-[11px] text-slate-400">16:9 or 4:3 recommended</span>
                </button>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">
                  Gallery &amp; Process Shots ({activeProject.galleryImages.length}/8)
                </label>
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) handleGalleryUpload(e.target.files);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Add Images
                </button>
              </div>
              {activeProject.galleryImages.length === 0 ? (
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/30"
                >
                  <ImagePlus className="h-5 w-5 text-slate-400" />
                  <span className="mt-2 text-xs font-medium text-slate-700">Upload Past Work Screenshots</span>
                  <span className="mt-0.5 text-[11px] text-slate-400">Multi-select supported</span>
                </button>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {activeProject.galleryImages.map((img) => (
                    <div key={img.id} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <img src={img.dataUrl} alt={img.alt || 'Gallery'} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          updateActive({
                            galleryImages: activeProject.galleryImages.filter((g) => g.id !== img.id),
                          })
                        }
                        className="absolute top-1 right-1 rounded-md bg-white/95 p-1 text-red-600 shadow-xs hover:bg-white"
                        aria-label="Remove gallery image"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Past Work Links & Stack Tags */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">
                  Project Links (Live Demo, Repo, PDF)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateActive({
                      links: [
                        ...activeProject.links,
                        { id: createId('lnk'), label: 'Live Site', url: '', type: 'live' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Add Link
                </button>
              </div>
              <div className="space-y-2">
                {activeProject.links.map((lnk) => (
                  <div key={lnk.id} className="flex items-center gap-2">
                    <select
                      value={lnk.type}
                      onChange={(e) =>
                        updateActive({
                          links: activeProject.links.map((l) =>
                            l.id === lnk.id ? { ...l, type: e.target.value as ProjectLinkType } : l
                          ),
                        })
                      }
                      className="rounded-md border border-slate-200 px-2 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="live">Live</option>
                      <option value="code">Code</option>
                      <option value="case-study">Doc</option>
                      <option value="video">Video</option>
                      <option value="other">Link</option>
                    </select>
                    <input
                      type="text"
                      value={lnk.label}
                      onChange={(e) =>
                        updateActive({
                          links: activeProject.links.map((l) =>
                            l.id === lnk.id ? { ...l, label: e.target.value } : l
                          ),
                        })
                      }
                      placeholder="Label"
                      className="w-28 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <input
                      type="url"
                      value={lnk.url}
                      onChange={(e) =>
                        updateActive({
                          links: activeProject.links.map((l) =>
                            l.id === lnk.id ? { ...l, url: e.target.value } : l
                          ),
                        })
                      }
                      placeholder="https://..."
                      className="flex-1 min-w-0 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateActive({
                          links: activeProject.links.filter((l) => l.id !== lnk.id),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Remove project link"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Deliverables, Stack &amp; Tools
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTag();
                    }
                  }}
                  placeholder="Type a skill or tool and press Enter..."
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Add
                </button>
              </div>
              {activeProject.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() =>
                          updateActive({
                            tags: activeProject.tags.filter((t) => t !== tag),
                          })
                        }
                        className="text-slate-400 hover:text-red-600"
                        aria-label={`Remove ${tag}`}
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </section>
      )}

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
          Continue to Experience &amp; Proof &rarr;
        </button>
      </div>
    </div>
  );
};
