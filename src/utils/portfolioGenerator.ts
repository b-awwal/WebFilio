import { MediaAsset, PortfolioData, ProjectItem, SocialPlatform } from '../types/portfolio';

export interface GeneratedBundle {
  indexHtml: string;
  stylesCss: string;
  scriptJs: string;
  readmeMd: string;
  assetMap: Map<string, { asset: MediaAsset; exportPath: string }>;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('assets/')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function getSocialSvg(platform: SocialPlatform): string {
  switch (platform) {
    case 'github':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`;
    case 'linkedin':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`;
    case 'twitter':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/></svg>`;
    case 'instagram':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`;
    case 'youtube':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3v6Z"/></svg>`;
    default:
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>`;
  }
}

function buildThemeTokens(data: PortfolioData) {
  const accent = data.theme.accentColor || '#2563EB';
  if (data.theme.templateId === 'noir') {
    return {
      bg: '#050505',
      surface: '#111113',
      surfaceAlt: '#18181B',
      border: '#27272A',
      text: '#F4F4F5',
      textMuted: '#A1A1AA',
      accent,
      accentContrast: '#09090B',
      displayFont: "'Bricolage Grotesque', system-ui, sans-serif",
      bodyFont: "'Manrope', system-ui, sans-serif",
      isDark: true,
    };
  }
  if (data.theme.templateId === 'monograph') {
    return {
      bg: '#FAF8F5',
      surface: '#FFFFFF',
      surfaceAlt: '#F3EFE9',
      border: '#E5DFD5',
      text: '#1C1917',
      textMuted: '#57534E',
      accent,
      accentContrast: '#FFFFFF',
      displayFont: "'Playfair Display', Georgia, serif",
      bodyFont: "'DM Sans', system-ui, sans-serif",
      isDark: false,
    };
  }
  return {
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceAlt: '#F1F5F9',
    border: '#E2E8F0',
    text: '#0F172A',
    textMuted: '#475569',
    accent,
    accentContrast: '#FFFFFF',
    displayFont: "'Outfit', system-ui, sans-serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    isDark: false,
  };
}

function registerAsset(
  assetMap: Map<string, { asset: MediaAsset; exportPath: string }>,
  usedNames: Set<string>,
  asset: MediaAsset | null | undefined,
  mode: 'preview' | 'export'
): string {
  if (!asset) return '';
  const existing = assetMap.get(asset.id);
  if (existing) {
    return mode === 'export' ? existing.exportPath : asset.dataUrl;
  }

  let candidate = asset.filename || `asset-${asset.id}.jpg`;
  if (usedNames.has(candidate)) {
    const dotIdx = candidate.lastIndexOf('.');
    const base = dotIdx > 0 ? candidate.slice(0, dotIdx) : candidate;
    const ext = dotIdx > 0 ? candidate.slice(dotIdx) : '';
    let counter = 2;
    while (usedNames.has(`${base}-${counter}${ext}`)) {
      counter++;
    }
    candidate = `${base}-${counter}${ext}`;
  }
  usedNames.add(candidate);
  const exportPath = `assets/${candidate}`;
  assetMap.set(asset.id, { asset, exportPath });
  return mode === 'export' ? exportPath : asset.dataUrl;
}

export function generatePortfolioBundle(
  data: PortfolioData,
  mode: 'preview' | 'export'
): GeneratedBundle {
  const assetMap = new Map<string, { asset: MediaAsset; exportPath: string }>();
  const usedNames = new Set<string>();
  const tokens = buildThemeTokens(data);

  const profile = data.profile;
  const fullName = profile.fullName.trim() || 'Your Name';
  const headline =
    profile.headline.trim() || 'Independent creator building thoughtful digital and physical work.';
  const bio =
    profile.bio.trim() ||
    'Add your background, design or engineering focus, and what drives your best work in Step 1.';
  const headshotSrc = registerAsset(assetMap, usedNames, profile.headshot, mode);
  const resumeSrc = registerAsset(assetMap, usedNames, profile.resumeFile, mode);

  const categories = Array.from(
    new Set(data.projects.map((p) => p.category.trim()).filter(Boolean))
  );

  // Pre-register all project media so assetMap is complete for ZIP export
  const projectViews = data.projects.map((project: ProjectItem) => {
    const coverSrc = registerAsset(assetMap, usedNames, project.coverImage, mode);
    const gallery = project.galleryImages.map((img) => ({
      src: registerAsset(assetMap, usedNames, img, mode),
      alt: img.alt || project.title,
    }));
    return { project, coverSrc, gallery };
  });

  const primaryCtaHref = profile.primaryCtaUrl.trim()
    ? sanitizeUrl(profile.primaryCtaUrl)
    : profile.email.trim()
      ? `mailto:${escapeHtml(profile.email.trim())}`
      : '#contact';

  const stylesCss = `/* Generated by WebFolio */
:root {
  --bg: ${tokens.bg};
  --surface: ${tokens.surface};
  --surface-alt: ${tokens.surfaceAlt};
  --border: ${tokens.border};
  --text: ${tokens.text};
  --text-muted: ${tokens.textMuted};
  --accent: ${tokens.accent};
  --accent-contrast: ${tokens.accentContrast};
  --font-display: ${tokens.displayFont};
  --font-body: ${tokens.bodyFont};
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  --radius-card: 16px;
  --radius-btn: 10px;
}

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

img {
  max-width: 100%;
  display: block;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font-family: inherit;
  cursor: pointer;
}

.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 3-Zone Top Bar */
.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: ${tokens.isDark ? 'rgba(5, 5, 5, 0.88)' : 'rgba(255, 255, 255, 0.9)'};
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  height: 72px;
}

.brand-mark {
  font-family: var(--font-display);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  white-space: nowrap;
  flex-shrink: 0;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-links a {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-muted);
  white-space: nowrap;
  transition: color 150ms ease;
}

.nav-links a:hover {
  color: var(--text);
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  background-color: var(--accent);
  color: var(--accent-contrast);
  border: none;
  border-radius: var(--radius-btn);
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  flex-shrink: 0;
  transition: opacity 150ms ease, transform 150ms ease;
}

.btn-primary:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  background-color: transparent;
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  font-size: 0.875rem;
  font-weight: 500;
  white-space: nowrap;
  transition: border-color 150ms ease, background-color 150ms ease;
}

.btn-secondary:hover {
  border-color: var(--text-muted);
  background-color: var(--surface);
}

.mobile-menu-btn {
  display: none;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 0.875rem;
  font-weight: 500;
}

/* Split Hero */
.hero {
  padding: 72px 0 56px;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
  gap: 48px;
  align-items: stretch;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.hero-kicker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 0.875rem;
  color: var(--text-muted);
  margin-bottom: 20px;
}

.hero-kicker .sep {
  opacity: 0.45;
}

.hero-title {
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 4.2vw, 3.65rem);
  line-height: 1.1;
  letter-spacing: -0.025em;
  font-weight: ${data.theme.templateId === 'monograph' ? '600' : '700'};
  margin: 0 0 22px;
  text-wrap: balance;
}

.hero-bio {
  font-size: 1.0625rem;
  color: var(--text-muted);
  max-width: 60ch;
  margin: 0 0 32px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

.hero-media {
  position: relative;
  border-radius: var(--radius-card);
  overflow: hidden;
  border: 1px solid var(--border);
  background-color: var(--surface);
  min-height: 360px;
}

.hero-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-monogram {
  width: 100%;
  height: 100%;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 32px;
  background: linear-gradient(145deg, var(--surface) 0%, var(--surface-alt) 100%);
}

.hero-monogram-initials {
  font-family: var(--font-display);
  font-size: 4.5rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--accent);
}

/* Full-width Stats Row */
.stats-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 24px;
  padding: 28px 0;
  margin-top: 48px;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.stat-value {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text);
}

.stat-label {
  font-size: 0.8125rem;
  color: var(--text-muted);
  margin-top: 4px;
}

/* Sections */
.section {
  padding: 72px 0;
  border-top: 1px solid var(--border);
}

.section-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 36px;
}

.section-title {
  font-family: var(--font-display);
  font-size: clamp(1.625rem, 2.5vw, 2.25rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  margin: 0;
}

.section-subtitle {
  margin: 8px 0 0;
  color: var(--text-muted);
  font-size: 0.95rem;
}

/* Interactive Filter Tabs */
.filter-bar {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  background-color: var(--surface-alt);
  border-radius: 10px;
}

.filter-tab {
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  padding: 7px 14px;
  border-radius: 7px;
  white-space: nowrap;
  transition: background-color 150ms ease, color 150ms ease;
}

.filter-tab.is-active {
  background-color: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

/* Bento Project Grid */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
}

.project-card {
  display: flex;
  flex-direction: column;
  background-color: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  overflow: hidden;
  text-align: left;
  padding: 0;
  color: inherit;
  transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease;
}

.project-card:hover {
  transform: translateY(-3px);
  border-color: var(--text-muted);
}

.project-card.is-featured {
  grid-column: span 2;
  display: grid;
  grid-template-columns: 1.25fr 1fr;
}

.project-card[hidden] {
  display: none;
}

.project-cover {
  position: relative;
  background-color: var(--surface-alt);
  aspect-ratio: 16 / 10;
  overflow: hidden;
}

.project-card.is-featured .project-cover {
  aspect-ratio: auto;
  min-height: 360px;
}

.project-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 350ms cubic-bezier(0.16, 1, 0.3, 1);
}

.project-card:hover .project-cover img {
  transform: scale(1.025);
}

.project-cover-fallback {
  width: 100%;
  height: 100%;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-muted);
  background: linear-gradient(135deg, var(--surface-alt) 0%, var(--surface) 100%);
}

.project-body {
  padding: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
}

.project-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  color: var(--text-muted);
  margin-bottom: 10px;
}

.project-title {
  font-family: var(--font-display);
  font-size: 1.375rem;
  font-weight: 600;
  margin: 0 0 10px;
  line-height: 1.25;
}

.project-summary {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.9375rem;
}

.project-metrics-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.metric-inline-val {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text);
}

.metric-inline-lbl {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.project-cta-line {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--accent);
}

/* Experience & Skills */
.two-col-split {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 56px;
}

.timeline-list {
  display: flex;
  flex-direction: column;
}

.timeline-item {
  padding: 24px 0;
  border-top: 1px solid var(--border);
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 24px;
}

.timeline-item:last-child {
  border-bottom: 1px solid var(--border);
}

.timeline-period {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 0.8125rem;
  color: var(--text-muted);
  padding-top: 3px;
}

.timeline-role {
  font-family: var(--font-display);
  font-size: 1.0625rem;
  font-weight: 600;
  margin: 0 0 4px;
}

.timeline-org {
  font-size: 0.875rem;
  color: var(--accent);
  font-weight: 500;
  margin-bottom: 8px;
}

.timeline-desc {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--text-muted);
}

.skill-group {
  padding: 20px 0;
  border-top: 1px solid var(--border);
}

.skill-group:last-child {
  border-bottom: 1px solid var(--border);
}

.skill-group-title {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 600;
  margin: 0 0 10px;
}

.skill-items-inline {
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.7;
}

/* Testimonials */
.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 28px;
}

.testimonial-card {
  padding: 28px;
  background-color: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
}

.testimonial-quote {
  margin: 0;
  font-size: 1rem;
  line-height: 1.65;
  color: var(--text);
}

.testimonial-author {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.testimonial-author strong {
  color: var(--text);
  display: block;
}

/* Contact & Footer */
.contact-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 48px;
  background-color: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.social-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.social-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text);
  transition: border-color 150ms ease, background-color 150ms ease;
}

.social-link:hover {
  border-color: var(--accent);
  background-color: var(--surface-alt);
}

.site-footer {
  padding: 32px 0 48px;
  border-top: 1px solid var(--border);
  font-size: 0.875rem;
  color: var(--text-muted);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
}

/* Case Study Lightbox Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(4px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal-backdrop.is-open {
  display: flex;
}

.modal-panel {
  width: 100%;
  max-width: 920px;
  max-height: 90vh;
  overflow-y: auto;
  background-color: var(--bg);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 36px;
  position: relative;
}

.modal-close {
  position: sticky;
  top: 0;
  float: right;
  z-index: 10;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background-color: var(--surface);
  color: var(--text);
  font-size: 1.125rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.modal-hero-img {
  width: 100%;
  max-height: 440px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--border);
  margin: 20px 0 12px;
}

.modal-gallery-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}

.modal-thumb {
  width: 84px;
  height: 60px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 8px;
  overflow: hidden;
  background: var(--surface-alt);
}

.modal-thumb.is-active {
  border-color: var(--accent);
}

.modal-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-story-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  padding: 24px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin: 24px 0;
}

.modal-story-block h4 {
  font-family: var(--font-display);
  font-size: 0.9375rem;
  font-weight: 600;
  margin: 0 0 8px;
  color: var(--text);
}

.modal-story-block p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

@media (max-width: 960px) {
  .hero-grid,
  .project-card.is-featured,
  .two-col-split,
  .modal-story-grid {
    grid-template-columns: 1fr;
  }
  .project-card.is-featured {
    grid-column: span 1;
  }
  .projects-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .nav-links {
    display: none;
  }
  .nav-links.is-open {
    display: flex;
    flex-direction: column;
    position: absolute;
    top: 72px;
    left: 0;
    right: 0;
    padding: 20px 24px;
    background-color: var(--bg);
    border-bottom: 1px solid var(--border);
    align-items: flex-start;
  }
  .mobile-menu-btn {
    display: inline-flex;
  }
  .timeline-item {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .contact-banner,
  .modal-panel {
    padding: 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
`;

  const scriptJs = `// Generated by WebFolio
(function () {
  const filterTabs = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-category]');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category') || '';
        if (target === 'all' || cat === target) {
          card.removeAttribute('hidden');
        } else {
          card.setAttribute('hidden', 'true');
        }
      });
    });
  });

  // Mobile Menu
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const navLinks = document.getElementById('primary-nav');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Case Study Lightbox
  const modal = document.getElementById('project-modal');
  const modalBody = document.getElementById('project-modal-content');
  const closeBtn = document.getElementById('project-modal-close');

  function openProjectModal(projectId) {
    const source = document.getElementById('project-detail-' + projectId);
    if (!modal || !modalBody || !source) return;
    modalBody.innerHTML = source.innerHTML;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';

    const mainImg = modalBody.querySelector('.modal-hero-img');
    const thumbs = modalBody.querySelectorAll('.modal-thumb');
    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const src = thumb.getAttribute('data-src');
        if (mainImg && src) {
          mainImg.setAttribute('src', src);
        }
        thumbs.forEach((t) => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
      });
    });
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-project-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-project-open');
      if (id) openProjectModal(id);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeProjectModal);
  }

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeProjectModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeProjectModal();
  });
})();
`;

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const heroKickerParts: string[] = [];
  if (profile.location.trim()) heroKickerParts.push(escapeHtml(profile.location.trim()));
  if (profile.availability.trim()) heroKickerParts.push(escapeHtml(profile.availability.trim()));

  const heroKickerHtml =
    heroKickerParts.length > 0
      ? `<div class="hero-kicker">${heroKickerParts
          .map((part) => `<span>${part}</span>`)
          .join('<span class="sep" aria-hidden="true">·</span>')}</div>`
      : '';

  const statsHtml =
    data.theme.showStatsBar && profile.heroStats.length > 0
      ? `<div class="stats-strip">${profile.heroStats
          .map(
            (s) => `
          <div>
            <div class="stat-value">${escapeHtml(s.value)}</div>
            <div class="stat-label">${escapeHtml(s.label)}</div>
          </div>`
          )
          .join('')}
        </div>`
      : '';

  const filterHtml =
    categories.length > 1
      ? `<div class="filter-bar" role="tablist" aria-label="Filter projects by category">
          <button type="button" class="filter-tab is-active" data-filter="all">All Projects</button>
          ${categories
            .map(
              (cat) =>
                `<button type="button" class="filter-tab" data-filter="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
            )
            .join('')}
        </div>`
      : '';

  const projectCardsHtml =
    projectViews.length > 0
      ? `<div class="projects-grid">
          ${projectViews
            .map(({ project, coverSrc }) => {
              const metaItems = [project.role, project.clientOrContext, project.timeframe]
                .map((m) => m.trim())
                .filter(Boolean)
                .map((m) => `<span>${escapeHtml(m)}</span>`)
                .join('<span aria-hidden="true">·</span>');

              const metricsPreview =
                project.metrics.length > 0
                  ? `<div class="project-metrics-inline">
                      ${project.metrics
                        .slice(0, 3)
                        .map(
                          (m) => `
                        <div>
                          <div class="metric-inline-val">${escapeHtml(m.value)}</div>
                          <div class="metric-inline-lbl">${escapeHtml(m.label)}</div>
                        </div>`
                        )
                        .join('')}
                    </div>`
                  : '';

              return `
            <button
              type="button"
              class="project-card${project.featured ? ' is-featured' : ''}"
              data-category="${escapeHtml(project.category.trim())}"
              data-project-open="${escapeHtml(project.id)}"
            >
              <div class="project-cover">
                ${
                  coverSrc
                    ? `<img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(project.title)}" loading="lazy" />`
                    : `<div class="project-cover-fallback">${escapeHtml(project.title)}</div>`
                }
              </div>
              <div class="project-body">
                <div>
                  ${metaItems ? `<div class="project-meta">${metaItems}</div>` : ''}
                  <h3 class="project-title">${escapeHtml(project.title)}</h3>
                  <p class="project-summary">${escapeHtml(project.summary)}</p>
                </div>
                <div>
                  ${metricsPreview}
                  <div class="project-cta-line" style="margin-top: 16px;">Read Case Study &rarr;</div>
                </div>
              </div>
            </button>`;
            })
            .join('')}
        </div>`
      : `<p style="color: var(--text-muted);">No projects added yet. Add projects in Step 3 to showcase your work here.</p>`;

  const projectTemplatesHtml = projectViews
    .map(({ project, coverSrc, gallery }) => {
      const allMedia = [
        ...(coverSrc ? [{ src: coverSrc, alt: project.title }] : []),
        ...gallery,
      ];
      const metaItems = [project.category, project.role, project.clientOrContext, project.timeframe]
        .map((m) => m.trim())
        .filter(Boolean)
        .map((m) => escapeHtml(m))
        .join(' · ');

      return `
      <template id="project-detail-${escapeHtml(project.id)}">
        <div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 8px;">${metaItems}</div>
        <h2 style="font-family: var(--font-display); font-size: 2rem; line-height: 1.15; margin: 0 0 12px;">${escapeHtml(project.title)}</h2>
        <p style="font-size: 1.0625rem; color: var(--text-muted); margin: 0;">${escapeHtml(project.summary)}</p>

        ${
          allMedia.length > 0
            ? `<img class="modal-hero-img" src="${escapeHtml(allMedia[0].src)}" alt="${escapeHtml(allMedia[0].alt)}" />`
            : ''
        }
        ${
          allMedia.length > 1
            ? `<div class="modal-gallery-strip">
                ${allMedia
                  .map(
                    (img, i) => `
                  <button type="button" class="modal-thumb${i === 0 ? ' is-active' : ''}" data-src="${escapeHtml(img.src)}" aria-label="View project image ${i + 1}">
                    <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" />
                  </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        ${
          project.metrics.length > 0
            ? `<div class="stats-strip" style="margin-top: 20px; margin-bottom: 12px;">
                ${project.metrics
                  .map(
                    (m) => `
                  <div>
                    <div class="stat-value">${escapeHtml(m.value)}</div>
                    <div class="stat-label">${escapeHtml(m.label)}</div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : ''
        }

        <div class="modal-story-grid">
          <div class="modal-story-block">
            <h4>The Challenge</h4>
            <p>${escapeHtml(project.challenge || 'Context and constraints addressed during this engagement.')}</p>
          </div>
          <div class="modal-story-block">
            <h4>Process & Decisions</h4>
            <p>${escapeHtml(project.process || 'Key research, architecture, and execution choices.')}</p>
          </div>
          <div class="modal-story-block">
            <h4>Outcome & Impact</h4>
            <p>${escapeHtml(project.outcome || 'Final deliverables and measurable results achieved.')}</p>
          </div>
        </div>

        ${
          project.tags.length > 0
            ? `<div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 20px;">Deliverables &amp; Stack: ${project.tags
                .map((t) => escapeHtml(t))
                .join(' · ')}</div>`
            : ''
        }

        ${
          project.links.length > 0
            ? `<div style="display: flex; flex-wrap: wrap; gap: 12px;">
                ${project.links
                  .map(
                    (lnk) =>
                      `<a class="btn-secondary" href="${escapeHtml(sanitizeUrl(lnk.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(lnk.label || 'View Work')} &nearr;</a>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </template>`;
    })
    .join('');

  const showExpSection =
    (data.theme.showExperience && data.experience.length > 0) ||
    (data.theme.showSkills && data.skillGroups.length > 0);

  const experienceSectionHtml = showExpSection
    ? `<section id="experience" class="section">
        <div class="container">
          <div class="two-col-split">
            ${
              data.theme.showExperience && data.experience.length > 0
                ? `<div>
                    <div class="section-header" style="margin-bottom: 24px;">
                      <div>
                        <h2 class="section-title">Experience</h2>
                        <p class="section-subtitle">Career timeline and notable roles.</p>
                      </div>
                    </div>
                    <div class="timeline-list">
                      ${data.experience
                        .map(
                          (item) => `
                        <div class="timeline-item">
                          <div class="timeline-period">${escapeHtml(item.period)}</div>
                          <div>
                            <h3 class="timeline-role">${escapeHtml(item.role)}</h3>
                            <div class="timeline-org">${escapeHtml(item.organization)}</div>
                            <p class="timeline-desc">${escapeHtml(item.description)}</p>
                          </div>
                        </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : '<div></div>'
            }
            ${
              data.theme.showSkills && data.skillGroups.length > 0
                ? `<div>
                    <div class="section-header" style="margin-bottom: 24px;">
                      <div>
                        <h2 class="section-title">Capabilities</h2>
                        <p class="section-subtitle">Core tools and disciplines.</p>
                      </div>
                    </div>
                    <div>
                      ${data.skillGroups
                        .map(
                          (grp) => `
                        <div class="skill-group">
                          <h3 class="skill-group-title">${escapeHtml(grp.groupName)}</h3>
                          <div class="skill-items-inline">${grp.items.map((i) => escapeHtml(i)).join(' · ')}</div>
                        </div>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>
        </div>
      </section>`
    : '';

  const testimonialsSectionHtml =
    data.theme.showTestimonials && data.testimonials.length > 0
      ? `<section id="endorsements" class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <h2 class="section-title">Endorsements</h2>
                <p class="section-subtitle">Perspectives from collaborators and leadership.</p>
              </div>
            </div>
            <div class="testimonials-grid">
              ${data.testimonials
                .map(
                  (t) => `
                <blockquote class="testimonial-card" style="margin: 0;">
                  <p class="testimonial-quote">&ldquo;${escapeHtml(t.quote)}&rdquo;</p>
                  <footer class="testimonial-author">
                    <strong>${escapeHtml(t.authorName)}</strong>
                    <span>${[t.authorRole, t.organization].filter(Boolean).map(escapeHtml).join(' · ')}</span>
                  </footer>
                </blockquote>`
                )
                .join('')}
            </div>
          </div>
        </section>`
      : '';

  const navLinksHtml = [
    `<a href="#work">Selected Work</a>`,
    showExpSection ? `<a href="#experience">Experience</a>` : '',
    data.theme.showTestimonials && data.testimonials.length > 0
      ? `<a href="#endorsements">Endorsements</a>`
      : '',
    `<a href="#contact">Contact</a>`,
  ]
    .filter(Boolean)
    .join('');

  const headAssets =
    mode === 'export'
      ? `<link rel="stylesheet" href="styles.css" />\n    <script src="script.js" defer></script>`
      : `<style>${stylesCss}</style>`;

  const bodyScript = mode === 'preview' ? `<script>${scriptJs}</script>` : '';

  const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(fullName)} — Portfolio</title>
    <meta name="description" content="${escapeHtml(headline)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400;500;600&family=Outfit:wght@500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    ${headAssets}
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="#top" class="brand-mark">${escapeHtml(fullName)}</a>
        <nav id="primary-nav" class="nav-links" aria-label="Primary navigation">
          ${navLinksHtml}
        </nav>
        <div style="display: flex; align-items: center; gap: 10px;">
          <a href="${escapeHtml(primaryCtaHref)}" class="btn-primary">${escapeHtml(profile.primaryCtaLabel || 'Contact')}</a>
          <button type="button" id="mobile-menu-toggle" class="mobile-menu-btn" aria-expanded="false" aria-controls="primary-nav">Menu</button>
        </div>
      </div>
    </header>

    <main id="top">
      <section class="hero">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy">
              ${heroKickerHtml}
              <h1 class="hero-title">${escapeHtml(headline)}</h1>
              <p class="hero-bio">${escapeHtml(bio)}</p>
              <div class="hero-actions">
                <a href="${escapeHtml(primaryCtaHref)}" class="btn-primary">${escapeHtml(profile.primaryCtaLabel || 'Get in Touch')}</a>
                ${
                  resumeSrc
                    ? `<a href="${escapeHtml(resumeSrc)}" download class="btn-secondary">Download Resume</a>`
                    : profile.email.trim()
                      ? `<a href="mailto:${escapeHtml(profile.email.trim())}" class="btn-secondary">${escapeHtml(profile.email.trim())}</a>`
                      : ''
                }
              </div>
            </div>
            <div class="hero-media">
              ${
                headshotSrc
                  ? `<img src="${escapeHtml(headshotSrc)}" alt="${escapeHtml(fullName)} portrait" />`
                  : `<div class="hero-monogram">
                      <div class="hero-monogram-initials">${escapeHtml(initials || 'WF')}</div>
                      <div style="color: var(--text-muted); font-size: 0.9rem; margin-top: 8px;">${escapeHtml(fullName)}</div>
                    </div>`
              }
            </div>
          </div>
          ${statsHtml}
        </div>
      </section>

      <section id="work" class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title">Selected Work</h2>
              <p class="section-subtitle">Projects structured by challenge, process, and measurable outcome.</p>
            </div>
            ${filterHtml}
          </div>
          ${projectCardsHtml}
        </div>
      </section>

      ${experienceSectionHtml}
      ${testimonialsSectionHtml}

      <section id="contact" class="section">
        <div class="container">
          <div class="contact-banner">
            <div>
              <h2 class="section-title" style="margin-bottom: 8px;">Let&rsquo;s build something together</h2>
              <p style="margin: 0; color: var(--text-muted);">
                ${
                  profile.email.trim()
                    ? `Direct inquiries: <a href="mailto:${escapeHtml(profile.email.trim())}" style="color: var(--accent); font-weight: 500;">${escapeHtml(profile.email.trim())}</a>`
                    : 'Connect via any of the platforms listed here.'
                }
              </p>
            </div>
            <div class="social-row">
              ${data.socialLinks
                .filter((s) => s.url.trim())
                .map(
                  (s) =>
                    `<a class="social-link" href="${escapeHtml(sanitizeUrl(s.url))}" target="_blank" rel="noopener noreferrer">${getSocialSvg(s.platform)}<span>${escapeHtml(s.label || s.platform)}</span></a>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container footer-inner">
        <span>&copy; ${new Date().getFullYear()} ${escapeHtml(fullName)}. All rights reserved.</span>
        <span>${escapeHtml(profile.footerNote.trim() || 'Built with WebFolio.')}</span>
      </div>
    </footer>

    <div id="project-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Project case study">
      <div class="modal-panel">
        <button type="button" id="project-modal-close" class="modal-close" aria-label="Close case study">&times;</button>
        <div id="project-modal-content"></div>
      </div>
    </div>

    ${projectTemplatesHtml}
    ${bodyScript}
  </body>
</html>
`;

  const readmeMd = `# ${fullName} — Web Portfolio

Generated with **WebFolio**.

## Included Files
- \`index.html\` — Complete semantic HTML5 portfolio page
- \`styles.css\` — Responsive layout & theme stylesheet
- \`script.js\` — Interactive category filtering & case-study modal logic
- \`assets/\` — All uploaded profile photos, project covers, gallery images, and documents
- \`portfolio-data.json\` — Portable backup you can re-import into WebFolio anytime to edit and re-export

## How to Preview Locally
Unzip this folder and open \`index.html\` directly in any web browser, or run a local static server:
\`\`\`bash
npx serve .
\`\`\`

## How to Deploy for Free
- **Netlify Drop**: Drag and drop this unzipped folder at https://app.netlify.com/drop
- **Vercel**: Run \`npx vercel\` inside the unzipped folder
- **GitHub Pages**: Push all files to a repository and enable Pages in Settings
`;

  return { indexHtml, stylesCss, scriptJs, readmeMd, assetMap };
}
