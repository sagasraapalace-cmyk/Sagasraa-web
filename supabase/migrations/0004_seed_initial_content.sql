-- ============================================================================
-- SAGASRAA HOSPITALITY — 0004: Initial Honest Seed Content
-- ============================================================================
-- Seeds ONLY verified facts: brand name 'Sagasraa', 10 guest rooms, banquet
-- hall, and the 15 real property photographs. Zero invented rates, capacities,
-- phone numbers, addresses, or fake bedroom images.
-- ============================================================================

-- 1. Seed the 15 real Sagasraa photographs
INSERT INTO public.media_assets (
  slug, original_filename, display_title, caption, alt_text, category,
  storage_path, public_url, mime_type, width, height, focal_point, display_order, is_published, internal_notes
) VALUES
  ('exterior-facade-night-2', 'Sagasraa - Exterior Facade & Basement Parking (Night View 2).jpeg',
   'Sagasraa Illuminated Facade', 'Evening architectural view of the Sagasraa property exterior.',
   'Illuminated exterior facade of Sagasraa at night showing warm architectural lighting and entrance signage',
   'Exterior', 'initial/exterior-facade-night-2.webp', '/images/sagasraa/exterior-facade-night-2.webp',
   'image/webp', 1280, 1706, '50% 42%', 1, TRUE, 'Primary homepage hero candidate'),

  ('exterior-entrance-angled', 'Sagasraa - Exterior Entrance & Facade (Night Angled View).jpeg',
   'Evening Entrance Perspective', 'Angled night view of the main entrance steps and illuminated facade.',
   'Angled exterior view of Sagasraa entrance stairs, balustrade, and lit facade at dusk',
   'Exterior', 'initial/exterior-entrance-angled.webp', '/images/sagasraa/exterior-entrance-angled.webp',
   'image/webp', 1280, 1706, '50% 45%', 2, TRUE, 'Secondary exterior editorial photo'),

  ('illuminated-signage-closeup', 'Sagasraa - Illuminated Signage & Entrance Close-Up (Night).jpeg',
   'Sagasraa Arrival & Signage', 'Close-up of the illuminated Sagasraa signage above the portico.',
   'Illuminated Sagasraa signage and warm timber entrance doors framed by classical columns at night',
   'Exterior', 'initial/illuminated-signage-closeup.webp', '/images/sagasraa/illuminated-signage-closeup.webp',
   'image/webp', 960, 1280, '50% 48%', 3, TRUE, 'Arrival detail photograph'),

  ('exterior-facade-night-1', 'Sagasraa - Exterior Facade & Basement Parking (Night View 1).jpeg',
   'Property Frontage at Night', 'Full-height night view of the Sagasraa building frontage.',
   'Front architectural view of the Sagasraa building illuminated at night',
   'Exterior', 'initial/exterior-facade-night-1.webp', '/images/sagasraa/exterior-facade-night-1.webp',
   'image/webp', 960, 1280, '50% 45%', 4, TRUE, 'Supporting exterior gallery alternative'),

  ('banquet-hall-wide-stage', 'Sagasraa - Main Banquet Hall Wide View (Toward Stage).jpeg',
   'Main Banquet Hall — Wide View', 'Wide interior view of the banquet hall looking toward the central stage.',
   'Wide view of Sagasraa main banquet hall with beige upholstered seating, chandelier, warm cove lighting, and stage ahead',
   'Banquet Hall', 'initial/banquet-hall-wide-stage.webp', '/images/sagasraa/banquet-hall-wide-stage.webp',
   'image/webp', 1280, 960, '50% 50%', 5, TRUE, 'Lead banquet interior photograph'),

  ('banquet-hall-stage-front', 'Sagasraa - Main Banquet Hall Stage View (Front).jpeg',
   'Banquet Hall Stage Front', 'Front perspective facing the raised stage and wood-framed double doors.',
   'Front view of the Sagasraa banquet hall raised stage with walnut trims and symmetrical timber doors',
   'Banquet Hall', 'initial/banquet-hall-stage-front.webp', '/images/sagasraa/banquet-hall-stage-front.webp',
   'image/webp', 960, 720, '50% 50%', 6, TRUE, 'Stage-facing hall view'),

  ('banquet-hall-seating-center', 'Sagasraa - Main Banquet Hall Seating & Rear Entrance (Center View).jpeg',
   'Hall Seating & Rear Perspective', 'Center-aisle perspective across the banquet seating toward the rear entrance.',
   'Center aisle view of beige banquet chairs arranged in neat rows looking toward the rear timber entrance doors',
   'Banquet Hall', 'initial/banquet-hall-seating-center.webp', '/images/sagasraa/banquet-hall-seating-center.webp',
   'image/webp', 960, 540, '50% 50%', 7, TRUE, 'Hall seating center view'),

  ('banquet-hall-seating-diagonal', 'Sagasraa - Main Banquet Hall Seating & Rear Entrance (Diagonal View).jpeg',
   'Banquet Hall Diagonal Perspective', 'Diagonal view capturing the ceiling lighting, wall niches, and seating layout.',
   'Diagonal interior perspective of Sagasraa banquet hall showing illuminated wall niches and seating rows',
   'Banquet Hall', 'initial/banquet-hall-seating-diagonal.webp', '/images/sagasraa/banquet-hall-seating-diagonal.webp',
   'image/webp', 960, 540, '50% 50%', 8, TRUE, 'Alternate diagonal perspective'),

  ('banquet-hall-side-niches', 'Sagasraa - Main Banquet Hall Side Seating & Wall Niches.jpeg',
   'Side Seating & Illuminated Wall Niches', 'Detail of the banquet hall side seating and softly backlit architectural wall niches.',
   'Side seating rows beside illuminated architectural wall niches with warm metallic trim in the banquet hall',
   'Banquet Hall', 'initial/banquet-hall-side-niches.webp', '/images/sagasraa/banquet-hall-side-niches.webp',
   'image/webp', 960, 1280, '50% 50%', 9, TRUE, 'Side seating and architectural detail'),

  ('banquet-hall-side-alcove', 'Sagasraa - Banquet Hall Recessed Side Stage Alcove.jpeg',
   'Recessed Side Architectural Alcove', 'Architectural detail of the recessed side alcove adjacent to the main hall.',
   'Recessed architectural side alcove inside the Sagasraa banquet hall with warm cove lighting',
   'Banquet Hall', 'initial/banquet-hall-side-alcove.webp', '/images/sagasraa/banquet-hall-side-alcove.webp',
   'image/webp', 960, 1280, '50% 50%', 10, TRUE, 'Architectural detail'),

  ('banquet-doors-open', 'Sagasraa - Banquet Hall Entrance Doors (Open).jpeg',
   'Banquet Hall Entrance — Open', 'Warm timber double entrance doors opening into the main banquet hall.',
   'Open timber double doors leading into the softly lit Sagasraa banquet hall',
   'Banquet Hall', 'initial/banquet-doors-open.webp', '/images/sagasraa/banquet-doors-open.webp',
   'image/webp', 960, 1280, '50% 50%', 11, TRUE, 'Arrival transition photograph'),

  ('banquet-doors-closed', 'Sagasraa - Banquet Hall Entrance Doors (Closed).jpeg',
   'Banquet Hall Entrance Doors', 'Detail of the crafted timber double doors at the banquet hall entrance.',
   'Closed timber double entrance doors with warm wood grain leading to the Sagasraa banquet hall',
   'Banquet Hall', 'initial/banquet-doors-closed.webp', '/images/sagasraa/banquet-doors-closed.webp',
   'image/webp', 960, 720, '50% 50%', 12, TRUE, 'Supporting entrance detail'),

  ('vip-lounge-seating', 'Sagasraa - VIP Lounge Seating Area.jpeg',
   'VIP Lounge Seating Area', 'Quiet lounge seating space within the Sagasraa property.',
   'VIP lounge seating area at Sagasraa with warm neutral upholstery and soft interior lighting',
   'Lounge', 'initial/vip-lounge-seating.webp', '/images/sagasraa/vip-lounge-seating.webp',
   'image/webp', 960, 1280, '50% 50%', 13, TRUE, 'Confirm guest access rules with owner before adding usage claims'),

  ('guest-rooms-corridor', 'Sagasraa - Guest Rooms Corridor.jpeg',
   'Guest-Room Corridor', 'Quiet interior corridor leading to the guest rooms (circulation view only).',
   'Clean, warmly lit interior corridor leading to the ten guest rooms at Sagasraa',
   'Corridor', 'initial/guest-rooms-corridor.webp', '/images/sagasraa/guest-rooms-corridor.webp',
   'image/webp', 960, 1280, '50% 50%', 14, TRUE, 'CIRCULATION ONLY — NOT a bedroom interior photograph'),

  ('wall-logo-detail', 'Sagasraa - Wall Logo.jpeg',
   'Sagasraa Architectural Wall Emblem', 'Mounted Sagasraa wall emblem inside the property.',
   'Mounted Sagasraa brand emblem on an interior wall surface',
   'Brand Detail', 'initial/wall-logo-detail.webp', '/images/sagasraa/wall-logo-detail.webp',
   'image/webp', 960, 1280, '50% 50%', 15, TRUE, 'Supporting brand detail only — not primary scalable logo')
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed Site Settings (zero invented contact info)
INSERT INTO public.site_settings (
  id, brand_name, tagline, total_guest_rooms, navigation_items, theme_tokens
) VALUES (
  1,
  'Sagasraa',
  'A place to gather, celebrate and stay',
  10,
  '[
    {"label": "Home", "href": "/", "visible": true},
    {"label": "Banquet Hall", "href": "/banquet", "visible": true},
    {"label": "Rooms", "href": "/rooms", "visible": true},
    {"label": "Gallery", "href": "/gallery", "visible": true},
    {"label": "About", "href": "/about", "visible": true},
    {"label": "Contact", "href": "/contact", "visible": true}
  ]'::jsonb,
  '{
    "ivory": "#F7F4EE",
    "porcelain": "#FFFEFB",
    "linen": "#F0ECE4",
    "bronze": "#8A6845",
    "bronzeDeep": "#705236",
    "charcoal": "#29251F",
    "radiusCard": "8px"
  }'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 3. Seed Banquet Settings (specs remain unpublished until owner confirms)
INSERT INTO public.banquet_settings (
  id, title, intro_copy, lead_media_id, specs_published, cta_enabled
)
SELECT
  1,
  'The Banquet Hall',
  'A calm, warmly lit interior hall with neutral seating, recessed architectural niches, and a central stage — ready for family milestones, receptions, and private gatherings.',
  id,
  FALSE,
  TRUE
FROM public.media_assets
WHERE slug = 'banquet-hall-wide-stage'
ON CONFLICT (id) DO NOTHING;

-- 4. Seed Default WhatsApp Message Templates
INSERT INTO public.enquiry_settings (
  id, room_cta_enabled, event_cta_enabled, store_enquiries_in_db,
  room_message_template, event_message_template
) VALUES (
  1,
  TRUE,
  TRUE,
  FALSE,
  E'Hello Sagasraa Team,\n\nI would like to enquire about a room booking.\n\nGuest name: {guest_name}\nCheck-in: {check_in}\nCheck-out: {check_out}\nNumber of nights: {nights}\nGuests: {guest_count}\nRooms required: {room_count}\nRoom preference: {room_preference}\nSpecial request: {special_request}\n\nCould you please confirm availability, the applicable room rate, and the next steps to proceed?\n\nThank you.',
  E'Hello Sagasraa Team,\n\nI would like to enquire about hosting an event at your banquet hall.\n\nName: {contact_name}\nEvent type: {event_type}\nPreferred date: {event_date}\nExpected guests: {guest_count}\nTime preference: {time_preference}\nRequirements: {requirements}\n\nCould you please share the availability, hall details, and applicable packages or pricing?\n\nThank you.'
)
ON CONFLICT (id) DO NOTHING;

-- 5. Seed Public Pages
INSERT INTO public.pages (slug, title, seo_title, seo_description, status, show_in_nav, published_at)
VALUES
  ('home', 'Home', 'Sagasraa — A Place to Gather, Celebrate and Stay', 'Explore Sagasraa — a refined hospitality property featuring a main banquet hall and ten guest rooms for stays and private gatherings.', 'published', TRUE, NOW()),
  ('banquet', 'Banquet Hall', 'Banquet Hall | Sagasraa', 'Explore the Sagasraa banquet hall photographs and send an event enquiry directly via WhatsApp.', 'published', TRUE, NOW()),
  ('rooms', 'Rooms', 'Guest Rooms | Sagasraa', 'Enquire about our ten guest rooms at Sagasraa and confirm availability directly with the property team.', 'published', TRUE, NOW()),
  ('gallery', 'Gallery', 'Property Gallery | Sagasraa', 'View authentic architectural and interior photographs of Sagasraa.', 'published', TRUE, NOW()),
  ('about', 'About', 'About Sagasraa', 'Learn about Sagasraa — a contemporary boutique hospitality venue for stays and celebrations.', 'published', TRUE, NOW()),
  ('contact', 'Contact', 'Contact & Enquiries | Sagasraa', 'Reach the Sagasraa hospitality team for room reservations and banquet hall enquiries.', 'published', TRUE, NOW())
ON CONFLICT (slug) DO NOTHING;
