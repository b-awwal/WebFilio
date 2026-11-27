export type PortfolioThemeId = 'minimal' | 'monograph' | 'noir';

export type WizardStepId =
  | 'identity'
  | 'theme'
  | 'projects'
  | 'experience'
  | 'socials'
  | 'review';

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'dribbble'
  | 'behance'
  | 'twitter'
  | 'instagram'
  | 'youtube'
  | 'substack'
  | 'website'
  | 'custom';

export type ProjectLinkType = 'live' | 'code' | 'case-study' | 'video' | 'other';

export interface MediaAsset {
  id: string;
  filename: string;
  mimeType: string;
  /** Either a data: URI (uploaded) or /src/assets/... path (bundled preset) */
  dataUrl: string;
  alt?: string;
}

export interface ProjectMetric {
  id: string;
  value: string;
  label: string;
}

export interface ProjectLink {
  id: string;
  label: string;
  url: string;
  type: ProjectLinkType;
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  clientOrContext: string;
  timeframe: string;
  category: string;
  featured: boolean;
  summary: string;
  challenge: string;
  process: string;
  outcome: string;
  metrics: ProjectMetric[];
  tags: string[];
  coverImage: MediaAsset | null;
  galleryImages: MediaAsset[];
  links: ProjectLink[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface SkillGroup {
  id: string;
  groupName: string;
  items: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  organization: string;
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface HeroStat {
  id: string;
  value: string;
  label: string;
}

export interface PortfolioProfile {
  fullName: string;
  headline: string;
  location: string;
  availability: string;
  bio: string;
  email: string;
  primaryCtaLabel: string;
  primaryCtaUrl: string;
  headshot: MediaAsset | null;
  resumeFile: MediaAsset | null;
  heroStats: HeroStat[];
  footerNote: string;
}

export interface ThemeConfig {
  templateId: PortfolioThemeId;
  accentColor: string;
  showStatsBar: boolean;
  showExperience: boolean;
  showSkills: boolean;
  showTestimonials: boolean;
}

export interface PortfolioData {
  version: 1;
  profile: PortfolioProfile;
  theme: ThemeConfig;
  projects: ProjectItem[];
  experience: ExperienceItem[];
  skillGroups: SkillGroup[];
  testimonials: TestimonialItem[];
  socialLinks: SocialLink[];
}
