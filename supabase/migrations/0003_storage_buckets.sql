-- 0003_storage_buckets.sql
-- Configure public and private storage buckets with strict MIME/size limits and admin-only write policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('portfolio-public', 'portfolio-public', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('project-media', 'project-media', true, 15728640, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('certificates-public', 'certificates-public', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('resume-public', 'resume-public', true, 10485760, ARRAY['application/pdf']),
  ('private-vault', 'private-vault', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for public buckets
CREATE POLICY "Public read access for public portfolio buckets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('portfolio-public', 'project-media', 'certificates-public', 'resume-public'));

-- Admin-only read access for private-vault
CREATE POLICY "Admin read access for private vault"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'private-vault' AND public.is_admin());

-- Admin-only upload/insert across all buckets
CREATE POLICY "Admins can upload files"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- Admin-only update across all buckets
CREATE POLICY "Admins can update files"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Admin-only delete across all buckets
CREATE POLICY "Admins can delete files"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (public.is_admin());
