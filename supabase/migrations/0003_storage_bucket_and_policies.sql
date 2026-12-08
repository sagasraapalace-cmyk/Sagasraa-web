-- ============================================================================
-- SAGASRAA HOSPITALITY — 0003: Supabase Storage Bucket & Policies
-- ============================================================================
-- Bucket: site-media (public read for website images, admin-only write/delete)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'site-media',
  'site-media',
  TRUE,
  10485760, -- 10 MB per image upload
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for published images in site-media
CREATE POLICY "Public can view site-media objects"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'site-media');

-- Approved administrators only can upload to site-media
CREATE POLICY "Admins can upload site-media objects"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'site-media'
    AND public.is_approved_admin()
  );

-- Approved administrators only can update objects in site-media
CREATE POLICY "Admins can update site-media objects"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'site-media'
    AND public.is_approved_admin()
  )
  WITH CHECK (
    bucket_id = 'site-media'
    AND public.is_approved_admin()
  );

-- Approved administrators only can delete objects in site-media
CREATE POLICY "Admins can delete site-media objects"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'site-media'
    AND public.is_approved_admin()
  );
