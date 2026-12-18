import type {
  Certificate,
  ContactFormValues,
  Education,
  Experience,
  Milestone,
  Profile,
  Project,
  ProjectCategory,
  ProjectImage,
  ProjectWithRelations,
  ResumeVersion,
  SiteSettings,
  Skill,
  SkillCategory,
  SkillCategoryWithSkills,
  SocialLink,
} from '@anojan/shared';
import { supabase } from '../lib/supabase';
import { FALLBACK_PORTFOLIO, type PortfolioBundle } from '../data/fallbackData';

export async function fetchPortfolioBundle(): Promise<PortfolioBundle> {
  if (!supabase) {
    return FALLBACK_PORTFOLIO;
  }

  const [
    profileRes,
    settingsRes,
    socialsRes,
    eduRes,
    skillCatsRes,
    skillsRes,
    projCatsRes,
    projsRes,
    projImgsRes,
    expRes,
    certsRes,
    milestonesRes,
    resumeRes,
  ] = await Promise.all([
    supabase.from('profile').select('*').limit(1).maybeSingle(),
    supabase.from('site_settings').select('*').limit(1).maybeSingle(),
    supabase.from('social_links').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('education').select('*').eq('is_published', true).order('display_order'),
    supabase.from('skill_categories').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('skills').select('*').eq('is_published', true).eq('is_visible', true).order('display_order'),
    supabase.from('project_categories').select('*').order('display_order'),
    supabase.from('projects').select('*').eq('is_published', true).order('display_order'),
    supabase.from('project_images').select('*').order('display_order'),
    supabase.from('experience').select('*').eq('is_published', true).order('display_order'),
    supabase.from('certificates').select('*').eq('is_published', true).order('display_order'),
    supabase.from('milestones').select('*').eq('is_published', true).order('display_order'),
    supabase.from('resume_versions').select('*').eq('is_active', true).limit(1).maybeSingle(),
  ]);

  const skillCats = (skillCatsRes.data ?? []) as SkillCategory[];
  const skills = (skillsRes.data ?? []) as Skill[];
  const skillCategories: SkillCategoryWithSkills[] = skillCats.map((cat) => ({
    ...cat,
    skills: skills.filter((s) => s.category_id === cat.id),
  }));

  const projCats = (projCatsRes.data ?? []) as ProjectCategory[];
  const projs = (projsRes.data ?? []) as Project[];
  const projImgs = (projImgsRes.data ?? []) as ProjectImage[];

  const projects: ProjectWithRelations[] = projs.map((p) => ({
    ...p,
    category: projCats.find((c) => c.id === p.category_id) ?? null,
    technologies: [],
    images: projImgs.filter((img) => img.project_id === p.id),
  }));

  return {
    profile: (profileRes.data as Profile | null) ?? FALLBACK_PORTFOLIO.profile,
    settings: (settingsRes.data as SiteSettings | null) ?? FALLBACK_PORTFOLIO.settings,
    socials: (socialsRes.data as SocialLink[]) ?? [],
    education: (eduRes.data as Education[]) ?? [],
    skillCategories,
    projectCategories: projCats,
    projects,
    experience: (expRes.data as Experience[]) ?? [],
    certificates: (certsRes.data as Certificate[]) ?? [],
    milestones: (milestonesRes.data as Milestone[]) ?? [],
    activeResume: (resumeRes.data as ResumeVersion | null) ?? null,
  };
}

export async function submitContactMessage(values: ContactFormValues): Promise<void> {
  if (!supabase) {
    throw new Error('Backend is not configured. Please email directly.');
  }

  // Try the rate-limited Edge Function first
  const { error: fnError } = await supabase.functions.invoke('submit-contact', {
    body: values,
  });

  if (!fnError) return;

  // Fallback to RLS-protected direct insert if Edge Function is not yet deployed
  const { error: insertError } = await supabase.from('contact_messages').insert({
    sender_name: values.sender_name,
    sender_email: values.sender_email,
    subject: values.subject,
    message: values.message,
    status: 'unread',
  });

  if (insertError) {
    throw new Error(insertError.message || 'Failed to send message.');
  }
}
