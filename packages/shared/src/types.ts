export type ThemeMode = 'dark' | 'light';
export type ProjectStatus = 'completed' | 'in_progress' | 'planned' | 'archived';
export type ExperienceType = 'internship' | 'employment' | 'freelance' | 'research' | 'volunteer' | 'team';
export type MessageStatus = 'unread' | 'read' | 'archived';
export type MilestoneType = 'timeline' | 'stat';

export interface AdminUser {
  id: string;
  user_id: string;
  email: string;
  full_name: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  initials: string;
  professional_title: string;
  hero_tagline: string;
  short_intro: string;
  biography: string;
  career_objectives: string | null;
  interests: string[];
  profile_image_url: string | null;
  email: string;
  phone: string | null;
  location: string;
  availability_status: string;
  is_available: boolean;
  study_year_label: string | null;
  updated_at: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  icon: string | null;
  proficiency: number | null;
  experience_description: string | null;
  display_order: number;
  is_visible: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SkillCategoryWithSkills extends SkillCategory {
  skills: Skill[];
}

export interface ProjectCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Technology {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  created_at: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  created_at: string;
}

export interface Project {
  id: string;
  code: string | null;
  slug: string;
  title: string;
  category_id: string | null;
  short_description: string;
  full_description: string | null;
  problem_statement: string | null;
  proposed_solution: string | null;
  objectives: string[];
  features: string[];
  hardware_components: string[];
  software_technologies: string[];
  system_architecture: string | null;
  technical_challenges: string | null;
  results: string | null;
  lessons_learned: string | null;
  highlights: string[];
  thumbnail_url: string | null;
  video_url: string | null;
  documentation_url: string | null;
  github_url: string | null;
  demo_url: string | null;
  duration: string | null;
  team_info: string | null;
  status: ProjectStatus;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectWithRelations extends Project {
  category?: ProjectCategory | null;
  technologies: Technology[];
  images: ProjectImage[];
}

export interface Education {
  id: string;
  institution: string;
  short_name: string | null;
  degree: string;
  specialization: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  status_label: string | null;
  gpa_or_grade: string | null;
  description: string | null;
  coursework: string[];
  achievements: string[];
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: string;
  organization: string;
  position: string;
  experience_type: ExperienceType;
  location: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  responsibilities: string[];
  achievements: string[];
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuing_organization: string;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string | null;
  verification_url: string | null;
  file_url: string | null;
  file_type: 'image' | 'pdf' | null;
  category: string | null;
  description: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  id: string;
  year_label: string;
  title: string;
  description: string | null;
  icon: string | null;
  metric_value: number | null;
  metric_label: string | null;
  milestone_type: MilestoneType;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ResumeVersion {
  id: string;
  title: string;
  version_label: string;
  file_name: string;
  storage_path: string;
  public_url: string | null;
  file_size_bytes: number;
  is_active: boolean;
  notes: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  ip_hash: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  site_description: string;
  brand_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  og_image_url: string | null;
  default_theme: ThemeMode;
  accent_color: string;
  footer_text: string;
  section_visibility: Record<string, boolean>;
  section_order: string[];
  seo_keywords: string[];
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  bucket_name: string;
  storage_path: string;
  public_url: string | null;
  mime_type: string;
  file_size_bytes: number;
  category: string;
  alt_text: string | null;
  is_public: boolean;
  uploaded_by: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  admin_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  created_at: string;
}
