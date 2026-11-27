import { PortfolioData } from '../types/portfolio';

export function createId(prefix = 'item'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export const BLANK_PORTFOLIO: PortfolioData = {
  version: 1,
  profile: {
    fullName: '',
    headline: '',
    location: '',
    availability: '',
    bio: '',
    email: '',
    primaryCtaLabel: 'Get in Touch',
    primaryCtaUrl: '',
    headshot: null,
    resumeFile: null,
    heroStats: [],
    footerNote: '',
  },
  theme: {
    templateId: 'minimal',
    accentColor: '#2563EB',
    showStatsBar: true,
    showExperience: true,
    showSkills: true,
    showTestimonials: true,
  },
  projects: [],
  experience: [],
  skillGroups: [],
  testimonials: [],
  socialLinks: [],
};

export interface SamplePreset {
  id: string;
  name: string;
  discipline: string;
  summary: string;
  data: PortfolioData;
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: 'product-designer',
    name: 'Elena Vance',
    discipline: 'Product Designer',
    summary: 'Case-study driven portfolio for design & software systems',
    data: {
      version: 1,
      profile: {
        fullName: 'Elena Vance',
        headline: 'Lead Product Designer shaping clear financial and creative tools.',
        location: 'London, UK',
        availability: 'Available for Q2 2026 advisory',
        bio: 'I partner with product teams from early zero-to-one discovery through design systems at scale. Over the past eight years I have led flagship redesigns across fintech, architectural tools, and publishing workflows.',
        email: 'elena@vance.studio',
        primaryCtaLabel: 'Start a Project',
        primaryCtaUrl: 'mailto:elena@vance.studio',
        headshot: {
          id: 'asset_elena_avatar',
          filename: 'elena-vance-portrait.jpg',
          mimeType: 'image/jpeg',
          dataUrl: '/src/assets/images/sample_designer_avatar_1795782368635.jpg',
          alt: 'Elena Vance studio portrait',
        },
        resumeFile: null,
        heroStats: [
          { id: 'st_1', value: '8+ yrs', label: 'Product & Systems Design' },
          { id: 'st_2', value: '14', label: 'Shipped Digital Products' },
          { id: 'st_3', value: '+38%', label: 'Avg. Activation Lift' },
          { id: 'st_4', value: '4.2M', label: 'End Users Reached' },
        ],
        footerNote: 'Designed with clarity in London.',
      },
      theme: {
        templateId: 'minimal',
        accentColor: '#2563EB',
        showStatsBar: true,
        showExperience: true,
        showSkills: true,
        showTestimonials: true,
      },
      projects: [
        {
          id: 'proj_meridian',
          title: 'Meridian Treasury Console',
          role: 'Lead Product Designer',
          clientOrContext: 'Meridian Financial',
          timeframe: '2025',
          category: 'Product Design',
          featured: true,
          summary: 'Rebuilt multi-currency cashflow forecasting and approval workflows for mid-market finance teams.',
          challenge:
            'Treasury analysts were exporting spreadsheets out of three disconnected dashboards before every weekly liquidity meeting, causing manual reconciliation errors and slow wire approvals.',
          process:
            'Shadowed 18 finance controllers across Europe, consolidated 14 fragmented tables into a unified ledger workspace, and introduced a keyboard-first approval drawer with inline variance flags.',
          outcome:
            'Finance teams cut weekly reconciliation time by more than half and completed cross-border approvals in a single sitting without leaving the platform.',
          metrics: [
            { id: 'm1', value: '-54%', label: 'Reconciliation Time' },
            { id: 'm2', value: '+41%', label: 'Daily Active Controllers' },
            { id: 'm3', value: '99.4%', label: 'Approval Accuracy' },
          ],
          tags: ['Design Systems', 'FinTech', 'User Research', 'Prototyping'],
          coverImage: {
            id: 'asset_proj_fintech',
            filename: 'meridian-console.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_fintech_1795782368594.jpg',
            alt: 'Meridian Treasury Console displayed on laptop',
          },
          galleryImages: [
            {
              id: 'asset_proj_fintech_gal',
              filename: 'meridian-print-spec.jpg',
              mimeType: 'image/jpeg',
              dataUrl: '/src/assets/images/sample_project_brand_1795782369118.jpg',
              alt: 'Meridian visual identity documentation',
            },
          ],
          links: [
            { id: 'lnk_1', label: 'Live Product', url: 'https://example.com/meridian', type: 'live' },
            { id: 'lnk_2', label: 'Design System Spec', url: 'https://example.com/meridian-spec', type: 'case-study' },
          ],
        },
        {
          id: 'proj_kanso',
          title: 'Kanso Monograph & Print Store',
          role: 'Design Director',
          clientOrContext: 'Kanso Press',
          timeframe: '2024',
          category: 'Editorial & Web',
          featured: false,
          summary: 'Editorial commerce experience and tactile print packaging system for an independent architecture publisher.',
          challenge:
            'Kanso Press needed an online storefront that preserved the unhurried feel of a physical bookshop while supporting high-volume limited edition drops.',
          process:
            'Developed a quiet paper-toned grid system, high-resolution spread previews, and streamlined single-page checkout tailored for collectors.',
          outcome:
            'Sold out three consecutive print runs within 48 hours while doubling average order value through curated bundle pairings.',
          metrics: [
            { id: 'm4', value: '2.1x', label: 'Average Order Value' },
            { id: 'm5', value: '48 hrs', label: 'Edition Sell-Out' },
          ],
          tags: ['Editorial Web', 'E-Commerce', 'Art Direction'],
          coverImage: {
            id: 'asset_proj_brand',
            filename: 'kanso-monograph.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_brand_1795782369118.jpg',
            alt: 'Minimal hardcover monograph book and tactile packaging',
          },
          galleryImages: [],
          links: [
            { id: 'lnk_3', label: 'Visit Storefront', url: 'https://example.com/kanso', type: 'live' },
          ],
        },
        {
          id: 'proj_aura',
          title: 'Aura-Pro Companion Interface',
          role: 'Interaction & Hardware UI',
          clientOrContext: 'Aura Audio Labs',
          timeframe: '2024',
          category: 'Hardware UI',
          featured: false,
          summary: 'Synchronized desktop calibration app and tactile rotary control language for a studio mastering unit.',
          challenge:
            'Audio engineers struggled to bridge physical rotary hardware adjustments with subtle digital EQ curve presets during live mastering sessions.',
          process:
            'Co-designed the physical bezel legends alongside a zero-latency desktop companion view with high-contrast dark studio legibility.',
          outcome:
            'Adopted as the flagship workflow across 320+ independent mastering studios within six months of launch.',
          metrics: [
            { id: 'm6', value: '320+', label: 'Studios Onboarded' },
            { id: 'm7', value: '4.9/5', label: 'Engineer Satisfaction' },
          ],
          tags: ['Hardware UI', 'Audio Tools', 'Dark Mode'],
          coverImage: {
            id: 'asset_proj_hardware',
            filename: 'aura-pro-hardware.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_hardware_1795782370377.jpg',
            alt: 'Aura-Pro brushed aluminum hardware audio controller',
          },
          galleryImages: [],
          links: [
            { id: 'lnk_4', label: 'Product Overview', url: 'https://example.com/aura', type: 'live' },
          ],
        },
      ],
      experience: [
        {
          id: 'exp_1',
          role: 'Principal Product Designer',
          organization: 'Meridian Financial',
          period: '2023 — Present',
          description: 'Leading core workspace architecture, multi-product design tokens, and product discovery across a 14-person design team.',
        },
        {
          id: 'exp_2',
          role: 'Senior Product Designer',
          organization: 'Northstar Studio',
          period: '2020 — 2023',
          description: 'Shipped end-to-end digital products, brand systems, and web platforms for B2B SaaS and hardware startups.',
        },
        {
          id: 'exp_3',
          role: 'UX Designer',
          organization: 'Forma Digital',
          period: '2018 — 2020',
          description: 'Conducted usability research and designed responsive analytics workflows for European enterprise clients.',
        },
      ],
      skillGroups: [
        {
          id: 'sk_1',
          groupName: 'Product & Strategy',
          items: ['Product Architecture', 'User Research', 'Information Architecture', 'Design Systems', 'Rapid Prototyping'],
        },
        {
          id: 'sk_2',
          groupName: 'Craft & Engineering',
          items: ['Figma & Tokens', 'HTML5 & CSS Grid', 'TypeScript / React', 'Motion Choreography', 'WCAG Accessibility'],
        },
      ],
      testimonials: [
        {
          id: 'test_1',
          quote:
            'Elena brought rare clarity to our most complex financial workflow. Within two quarters of shipping her redesign, customer onboarding calls dropped by half because the product spoke for itself.',
          authorName: 'David Thorne',
          authorRole: 'VP of Product',
          organization: 'Meridian Financial',
        },
      ],
      socialLinks: [
        { id: 'soc_1', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com' },
        { id: 'soc_2', platform: 'dribbble', label: 'Dribbble', url: 'https://dribbble.com' },
        { id: 'soc_3', platform: 'github', label: 'GitHub', url: 'https://github.com' },
        { id: 'soc_4', platform: 'twitter', label: 'X / Twitter', url: 'https://x.com' },
      ],
    },
  },
  {
    id: 'software-engineer',
    name: 'Marcus Chen',
    discipline: 'Systems & Web Engineer',
    summary: 'Technical portfolio highlighting architecture, latency wins & open source',
    data: {
      version: 1,
      profile: {
        fullName: 'Marcus Chen',
        headline: 'Principal Full-Stack Engineer building resilient, low-latency web platforms.',
        location: 'San Francisco, CA',
        availability: 'Open to Principal / Staff roles',
        bio: 'I specialize in distributed TypeScript services, real-time collaborative interfaces, and developer tooling. Focused on measurable reliability, clean APIs, and shipping software teams love maintaining.',
        email: 'marcus@chen.dev',
        primaryCtaLabel: 'Email Marcus',
        primaryCtaUrl: 'mailto:marcus@chen.dev',
        headshot: {
          id: 'asset_marcus_avatar',
          filename: 'marcus-chen-portrait.jpg',
          mimeType: 'image/jpeg',
          dataUrl: '/src/assets/images/sample_designer_avatar_1795782368635.jpg',
          alt: 'Portrait photo',
        },
        resumeFile: null,
        heroStats: [
          { id: 'st_m1', value: '99.98%', label: 'Production Uptime' },
          { id: 'st_m2', value: '42ms', label: 'P95 API Latency' },
          { id: 'st_m3', value: '3.4k', label: 'GitHub Stars' },
          { id: 'st_m4', value: '10 yrs', label: 'Engineering Experience' },
        ],
        footerNote: 'Built with clean standards.',
      },
      theme: {
        templateId: 'noir',
        accentColor: '#F2B705',
        showStatsBar: true,
        showExperience: true,
        showSkills: true,
        showTestimonials: true,
      },
      projects: [
        {
          id: 'proj_pulse',
          title: 'Telemetry Stream Engine',
          role: 'Principal Architect',
          clientOrContext: 'OpenTelemetry Cloud',
          timeframe: '2025',
          category: 'Distributed Systems',
          featured: true,
          summary: 'High-throughput ingestion pipeline and live query console processing 180k events per second.',
          challenge:
            'Legacy batch indexing introduced a 9-minute delay before engineers could inspect production trace anomalies during live incidents.',
          process:
            'Architected a streaming WebSocket fan-out layer backed by partitioned columnar buffers and a zero-allocation query parser in TypeScript and Rust.',
          outcome:
            'Reduced trace-to-dashboard visibility from 9 minutes down to 1.4 seconds while cutting cloud compute expenditure by 34%.',
          metrics: [
            { id: 'mm1', value: '1.4s', label: 'Event Visibility' },
            { id: 'mm2', value: '180k/s', label: 'Peak Throughput' },
            { id: 'mm3', value: '-34%', label: 'Compute Cost' },
          ],
          tags: ['TypeScript', 'Rust', 'WebSockets', 'PostgreSQL'],
          coverImage: {
            id: 'asset_eng_fintech',
            filename: 'telemetry-console.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_fintech_1795782368594.jpg',
            alt: 'Telemetry analytics dashboard on laptop',
          },
          galleryImages: [],
          links: [
            { id: 'le1', label: 'GitHub Repository', url: 'https://github.com', type: 'code' },
            { id: 'le2', label: 'Architecture Writeup', url: 'https://example.com/telemetry', type: 'case-study' },
          ],
        },
        {
          id: 'proj_dsp',
          title: 'WebAudio Patch Matrix',
          role: 'Creator & Maintainer',
          clientOrContext: 'Open Source',
          timeframe: '2024',
          category: 'Developer Tools',
          featured: false,
          summary: 'Zero-dependency AudioWorklet routing graph and hardware MIDI bridge running natively in modern browsers.',
          challenge:
            'Browser-based audio tools suffered from main-thread jitter whenever UI state updated alongside complex DSP graphs.',
          process:
            'Isolated DSP scheduling onto lock-free shared ring buffers and shipped a declarative TypeScript graph compiler.',
          outcome:
            'Adopted by 12 commercial browser DAWs and earned over 3,400 GitHub stars.',
          metrics: [
            { id: 'mm4', value: '3.4k', label: 'GitHub Stars' },
            { id: 'mm5', value: '<3ms', label: 'Audio Roundtrip' },
          ],
          tags: ['WebAudio', 'WebAssembly', 'MIDI', 'Open Source'],
          coverImage: {
            id: 'asset_eng_hw',
            filename: 'webaudio-hardware.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_hardware_1795782370377.jpg',
            alt: 'Hardware audio controller',
          },
          galleryImages: [],
          links: [
            { id: 'le3', label: 'Source on GitHub', url: 'https://github.com', type: 'code' },
          ],
        },
      ],
      experience: [
        {
          id: 'ex_m1',
          role: 'Principal Systems Engineer',
          organization: 'Vertex Cloud',
          period: '2022 — Present',
          description: 'Owned ingestion reliability, real-time browser query tooling, and platform latency SLAs across 40+ microservices.',
        },
        {
          id: 'ex_m2',
          role: 'Senior Full-Stack Engineer',
          organization: 'Relay Labs',
          period: '2019 — 2022',
          description: 'Built collaborative document sync engine and TypeScript SDK used by 60,000+ monthly developers.',
        },
      ],
      skillGroups: [
        {
          id: 'sk_m1',
          groupName: 'Backend & Infrastructure',
          items: ['TypeScript / Node.js', 'Rust', 'PostgreSQL', 'Redis Streams', 'Docker & Kubernetes'],
        },
        {
          id: 'sk_m2',
          groupName: 'Frontend & Tooling',
          items: ['React 19', 'WebSockets / SSE', 'Canvas & WebAudio', 'Performance Profiling', 'Automated Testing'],
        },
      ],
      testimonials: [
        {
          id: 'tm1',
          quote:
            'Marcus is the rare engineer who can debug a kernel bottleneck at 10am and refine a frontend interaction state by 2pm. His telemetry rewrite saved us six figures in annual infrastructure.',
          authorName: 'Priya Nair',
          authorRole: 'CTO',
          organization: 'Vertex Cloud',
        },
      ],
      socialLinks: [
        { id: 'sm1', platform: 'github', label: 'GitHub', url: 'https://github.com' },
        { id: 'sm2', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com' },
        { id: 'sm3', platform: 'twitter', label: 'X / Twitter', url: 'https://x.com' },
      ],
    },
  },
  {
    id: 'creative-director',
    name: 'Sora Takahashi',
    discipline: 'Architecture & Spatial',
    summary: 'Editorial monograph showcasing spatial work, exhibitions & print',
    data: {
      version: 1,
      profile: {
        fullName: 'Sora Takahashi',
        headline: 'Spatial Architect & Editorial Director crafting quiet built environments.',
        location: 'Kyoto & Zurich',
        availability: 'Accepting 2026 commissions',
        bio: 'Working at the intersection of concrete architecture, daylight choreography, and exhibition design. Every commission balances structural honesty with tactile local materials.',
        email: 'studio@takahashi-spatial.com',
        primaryCtaLabel: 'Commission Inquiry',
        primaryCtaUrl: 'mailto:studio@takahashi-spatial.com',
        headshot: {
          id: 'asset_sora_avatar',
          filename: 'sora-portrait.jpg',
          mimeType: 'image/jpeg',
          dataUrl: '/src/assets/images/sample_designer_avatar_1795782368635.jpg',
          alt: 'Studio portrait',
        },
        resumeFile: null,
        heroStats: [
          { id: 'ss1', value: '19', label: 'Built Pavilions & Interiors' },
          { id: 'ss2', value: '6', label: 'International Design Awards' },
          { id: 'ss3', value: '12', label: 'Years Practice' },
        ],
        footerNote: 'Takahashi Spatial Practice — Kyoto / Zurich.',
      },
      theme: {
        templateId: 'monograph',
        accentColor: '#E11D48',
        showStatsBar: true,
        showExperience: true,
        showSkills: true,
        showTestimonials: true,
      },
      projects: [
        {
          id: 'proj_pavilion',
          title: 'Kamo River Reflection Pavilion',
          role: 'Lead Architect',
          clientOrContext: 'Kyoto Arts Foundation',
          timeframe: '2025',
          category: 'Architecture',
          featured: true,
          summary: 'Cast-in-place board-formed concrete gallery framed around a seasonal reflecting basin.',
          challenge:
            'The urban riverfront parcel required acoustic shelter from adjacent traffic while welcoming diffused northern daylight into fragile sculpture galleries.',
          process:
            'Positioned monolithic staggered concrete baffle walls to deflect ambient noise and reflect western golden-hour warmth across a shallow slate courtyard pool.',
          outcome:
            'Welcomed 94,000 exhibition visitors in its inaugural year and received the East Asia Spatial Craft Citation.',
          metrics: [
            { id: 'ms1', value: '94,000', label: 'Inaugural Visitors' },
            { id: 'ms2', value: '1,450 m²', label: 'Gallery Footprint' },
            { id: 'ms3', value: '-18 dB', label: 'Acoustic Attenuation' },
          ],
          tags: ['Civic Architecture', 'Daylight Study', 'Concrete Craft'],
          coverImage: {
            id: 'asset_arch_pavilion',
            filename: 'kamo-pavilion.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_architecture_1795782368911.jpg',
            alt: 'Minimalist concrete gallery pavilion at golden hour',
          },
          galleryImages: [
            {
              id: 'asset_arch_book',
              filename: 'exhibition-catalogue.jpg',
              mimeType: 'image/jpeg',
              dataUrl: '/src/assets/images/sample_project_brand_1795782369118.jpg',
              alt: 'Exhibition monograph print publication',
            },
          ],
          links: [
            { id: 'ls1', label: 'Architectural Monograph', url: 'https://example.com/kamo', type: 'case-study' },
          ],
        },
        {
          id: 'proj_archive',
          title: 'Tactile Material Archive Vol. IV',
          role: 'Editor & Creative Director',
          clientOrContext: 'Zurich Design Museum',
          timeframe: '2024',
          category: 'Print & Exhibition',
          featured: false,
          summary: 'Hardcover linen-bound architectural material specimen catalogue and traveling exhibition.',
          challenge:
            'Translate physical stone, paper, and timber textures into an enduring archival publication for museum patrons.',
          process:
            'Paired uncoated cotton stock inserts with natural-light studio photography and bilingual typographic grids.',
          outcome:
            'Published in three printings across Tokyo, Zurich, and London museum bookshops.',
          metrics: [
            { id: 'ms4', value: '3', label: 'Global Printings' },
            { id: 'ms5', value: '240 pp', label: 'Archival Volume' },
          ],
          tags: ['Editorial', 'Exhibition Design', 'Typography'],
          coverImage: {
            id: 'asset_arch_print',
            filename: 'material-archive.jpg',
            mimeType: 'image/jpeg',
            dataUrl: '/src/assets/images/sample_project_brand_1795782369118.jpg',
            alt: 'Monograph book and tactile packaging',
          },
          galleryImages: [],
          links: [
            { id: 'ls2', label: 'Exhibition Notes', url: 'https://example.com/archive', type: 'live' },
          ],
        },
      ],
      experience: [
        {
          id: 'exs1',
          role: 'Founder & Principal Architect',
          organization: 'Takahashi Spatial',
          period: '2019 — Present',
          description: 'Directing cultural pavilions, museum interiors, and architectural monographs across Japan and Switzerland.',
        },
      ],
      skillGroups: [
        {
          id: 'sks1',
          groupName: 'Disciplines',
          items: ['Civic & Cultural Architecture', 'Exhibition Scenography', 'Daylight Modeling', 'Editorial Direction'],
        },
      ],
      testimonials: [
        {
          id: 'ts1',
          quote:
            'Sora turned a challenging riverfront plot into one of the most serene contemplative spaces in Kyoto.',
          authorName: 'Kenji Sato',
          authorRole: 'Curator',
          organization: 'Kyoto Arts Foundation',
        },
      ],
      socialLinks: [
        { id: 'ss_ig', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' },
        { id: 'ss_be', platform: 'behance', label: 'Behance', url: 'https://behance.net' },
        { id: 'ss_li', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com' },
      ],
    },
  },
];
