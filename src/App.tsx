import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import {
  ExperienceItem,
  PortfolioData,
  PortfolioProfile,
  ProjectItem,
  SkillGroup,
  SocialLink,
  TestimonialItem,
  ThemeConfig,
  WizardStepId,
} from './types/portfolio';
import { BLANK_PORTFOLIO, SAMPLE_PRESETS } from './data/presets';
import { exportPortfolioZip } from './utils/zipExporter';
import { StudioHeader } from './components/StudioHeader';
import { WizardSidebar, WIZARD_STEPS } from './components/WizardSidebar';
import { StepIdentity } from './components/StepIdentity';
import { StepTheme } from './components/StepTheme';
import { StepProjects } from './components/StepProjects';
import { StepExperience } from './components/StepExperience';
import { StepSocials } from './components/StepSocials';
import { StepReview } from './components/StepReview';
import { PreviewStudio } from './components/PreviewStudio';
import { AiImportModal } from './components/AiImportModal';

const STORAGE_KEY = 'webfolio_draft_v1';

function loadInitialPortfolio(): PortfolioData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as PortfolioData;
      if (parsed && parsed.profile && Array.isArray(parsed.projects)) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to default starter preset
  }
  return structuredClone(SAMPLE_PRESETS[0].data);
}

export default function App() {
  const [data, setData] = useState<PortfolioData>(loadInitialPortfolio);
  const [mode, setMode] = useState<'wizard' | 'preview'>('wizard');
  const [currentStep, setCurrentStep] = useState<WizardStepId>('identity');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors if user uploads exceptionally large files
    }
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
  };

  const updateProfile = (patch: Partial<PortfolioProfile>) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const updateTheme = (patch: Partial<ThemeConfig>) => {
    setData((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch },
    }));
  };

  const updateProjects = (projects: ProjectItem[]) => {
    setData((prev) => ({ ...prev, projects }));
  };

  const updateExperience = (experience: ExperienceItem[]) => {
    setData((prev) => ({ ...prev, experience }));
  };

  const updateSkills = (skillGroups: SkillGroup[]) => {
    setData((prev) => ({ ...prev, skillGroups }));
  };

  const updateTestimonials = (testimonials: TestimonialItem[]) => {
    setData((prev) => ({ ...prev, testimonials }));
  };

  const updateSocials = (socialLinks: SocialLink[]) => {
    setData((prev) => ({ ...prev, socialLinks }));
  };

  const handleLoadPreset = (presetId: string) => {
    const found = SAMPLE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setData(structuredClone(found.data));
    showToast('success', `Loaded ${found.name} (${found.discipline}) sample portfolio.`);
  };

  const handleResetBlank = () => {
    setData(structuredClone(BLANK_PORTFOLIO));
    setCurrentStep('identity');
    showToast('success', 'Started a fresh blank portfolio draft.');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortfolioData;
      if (!parsed || !parsed.profile || !Array.isArray(parsed.projects)) {
        throw new Error('This JSON file does not match the WebFolio backup format.');
      }
      setData(parsed);
      showToast('success', 'Portfolio backup JSON imported successfully.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to import JSON file.');
    }
  };

  const handleApplyAiDraft = (incoming: Partial<PortfolioData>, applyMode: 'replace' | 'merge') => {
    setData((prev) => {
      if (applyMode === 'merge') {
        return {
          ...prev,
          profile: {
            ...prev.profile,
            fullName: prev.profile.fullName || incoming.profile?.fullName || '',
            headline: prev.profile.headline || incoming.profile?.headline || '',
            location: prev.profile.location || incoming.profile?.location || '',
            availability: prev.profile.availability || incoming.profile?.availability || '',
            bio: prev.profile.bio || incoming.profile?.bio || '',
            email: prev.profile.email || incoming.profile?.email || '',
          },
          projects: [...prev.projects, ...(incoming.projects ?? [])],
          experience: [...prev.experience, ...(incoming.experience ?? [])],
          skillGroups: [...prev.skillGroups, ...(incoming.skillGroups ?? [])],
          socialLinks: [...prev.socialLinks, ...(incoming.socialLinks ?? [])],
        };
      }
      return {
        ...prev,
        profile: {
          ...prev.profile,
          ...(incoming.profile ?? {}),
          headshot: prev.profile.headshot,
          resumeFile: prev.profile.resumeFile,
        },
        projects: incoming.projects ?? prev.projects,
        experience: incoming.experience ?? prev.experience,
        skillGroups: incoming.skillGroups ?? prev.skillGroups,
        socialLinks: incoming.socialLinks ?? prev.socialLinks,
      };
    });
    showToast('success', 'AI portfolio draft applied! Review and customize any step.');
  };

  const handleDownloadZip = async () => {
    setIsExporting(true);
    try {
      const { fileName, fileCount } = await exportPortfolioZip(data);
      showToast('success', `Downloaded ${fileName} (${fileCount} files packaged).`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to build ZIP archive.');
    } finally {
      setIsExporting(false);
    }
  };

  const goToStep = (step: WizardStepId) => {
    setCurrentStep(step);
    setMode('wizard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <StudioHeader
        mode={mode}
        onGoWizard={() => setMode('wizard')}
        onOpenAiImport={() => setAiModalOpen(true)}
        onEnterPreview={() => {
          setMode('preview');
          window.scrollTo({ top: 0 });
        }}
        onDownloadZip={handleDownloadZip}
        isExporting={isExporting}
      />

      {mode === 'preview' ? (
        <PreviewStudio
          data={data}
          onUpdateTheme={updateTheme}
          onExitPreview={() => setMode('wizard')}
          onDownloadZip={handleDownloadZip}
          isExporting={isExporting}
        />
      ) : (
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 sm:px-6 py-8">
          {/* Mobile Step Selector */}
          <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 lg:hidden">
            {WIZARD_STEPS.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setCurrentStep(step.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  currentStep === step.id
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600'
                }`}
              >
                {step.number}. {step.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row items-start gap-8">
            <WizardSidebar
              currentStep={currentStep}
              data={data}
              onSelectStep={goToStep}
              onImportJson={handleImportJson}
              onResetBlank={handleResetBlank}
            />

            <div className="w-full min-w-0 flex-1 max-w-[880px]">
              {currentStep === 'identity' && (
                <StepIdentity
                  data={data}
                  onUpdateProfile={updateProfile}
                  onLoadPreset={handleLoadPreset}
                  onOpenAiImport={() => setAiModalOpen(true)}
                  onNext={() => goToStep('theme')}
                />
              )}
              {currentStep === 'theme' && (
                <StepTheme
                  data={data}
                  onUpdateTheme={updateTheme}
                  onBack={() => goToStep('identity')}
                  onNext={() => goToStep('projects')}
                />
              )}
              {currentStep === 'projects' && (
                <StepProjects
                  data={data}
                  onUpdateProjects={updateProjects}
                  onBack={() => goToStep('theme')}
                  onNext={() => goToStep('experience')}
                />
              )}
              {currentStep === 'experience' && (
                <StepExperience
                  data={data}
                  onUpdateExperience={updateExperience}
                  onUpdateSkills={updateSkills}
                  onUpdateTestimonials={updateTestimonials}
                  onBack={() => goToStep('projects')}
                  onNext={() => goToStep('socials')}
                />
              )}
              {currentStep === 'socials' && (
                <StepSocials
                  data={data}
                  onUpdateProfile={updateProfile}
                  onUpdateSocials={updateSocials}
                  onBack={() => goToStep('experience')}
                  onNext={() => goToStep('review')}
                />
              )}
              {currentStep === 'review' && (
                <StepReview
                  data={data}
                  onJumpStep={goToStep}
                  onEnterPreview={() => setMode('preview')}
                  onDownloadZip={handleDownloadZip}
                  isExporting={isExporting}
                  onBack={() => goToStep('socials')}
                />
              )}
            </div>
          </div>
        </main>
      )}

      <AiImportModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onApplyDraft={handleApplyAiDraft}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-white text-slate-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
