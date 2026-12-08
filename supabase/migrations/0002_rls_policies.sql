-- ============================================================================
-- SAGASRAA HOSPITALITY — 0002: Row Level Security (RLS) Policies
-- ============================================================================
-- Strict security model:
-- 1. Anonymous visitors can read ONLY explicitly published content & public media.
-- 2. Drafts, private enquiries, admin profiles, and audit logs are NEVER readable
--    by anonymous or non-admin authenticated users.
-- 3. All write operations require an active row in public.admin_profiles.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_approved_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
      AND role IN ('owner', 'admin', 'editor')
  );
$$;

-- Enable RLS on EVERY table
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banquet_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. admin_profiles: only active admins can view; only owners can manage
CREATE POLICY "Admins can view own and team profiles"
  ON public.admin_profiles FOR SELECT
  USING (public.is_approved_admin());

CREATE POLICY "Owners can manage admin profiles"
  ON public.admin_profiles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_profiles
      WHERE id = auth.uid() AND is_active = TRUE AND role = 'owner'
    )
  );

-- 2. media_assets: public reads published assets; admins manage all
CREATE POLICY "Public can read published media assets"
  ON public.media_assets FOR SELECT
  USING (is_published = TRUE OR public.is_approved_admin());

CREATE POLICY "Admins can insert media assets"
  ON public.media_assets FOR INSERT
  WITH CHECK (public.is_approved_admin());

CREATE POLICY "Admins can update media assets"
  ON public.media_assets FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

CREATE POLICY "Admins can delete media assets"
  ON public.media_assets FOR DELETE
  USING (public.is_approved_admin());

-- 3. site_settings: public reads published settings; admins update
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can update site settings"
  ON public.site_settings FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 4. pages: public reads ONLY published pages; admins manage all
CREATE POLICY "Public can read published pages"
  ON public.pages FOR SELECT
  USING (status = 'published' OR public.is_approved_admin());

CREATE POLICY "Admins can manage pages"
  ON public.pages FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 5. page_sections: public reads ONLY visible sections with published_content on published pages
CREATE POLICY "Public can read published visible sections"
  ON public.page_sections FOR SELECT
  USING (
    public.is_approved_admin()
    OR (
      is_visible = TRUE
      AND published_content IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.pages p
        WHERE p.id = page_sections.page_id AND p.status = 'published'
      )
    )
  );

CREATE POLICY "Admins can manage page sections"
  ON public.page_sections FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 6. room_categories: public reads ONLY published room categories
CREATE POLICY "Public can read published room categories"
  ON public.room_categories FOR SELECT
  USING (status = 'published' OR public.is_approved_admin());

CREATE POLICY "Admins can manage room categories"
  ON public.room_categories FOR ALL
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 7. banquet_settings: public reads; admins update
CREATE POLICY "Public can read banquet settings"
  ON public.banquet_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can update banquet settings"
  ON public.banquet_settings FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 8. enquiry_settings: public reads templates & flags; admins update
CREATE POLICY "Public can read enquiry settings"
  ON public.enquiry_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can update enquiry settings"
  ON public.enquiry_settings FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

-- 9. enquiries: NEVER publicly selectable! Only admins can read/update/delete.
-- Public inserts go through validated /api/enquiries route using server-side checks.
CREATE POLICY "Admins can read enquiries"
  ON public.enquiries FOR SELECT
  USING (public.is_approved_admin());

CREATE POLICY "Admins can update enquiries"
  ON public.enquiries FOR UPDATE
  USING (public.is_approved_admin())
  WITH CHECK (public.is_approved_admin());

CREATE POLICY "Admins can delete enquiries"
  ON public.enquiries FOR DELETE
  USING (public.is_approved_admin());

-- 10. admin_audit_logs: Admins read & insert only (append-only audit trail)
CREATE POLICY "Admins can read audit logs"
  ON public.admin_audit_logs FOR SELECT
  USING (public.is_approved_admin());

CREATE POLICY "Admins can insert audit logs"
  ON public.admin_audit_logs FOR INSERT
  WITH CHECK (public.is_approved_admin());
