export type MediaCategory =
  | "Exterior"
  | "Banquet Hall"
  | "Lounge"
  | "Corridor"
  | "Brand Detail"
  | "Rooms"
  | "Other";

export type GalleryFilterCategory =
  | "All"
  | "Exterior"
  | "Banquet Hall"
  | "Lounge"
  | "Property Details";

export type SectionType =
  | "hero"
  | "editorial_intro"
  | "banquet_preview"
  | "rooms_preview"
  | "vip_lounge"
  | "gallery_preview"
  | "dual_enquiry_cta"
  | "rich_text"
  | "contact_block";

export interface NavItem {
  label: string;
  href: string;
  visible: boolean;
}

export interface SocialLink {
  platform: string;
  label: string;
  url: string;
}

export interface ThemeTokens {
  ivory: string;
  porcelain: string;
  linen: string;
  bronze: string;
  bronzeDeep: string;
  charcoal: string;
  radiusCard: string;
}

export interface SectionContent {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  body?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  caption?: string;
  note?: string;
  primaryMediaSlug?: string;
  secondaryMediaSlug?: string;
}

export const APPROVED_THEME_PRESETS: Record<string, ThemeTokens> = {
  "Warm Ivory (Default)": {
    ivory: "#F7F4EE",
    porcelain: "#FFFEFB",
    linen: "#F0ECE4",
    bronze: "#8A6845",
    bronzeDeep: "#705236",
    charcoal: "#29251F",
    radiusCard: "8px",
  },
  "Soft Sandstone": {
    ivory: "#F4EFE6",
    porcelain: "#FFFDF9",
    linen: "#EAE2D4",
    bronze: "#7F5F3F",
    bronzeDeep: "#65492F",
    charcoal: "#26221C",
    radiusCard: "6px",
  },
};

export const ALLOWED_NAV_ROUTES = [
  "/",
  "/banquet",
  "/rooms",
  "/gallery",
  "/about",
  "/contact",
] as const;
