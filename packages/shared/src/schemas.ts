import { z } from 'zod';

const safeUrlOptional = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
      } catch {
        return val.startsWith('/');
      }
    },
    { message: 'Must be a valid http(s), mailto, or relative URL' }
  )
  .nullable()
  .optional();

export const contactFormSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be under 100 characters'),
  sender_email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(150, 'Email must be under 150 characters'),
  subject: z
    .string()
    .trim()
    .min(3, 'Subject must be at least 3 characters')
    .max(200, 'Subject must be under 200 characters'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(3000, 'Message must be under 3000 characters'),
  website: z.string().max(0).optional(), // honeypot
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  initials: z.string().trim().min(1).max(20),
  professional_title: z.string().trim().min(2).max(200),
  hero_tagline: z.string().trim().min(5).max(300),
  short_intro: z.string().trim().min(10).max(1000),
  biography: z.string().trim().min(10).max(5000),
  career_objectives: z.string().trim().max(2000).nullable().optional(),
  interests: z.array(z.string().trim().min(1).max(80)).default([]),
  profile_image_url: safeUrlOptional,
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(40).nullable().optional(),
  location: z.string().trim().min(2).max(120),
  availability_status: z.string().trim().min(2).max(150),
  is_available: z.boolean(),
  study_year_label: z.string().trim().max(80).nullable().optional(),
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).nullable().optional(),
  icon: z.string().trim().max(50).nullable().optional(),
  display_order: z.number().int().min(0).default(0),
  is_visible: z.boolean().default(true),
});

export const skillSchema = z.object({
  category_id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  icon: z.string().trim().max(50).nullable().optional(),
  proficiency: z.number().int().min(0).max(100).nullable().optional(),
  experience_description: z.string().trim().max(500).nullable().optional(),
  display_order: z.number().int().min(0).default(0),
  is_visible: z.boolean().default(true),
  is_published: z.boolean().default(true),
});

export const projectSchema = z.object({
  code: z.string().trim().max(20).nullable().optional(),
  slug: z.string().trim().min(2).max(140),
  title: z.string().trim().min(2).max(200),
  category_id: z.string().uuid().nullable().optional(),
  short_description: z.string().trim().min(10).max(600),
  full_description: z.string().trim().max(6000).nullable().optional(),
  problem_statement: z.string().trim().max(2000).nullable().optional(),
  proposed_solution: z.string().trim().max(2000).nullable().optional(),
  objectives: z.array(z.string().trim().min(1)).default([]),
  features: z.array(z.string().trim().min(1)).default([]),
  hardware_components: z.array(z.string().trim().min(1)).default([]),
  software_technologies: z.array(z.string().trim().min(1)).default([]),
  system_architecture: z.string().trim().max(3000).nullable().optional(),
  technical_challenges: z.string().trim().max(2000).nullable().optional(),
  results: z.string().trim().max(2000).nullable().optional(),
  lessons_learned: z.string().trim().max(2000).nullable().optional(),
  highlights: z.array(z.string().trim().min(1)).default([]),
  thumbnail_url: safeUrlOptional,
  video_url: safeUrlOptional,
  documentation_url: safeUrlOptional,
  github_url: safeUrlOptional,
  demo_url: safeUrlOptional,
  duration: z.string().trim().max(100).nullable().optional(),
  team_info: z.string().trim().max(200).nullable().optional(),
  status: z.enum(['completed', 'in_progress', 'planned', 'archived']).default('completed'),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  display_order: z.number().int().min(0).default(0),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2).max(200),
  short_name: z.string().trim().max(40).nullable().optional(),
  degree: z.string().trim().min(2).max(200),
  specialization: z.string().trim().max(200).nullable().optional(),
  start_date: z.string().trim().min(2).max(50),
  end_date: z.string().trim().max(50).nullable().optional(),
  is_current: z.boolean().default(false),
  status_label: z.string().trim().max(120).nullable().optional(),
  gpa_or_grade: z.string().trim().max(60).nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  coursework: z.array(z.string().trim().min(1)).default([]),
  achievements: z.array(z.string().trim().min(1)).default([]),
  display_order: z.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const experienceSchema = z.object({
  organization: z.string().trim().min(2).max(200),
  position: z.string().trim().min(2).max(200),
  experience_type: z.enum(['internship', 'employment', 'freelance', 'research', 'volunteer', 'team']),
  location: z.string().trim().max(120).nullable().optional(),
  start_date: z.string().trim().min(2).max(50),
  end_date: z.string().trim().max(50).nullable().optional(),
  is_current: z.boolean().default(false),
  description: z.string().trim().max(3000).nullable().optional(),
  responsibilities: z.array(z.string().trim().min(1)).default([]),
  achievements: z.array(z.string().trim().min(1)).default([]),
  display_order: z.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(2).max(200),
  issuing_organization: z.string().trim().min(2).max(200),
  issue_date: z.string().trim().max(50).nullable().optional(),
  expiry_date: z.string().trim().max(50).nullable().optional(),
  credential_id: z.string().trim().max(120).nullable().optional(),
  verification_url: safeUrlOptional,
  file_url: safeUrlOptional,
  file_type: z.enum(['image', 'pdf']).nullable().optional(),
  category: z.string().trim().max(100).nullable().optional(),
  description: z.string().trim().max(1500).nullable().optional(),
  display_order: z.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const milestoneSchema = z.object({
  year_label: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1500).nullable().optional(),
  icon: z.string().trim().max(50).nullable().optional(),
  metric_value: z.number().int().min(0).nullable().optional(),
  metric_label: z.string().trim().max(120).nullable().optional(),
  milestone_type: z.enum(['timeline', 'stat']).default('timeline'),
  display_order: z.number().int().min(0).default(0),
  is_published: z.boolean().default(true),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(120),
  url: z.string().trim().min(3).max(500),
  icon: z.string().trim().max(50).nullable().optional(),
  display_order: z.number().int().min(0).default(0),
  is_visible: z.boolean().default(true),
});

export const siteSettingsSchema = z.object({
  site_title: z.string().trim().min(2).max(160),
  site_description: z.string().trim().min(10).max(500),
  brand_name: z.string().trim().min(1).max(60),
  logo_url: safeUrlOptional,
  favicon_url: safeUrlOptional,
  og_image_url: safeUrlOptional,
  default_theme: z.enum(['dark', 'light']).default('dark'),
  accent_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#00d4ff'),
  footer_text: z.string().trim().max(300),
  section_visibility: z.record(z.boolean()),
  section_order: z.array(z.string()),
  seo_keywords: z.array(z.string()),
});
