import type {
  MediaCategory,
  NavItem,
  SectionContent,
  SectionType,
  SocialLink,
  ThemeTokens,
} from "./cms";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: "owner" | "admin" | "editor";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  slug: string;
  original_filename: string;
  display_title: string;
  caption: string | null;
  alt_text: string;
  category: MediaCategory;
  storage_path: string;
  public_url: string;
  mime_type: string;
  file_size_bytes: number | null;
  width: number | null;
  height: number | null;
  focal_point: string;
  display_order: number;
  is_published: boolean;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: number;
  brand_name: string;
  tagline: string;
  logo_media_id: string | null;
  total_guest_rooms: number;
  whatsapp_number: string | null;
  event_whatsapp_number: string | null;
  primary_phone: string | null;
  public_email: string | null;
  street_address: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  country: string | null;
  map_url: string | null;
  social_links: SocialLink[];
  navigation_items: NavItem[];
  theme_tokens: Partial<ThemeTokens>;
  default_seo_title: string;
  default_seo_description: string;
  canonical_base_url: string | null;
  updated_at: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  seo_title: string | null;
  seo_description: string | null;
  og_media_id: string | null;
  status: "draft" | "published";
  show_in_nav: boolean;
  published_at: string | null;
  updated_at: string;
}

export interface PageSection {
  id: string;
  page_id: string;
  section_key: string;
  section_type: SectionType;
  display_order: number;
  is_visible: boolean;
  draft_content: SectionContent;
  published_content: SectionContent | null;
  primary_media_id: string | null;
  secondary_media_id: string | null;
  has_unpublished_changes: boolean;
  updated_at: string;
}

export interface RoomCategory {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  full_description: string | null;
  price_label: string | null;
  max_occupancy: number | null;
  bed_configuration: string | null;
  amenities: string[];
  cover_media_id: string | null;
  gallery_media_ids: string[];
  display_order: number;
  status: "draft" | "published";
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
}

export interface BanquetSettings {
  id: number;
  title: string;
  intro_copy: string;
  lead_media_id: string | null;
  verified_capacity: string | null;
  verified_dimensions: string | null;
  verified_event_types: string[];
  verified_facilities: string[];
  verified_policies: string | null;
  specs_published: boolean;
  cta_enabled: boolean;
  updated_at: string;
}

export interface EnquirySettings {
  id: number;
  room_cta_enabled: boolean;
  event_cta_enabled: boolean;
  store_enquiries_in_db: boolean;
  room_message_template: string;
  event_message_template: string;
  updated_at: string;
}

export interface EnquiryRecord {
  id: string;
  enquiry_type: "room" | "banquet" | "general";
  guest_name: string;
  contact_phone: string | null;
  payload: Record<string, unknown>;
  consent_recorded: boolean;
  status: "new" | "reviewed" | "archived";
  created_at: string;
}
