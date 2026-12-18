-- 0002_rls_policies.sql
-- Strict Row Level Security on all tables with explicit admin_users verification

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- admin_users: only active admins can view their own record or admin list; never public
CREATE POLICY "Admins can view admin_users"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- profile: public read, admin write
CREATE POLICY "Public can view profile"
  ON public.profile FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage profile"
  ON public.profile FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skill_categories: public read visible, admin all
CREATE POLICY "Public can view visible skill categories"
  ON public.skill_categories FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Admins can manage skill categories"
  ON public.skill_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skills: public read published & visible, admin all
CREATE POLICY "Public can view published skills"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING ((is_published = true AND is_visible = true) OR public.is_admin());

CREATE POLICY "Admins can manage skills"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_categories: public read, admin write
CREATE POLICY "Public can view project categories"
  ON public.project_categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage project categories"
  ON public.project_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects: public read published, admin all
CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_images: public read only for published projects, admin all
CREATE POLICY "Public can view images of published projects"
  ON public.project_images FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.is_published = true
    )
  );

CREATE POLICY "Admins can manage project images"
  ON public.project_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- technologies: public read, admin write
CREATE POLICY "Public can view technologies"
  ON public.technologies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage technologies"
  ON public.technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_technologies: public read for published projects, admin all
CREATE POLICY "Public can view published project technologies"
  ON public.project_technologies FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.is_published = true
    )
  );

CREATE POLICY "Admins can manage project technologies"
  ON public.project_technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- education: public read published, admin all
CREATE POLICY "Public can view published education"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage education"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- experience: public read published, admin all
CREATE POLICY "Public can view published experience"
  ON public.experience FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage experience"
  ON public.experience FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- certificates: public read published, admin all
CREATE POLICY "Public can view published certificates"
  ON public.certificates FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage certificates"
  ON public.certificates FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- milestones: public read published, admin all
CREATE POLICY "Public can view published milestones"
  ON public.milestones FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage milestones"
  ON public.milestones FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- resume_versions: public can ONLY see the single active published CV; admin sees all
CREATE POLICY "Public can view active resume version"
  ON public.resume_versions FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage resume versions"
  ON public.resume_versions FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- social_links: public read visible, admin all
CREATE POLICY "Public can view visible social links"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

CREATE POLICY "Admins can manage social links"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_messages: NEVER readable/updatable/deletable by public.
-- Public inserts should go through the submit-contact Edge Function (service role) with rate limiting,
-- and we also allow validated anon insert as fallback if Edge Function is not deployed, without SELECT/UPDATE/DELETE.
CREATE POLICY "Admins can view and manage contact messages"
  ON public.contact_messages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'unread'
    AND char_length(sender_name) BETWEEN 2 AND 100
    AND char_length(sender_email) BETWEEN 5 AND 150
    AND char_length(subject) BETWEEN 3 AND 200
    AND char_length(message) BETWEEN 10 AND 3000
  );

-- site_settings: public read, admin write
CREATE POLICY "Public can view site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- media_assets: public read only public assets, admin all
CREATE POLICY "Public can view public media assets"
  ON public.media_assets FOR SELECT
  TO anon, authenticated
  USING (is_public = true OR public.is_admin());

CREATE POLICY "Admins can manage media assets"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- activity_logs: admin only
CREATE POLICY "Admins can view activity logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can insert activity logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());
