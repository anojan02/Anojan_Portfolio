import type {
  Certificate,
  Education,
  Experience,
  Milestone,
  Profile,
  ProjectCategory,
  ProjectWithRelations,
  ResumeVersion,
  SiteSettings,
  SkillCategoryWithSkills,
  SocialLink,
} from '@anojan/shared';

export interface PortfolioBundle {
  profile: Profile;
  settings: SiteSettings;
  socials: SocialLink[];
  education: Education[];
  skillCategories: SkillCategoryWithSkills[];
  projectCategories: ProjectCategory[];
  projects: ProjectWithRelations[];
  experience: Experience[];
  certificates: Certificate[];
  milestones: Milestone[];
  activeResume: ResumeVersion | null;
}

const now = '2026-01-01T00:00:00Z';

export const FALLBACK_PORTFOLIO: PortfolioBundle = {
  profile: {
    id: 'fallback-profile',
    full_name: 'Anojan Rasalingam',
    initials: 'AR // CSE',
    professional_title: 'Computer Systems Engineering Undergraduate | Embedded Systems | IoT | Hardware Design',
    hero_tagline: 'Building Intelligent Systems Through Hardware, Embedded Software & Engineering Innovation',
    short_intro:
      'BSc (Hons) Computer Systems Engineering undergraduate at SLIIT with a passion for Embedded Systems, IoT, Hardware Design, Control Engineering, and Network Infrastructure. Transforming engineering concepts into practical systems through hardware prototyping, firmware development, and system integration.',
    biography:
      'I am currently pursuing a BSc (Hons) in Computer Systems Engineering at Sri Lanka Institute of Information Technology (SLIIT), currently in Year 3 – Semester 2.\n\nMy engineering focus sits at the intersection of hardware and software — designing embedded systems that interact with the physical world, building IoT platforms, and developing control systems that demand real-time precision.\n\nI enjoy building projects that combine hardware and software to solve real-world engineering challenges, from autonomous robotics and UAV design to enterprise network infrastructure and MATLAB-based signal processing systems.',
    career_objectives:
      'Seeking internships and graduate engineering roles in Embedded Systems, IoT, Robotics, Hardware Design, and Control Engineering.',
    interests: [
      'Embedded Systems',
      'IoT Development',
      'Hardware Design',
      'PCB Design',
      'Robotics',
      'Control Systems',
      'Network Infrastructure',
      'Linux Systems',
      'Aerospace',
      'Autonomous Platforms',
    ],
    profile_image_url: '/images/profile.jpg',
    email: 'anojrasan02@gmail.com',
    phone: null,
    location: 'Sri Lanka',
    availability_status: 'Available for Internships & Graduate Roles',
    is_available: true,
    study_year_label: 'Year 3 — Semester 2',
    updated_at: now,
  },
  settings: {
    id: 'fallback-settings',
    site_title: 'Anojan Rasalingam — Computer Systems Engineering',
    site_description:
      'Portfolio of Anojan Rasalingam, BSc (Hons) Computer Systems Engineering undergraduate at SLIIT.',
    brand_name: 'AR // CSE',
    logo_url: null,
    favicon_url: null,
    og_image_url: '/images/profile.jpg',
    default_theme: 'dark',
    accent_color: '#00d4ff',
    footer_text: 'Anojan Rasalingam · Computer Systems Engineering · SLIIT',
    section_visibility: {
      hero: true,
      about: true,
      education: true,
      skills: true,
      projects: true,
      experience: true,
      certificates: true,
      milestones: true,
      contact: true,
    },
    section_order: ['hero', 'about', 'education', 'skills', 'projects', 'experience', 'certificates', 'milestones', 'contact'],
    seo_keywords: ['Anojan Rasalingam', 'Embedded Systems', 'IoT', 'Hardware Design', 'SLIIT'],
    updated_at: now,
  },
  socials: [
    { id: 's1', platform: 'Email', label: 'anojrasan02@gmail.com', url: 'mailto:anojrasan02@gmail.com', icon: 'mail', display_order: 1, is_visible: true, created_at: now, updated_at: now },
    { id: 's2', platform: 'LinkedIn', label: 'linkedin.com/in/anojan-rasalingam', url: 'https://linkedin.com/in/anojan-rasalingam', icon: 'linkedin', display_order: 2, is_visible: true, created_at: now, updated_at: now },
    { id: 's3', platform: 'GitHub', label: 'github.com/anojan02', url: 'https://github.com/anojan02', icon: 'github', display_order: 3, is_visible: true, created_at: now, updated_at: now },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'Sri Lanka Institute of Information Technology (SLIIT)',
      short_name: 'SLIIT',
      degree: 'BSc (Hons) Computer Systems Engineering',
      specialization: 'Embedded Systems, Control Engineering, Computer Networks & Hardware Design',
      start_date: '2022',
      end_date: null,
      is_current: true,
      status_label: 'Year 3 — Semester 2 · Active',
      gpa_or_grade: null,
      description: null,
      coursework: [
        'Embedded Systems Design',
        'Control Systems Engineering',
        'Computer Networks',
        'Analog Electronics',
        'Advanced Computer Architecture',
        'Systems Modeling & Prototyping',
        'IoT Systems',
        'Signal Processing',
      ],
      achievements: [],
      display_order: 1,
      is_published: true,
      created_at: now,
      updated_at: now,
    },
  ],
  skillCategories: [],
  projectCategories: [],
  projects: [],
  experience: [],
  certificates: [],
  milestones: [],
  activeResume: null,
};
