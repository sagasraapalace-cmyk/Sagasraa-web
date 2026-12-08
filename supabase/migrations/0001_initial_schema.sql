-- ============================================================================
-- SAGASRAA HOSPITALITY — 0001: Initial Relational Schema
-- ============================================================================
-- Covers: admin_profiles, site_settings, media_assets, pages, page_sections,
--         room_categories, banquet_settings, enquiry_settings, enquiries,
--         and admin_audit_logs.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Approved Administrators (linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'admin', 'editor')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Media Assets (backed by Supabase Storage bucket 'site-media')
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  original_filename TEXT NOT NULL,
  display_title TEXT NOT NULL,
  caption TEXT,
  alt_text TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('Exterior', 'Banquet Hall', 'Lounge', 'Corridor', 'Brand Detail', 'Rooms', 'Other')
  ),
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  file_size_bytes BIGINT,
  width INT,
  height INT,
  focal_point TEXT NOT NULL DEFAULT '50% 50%',
  display_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  internal_notes TEXT,
  uploaded_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_category ON public.media_assets(category);
CREATE INDEX IF NOT EXISTS idx_media_assets_published ON public.media_assets(is_published);

CREATE TRIGGER trg_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Public Site Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name TEXT NOT NULL DEFAULT 'Sagasraa',
  tagline TEXT NOT NULL DEFAULT 'A place to gather, celebrate and stay',
  logo_media_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
  total_guest_rooms INT NOT NULL DEFAULT 10 CHECK (total_guest_rooms >= 1 AND total_guest_rooms <= 200),
  -- Owner-confirmed contact details (NULL until entered in /admin)
  whatsapp_number TEXT,
  event_whatsapp_number TEXT,
  primary_phone TEXT,
  public_email TEXT,
  street_address TEXT,
  city TEXT,
  state_region TEXT,
  postal_code TEXT,
  country TEXT,
  map_url TEXT,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  navigation_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  theme_tokens JSONB NOT NULL DEFAULT '{}'::jsonb,
  default_seo_title TEXT NOT NULL DEFAULT 'Sagasraa — Boutique Guest Rooms & Banquet Hall',
  default_seo_description TEXT NOT NULL DEFAULT 'A refined hospitality destination with ten guest rooms and a spacious banquet hall for gatherings and stays.',
  canonical_base_url TEXT,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Pages (Draft & Published Separation)
CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  seo_title TEXT,
  seo_description TEXT,
  og_media_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  show_in_nav BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pages_slug ON public.pages(slug);
CREATE INDEX IF NOT EXISTS idx_pages_status ON public.pages(status);

CREATE TRIGGER trg_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Page Sections (Ordered, Hideable, Draft vs Published Content)
CREATE TABLE IF NOT EXISTS public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL,
  section_type TEXT NOT NULL CHECK (
    section_type IN (
      'hero', 'editorial_intro', 'banquet_preview', 'rooms_preview',
      'vip_lounge', 'gallery_preview', 'dual_enquiry_cta', 'rich_text', 'contact_block'
    )
  ),
  display_order INT NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  draft_content JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_content JSONB,
  primary_media_id UUID REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  secondary_media_id UUID REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  has_unpublished_changes BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(page_id, section_key)
);

CREATE INDEX IF NOT EXISTS idx_page_sections_page_order ON public.page_sections(page_id, display_order);

CREATE TRIGGER trg_page_sections_updated_at
  BEFORE UPDATE ON public.page_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Room Categories (Unpublished until verified by property owner)
CREATE TABLE IF NOT EXISTS public.room_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT,
  price_label TEXT, -- NULL or 'Contact for rate' until verified
  max_occupancy INT CHECK (max_occupancy IS NULL OR max_occupancy >= 1),
  bed_configuration TEXT,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_media_id UUID REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  gallery_media_ids UUID[] NOT NULL DEFAULT '{}',
  display_order INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  seo_title TEXT,
  seo_description TEXT,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_categories_status ON public.room_categories(status, display_order);

CREATE TRIGGER trg_room_categories_updated_at
  BEFORE UPDATE ON public.room_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Banquet Settings (singleton row id = 1; verified specs hidden until published)
CREATE TABLE IF NOT EXISTS public.banquet_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title TEXT NOT NULL DEFAULT 'The Banquet Hall',
  intro_copy TEXT NOT NULL DEFAULT 'A warm, well-proportioned interior hall designed for family celebrations, receptions, and private gatherings.',
  lead_media_id UUID REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  verified_capacity TEXT,
  verified_dimensions TEXT,
  verified_event_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_facilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_policies TEXT,
  specs_published BOOLEAN NOT NULL DEFAULT FALSE,
  cta_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_banquet_settings_updated_at
  BEFORE UPDATE ON public.banquet_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 8. Enquiry & WhatsApp Template Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS public.enquiry_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  room_cta_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  event_cta_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  store_enquiries_in_db BOOLEAN NOT NULL DEFAULT FALSE,
  room_message_template TEXT NOT NULL,
  event_message_template TEXT NOT NULL,
  updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_enquiry_settings_updated_at
  BEFORE UPDATE ON public.enquiry_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 9. Enquiries Log (Private: Admin-read only, never publicly selectable)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_type TEXT NOT NULL CHECK (enquiry_type IN ('room', 'banquet', 'general')),
  guest_name TEXT NOT NULL,
  contact_phone TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  consent_recorded BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries(created_at DESC);

-- 10. Admin Audit Logs (Protected: Admin-read only)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.admin_audit_logs(created_at DESC);
