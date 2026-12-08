import type {
  BanquetSettings,
  EnquirySettings,
  PageSection,
  SiteSettings,
} from "@/types/database";

const NOW = "2026-12-07T00:00:00.000Z";

export const DEFAULT_ROOM_WHATSAPP_TEMPLATE = `Hello Sagasraa Team,

I would like to enquire about a room booking.

Guest name: {guest_name}
Check-in: {check_in}
Check-out: {check_out}
Number of nights: {nights}
Guests: {guest_count}
Rooms required: {room_count}
Room preference: {room_preference}
Special request: {special_request}

Could you please confirm availability, the applicable room rate, and the next steps to proceed?

Thank you.`;

export const DEFAULT_EVENT_WHATSAPP_TEMPLATE = `Hello Sagasraa Team,

I would like to enquire about hosting an event at your banquet hall.

Name: {contact_name}
Event type: {event_type}
Preferred date: {event_date}
Expected guests: {guest_count}
Time preference: {time_preference}
Requirements: {requirements}

Could you please share the availability, hall details, and applicable packages or pricing?

Thank you.`;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: "Sagasraa",
  tagline: "A place to gather, celebrate and stay",
  logo_media_id: null,
  total_guest_rooms: 10,
  whatsapp_number: null,
  event_whatsapp_number: null,
  primary_phone: null,
  public_email: null,
  street_address: null,
  city: null,
  state_region: null,
  postal_code: null,
  country: null,
  map_url: null,
  social_links: [],
  navigation_items: [
    { label: "Home", href: "/", visible: true },
    { label: "Banquet Hall", href: "/banquet", visible: true },
    { label: "Rooms", href: "/rooms", visible: true },
    { label: "Gallery", href: "/gallery", visible: true },
    { label: "About", href: "/about", visible: true },
    { label: "Contact", href: "/contact", visible: true },
  ],
  theme_tokens: {
    ivory: "#F7F4EE",
    porcelain: "#FFFEFB",
    linen: "#F0ECE4",
    bronze: "#8A6845",
    bronzeDeep: "#705236",
    charcoal: "#29251F",
    radiusCard: "4px",
  },
  default_seo_title: "Sagasraa — A Place to Gather, Celebrate and Stay",
  default_seo_description:
    "Sagasraa is a contemporary boutique hospitality destination offering ten guest rooms and a spacious banquet hall for stays and private gatherings.",
  canonical_base_url: null,
  updated_at: NOW,
};

export const DEFAULT_BANQUET_SETTINGS: BanquetSettings = {
  id: 1,
  title: "The Banquet Hall",
  intro_copy:
    "A calm, warmly lit interior hall featuring neutral upholstered seating, recessed architectural wall niches, and a raised central stage — designed for meaningful family milestones and private gatherings.",
  lead_media_id: "00000000-0000-4000-8000-000000000005",
  verified_capacity: null,
  verified_dimensions: null,
  verified_event_types: [],
  verified_facilities: [],
  verified_policies: null,
  specs_published: false,
  cta_enabled: true,
  updated_at: NOW,
};

export const DEFAULT_ENQUIRY_SETTINGS: EnquirySettings = {
  id: 1,
  room_cta_enabled: true,
  event_cta_enabled: true,
  store_enquiries_in_db: false,
  room_message_template: DEFAULT_ROOM_WHATSAPP_TEMPLATE,
  event_message_template: DEFAULT_EVENT_WHATSAPP_TEMPLATE,
  updated_at: NOW,
};

export const DEFAULT_HOME_SECTIONS: PageSection[] = [
  {
    id: "sec-home-hero",
    page_id: "page-home",
    section_key: "hero",
    section_type: "hero",
    display_order: 1,
    is_visible: true,
    draft_content: {
      heading: "A place to gather, celebrate and stay",
      subheading:
        "Sagasraa brings together a spacious interior banquet hall and ten guest rooms in one calm, welcoming hospitality destination.",
      primaryCtaLabel: "Explore the banquet hall",
      primaryCtaHref: "/banquet",
      secondaryCtaLabel: "Enquire about rooms",
      secondaryCtaHref: "/rooms",
      primaryMediaSlug: "exterior-facade-night-2",
    },
    published_content: {
      heading: "A place to gather, celebrate and stay",
      subheading:
        "Sagasraa brings together a spacious interior banquet hall and ten guest rooms in one calm, welcoming hospitality destination.",
      primaryCtaLabel: "Explore the banquet hall",
      primaryCtaHref: "/banquet",
      secondaryCtaLabel: "Enquire about rooms",
      secondaryCtaHref: "/rooms",
      primaryMediaSlug: "exterior-facade-night-2",
    },
    primary_media_id: "00000000-0000-4000-8000-000000000001",
    secondary_media_id: null,
    has_unpublished_changes: false,
    updated_at: NOW,
  },
  {
    id: "sec-home-intro",
    page_id: "page-home",
    section_key: "editorial_intro",
    section_type: "editorial_intro",
    display_order: 2,
    is_visible: true,
    draft_content: {
      heading: "Warm contemporary architecture for unhurried stays",
      body: "From the illuminated evening facade to the warm timber double doors inside, every space at Sagasraa is composed around quiet comfort. Whether hosting a family gathering in the banquet hall or welcoming overnight guests across ten rooms, our team responds to every enquiry directly.",
      primaryCtaLabel: "About Sagasraa",
      primaryCtaHref: "/about",
      primaryMediaSlug: "exterior-entrance-angled",
      secondaryMediaSlug: "illuminated-signage-closeup",
    },
    published_content: {
      heading: "Warm contemporary architecture for unhurried stays",
      body: "From the illuminated evening facade to the warm timber double doors inside, every space at Sagasraa is composed around quiet comfort. Whether hosting a family gathering in the banquet hall or welcoming overnight guests across ten rooms, our team responds to every enquiry directly.",
      primaryCtaLabel: "About Sagasraa",
      primaryCtaHref: "/about",
      primaryMediaSlug: "exterior-entrance-angled",
      secondaryMediaSlug: "illuminated-signage-closeup",
    },
    primary_media_id: "00000000-0000-4000-8000-000000000002",
    secondary_media_id: "00000000-0000-4000-8000-000000000003",
    has_unpublished_changes: false,
    updated_at: NOW,
  },
  {
    id: "sec-home-banquet",
    page_id: "page-home",
    section_key: "banquet_preview",
    section_type: "banquet_preview",
    display_order: 3,
    is_visible: true,
    draft_content: {
      heading: "The Banquet Hall",
      body: "An open, warmly lit interior hall with neutral upholstered seating, recessed illuminated wall niches, and a raised central stage. Speak directly with our team to discuss your event dates, seating preferences, and requirements.",
      primaryCtaLabel: "Explore the banquet hall",
      primaryCtaHref: "/banquet",
      secondaryCtaLabel: "Send event enquiry",
      secondaryCtaHref: "/banquet#enquiry",
      primaryMediaSlug: "banquet-hall-wide-stage",
      secondaryMediaSlug: "banquet-hall-stage-front",
    },
    published_content: {
      heading: "The Banquet Hall",
      body: "An open, warmly lit interior hall with neutral upholstered seating, recessed illuminated wall niches, and a raised central stage. Speak directly with our team to discuss your event dates, seating preferences, and requirements.",
      primaryCtaLabel: "Explore the banquet hall",
      primaryCtaHref: "/banquet",
      secondaryCtaLabel: "Send event enquiry",
      secondaryCtaHref: "/banquet#enquiry",
      primaryMediaSlug: "banquet-hall-wide-stage",
      secondaryMediaSlug: "banquet-hall-stage-front",
    },
    primary_media_id: "00000000-0000-4000-8000-000000000005",
    secondary_media_id: "00000000-0000-4000-8000-000000000006",
    has_unpublished_changes: false,
    updated_at: NOW,
  },
  {
    id: "sec-home-rooms",
    page_id: "page-home",
    section_key: "rooms_preview",
    section_type: "rooms_preview",
    display_order: 4,
    is_visible: true,
    draft_content: {
      heading: "Ten guest rooms for quiet stays",
      body: "Sagasraa offers ten guest rooms suited for family visitors, event guests, and short stays. Send your preferred dates and room count directly via WhatsApp, and our team will confirm current availability and applicable rates.",
      caption:
        "Guest-room corridor (circulation context only). Bedroom interior photographs will be added once supplied by the property.",
      primaryCtaLabel: "Enquire about rooms",
      primaryCtaHref: "/rooms",
      primaryMediaSlug: "guest-rooms-corridor",
    },
    published_content: {
      heading: "Ten guest rooms for quiet stays",
      body: "Sagasraa offers ten guest rooms suited for family visitors, event guests, and short stays. Send your preferred dates and room count directly via WhatsApp, and our team will confirm current availability and applicable rates.",
      caption:
        "Guest-room corridor (circulation context only). Bedroom interior photographs will be added once supplied by the property.",
      primaryCtaLabel: "Enquire about rooms",
      primaryCtaHref: "/rooms",
      primaryMediaSlug: "guest-rooms-corridor",
    },
    primary_media_id: "00000000-0000-4000-8000-000000000014",
    secondary_media_id: null,
    has_unpublished_changes: false,
    updated_at: NOW,
  },
  {
    id: "sec-home-lounge",
    page_id: "page-home",
    section_key: "vip_lounge",
    section_type: "vip_lounge",
    display_order: 5,
    is_visible: true,
    draft_content: {
      heading: "VIP lounge and arrival details",
      body: "An intimate lounge seating corner finished in warm neutral tones and soft architectural lighting. Speak with our team regarding lounge arrangements when planning your visit or function.",
      primaryMediaSlug: "vip-lounge-seating",
      secondaryMediaSlug: "banquet-doors-open",
    },
    published_content: {
      heading: "VIP lounge and arrival details",
      body: "An intimate lounge seating corner finished in warm neutral tones and soft architectural lighting. Speak with our team regarding lounge arrangements when planning your visit or function.",
      primaryMediaSlug: "vip-lounge-seating",
      secondaryMediaSlug: "banquet-doors-open",
    },
    primary_media_id: "00000000-0000-4000-8000-000000000013",
    secondary_media_id: "00000000-0000-4000-8000-000000000011",
    has_unpublished_changes: false,
    updated_at: NOW,
  },
  {
    id: "sec-home-gallery",
    page_id: "page-home",
    section_key: "gallery_preview",
    section_type: "gallery_preview",
    display_order: 6,
    is_visible: true,
    draft_content: {
      heading: "Inside Sagasraa",
      subheading:
        "Every photograph on this site depicts the actual property, from the illuminated night facade to the banquet hall and interior details.",
      primaryCtaLabel: "View full gallery",
      primaryCtaHref: "/gallery",
    },
    published_content: {
      heading: "Inside Sagasraa",
      subheading:
        "Every photograph on this site depicts the actual property, from the illuminated night facade to the banquet hall and interior details.",
      primaryCtaLabel: "View full gallery",
      primaryCtaHref: "/gallery",
    },
    primary_media_id: null,
    secondary_media_id: null,
    has_unpublished_changes: false,
    updated_at: NOW,
  },
  {
    id: "sec-home-enquiry",
    page_id: "page-home",
    section_key: "dual_enquiry_cta",
    section_type: "dual_enquiry_cta",
    display_order: 7,
    is_visible: true,
    draft_content: {
      heading: "Plan your stay or celebration",
      subheading:
        "Choose your enquiry path below. Each form prepares a structured WhatsApp message for you to review and send directly to the Sagasraa team.",
      primaryCtaLabel: "Check room availability",
      primaryCtaHref: "/rooms#enquiry",
      secondaryCtaLabel: "Enquire about an event",
      secondaryCtaHref: "/banquet#enquiry",
    },
    published_content: {
      heading: "Plan your stay or celebration",
      subheading:
        "Choose your enquiry path below. Each form prepares a structured WhatsApp message for you to review and send directly to the Sagasraa team.",
      primaryCtaLabel: "Check room availability",
      primaryCtaHref: "/rooms#enquiry",
      secondaryCtaLabel: "Enquire about an event",
      secondaryCtaHref: "/banquet#enquiry",
    },
    primary_media_id: null,
    secondary_media_id: null,
    has_unpublished_changes: false,
    updated_at: NOW,
  },
];
