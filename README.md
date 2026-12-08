# Sagasraa — Premium Hospitality Website & Supabase CMS

A modular, production-ready **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Supabase** website for **Sagasraa**, featuring **10 guest rooms** and a **banquet hall**, built strictly from the Warm Ivory / Heritage Bronze / Night Walnut design blueprint with **Cormorant Garamond** and **Manrope** typography.

---

## 1. Architecture Overview

- **Public Website (`src/app/(public)/`)**:
  - `/` — Editorial Homepage (Night Facade Hero, Property Intro, Banquet Hall Preview, 10 Guest Rooms Intro, VIP Lounge Feature, Gallery Preview, Dual Enquiry CTA)
  - `/banquet` — Image-led Banquet Hall landing page + verified-only specifications + Banquet Event WhatsApp Enquiry Form
  - `/rooms` — Calm accommodation page honestly presenting 10 guest rooms + Room Reservation WhatsApp Enquiry Form
  - `/gallery` — Curated category-filtered Gallery with accessible full-screen Lightbox (`Escape`, `ArrowLeft`/`ArrowRight`, scroll lock)
  - `/about` & `/contact` — Honest property overview and verified-only contact details
- **Protected Admin CMS (`src/app/admin/`)**:
  - `/admin/login` & `/admin/unauthorized` — Supabase Auth sign-in (no public self-registration)
  - `/admin` — Dashboard overview with real record counts & Owner Launch Checklist
  - `/admin/pages` & `/admin/pages/[slug]` — Whole-site text, CTA, image, order (Move Up/Down), visibility, Save Draft, and Publish workflow with `revalidatePath`
  - `/admin/media` — Supabase Storage (`site-media`) Media Library with upload, SSRF-safe HTTPS URL import, alt text/caption/focal-point editor, and in-use delete protection
  - `/admin/rooms`, `/admin/banquet`, `/admin/whatsapp`, `/admin/navigation`, `/admin/theme`, `/admin/enquiries`
- **Database & Security (`supabase/migrations/`)**:
  - `0001_initial_schema.sql` — 10 relational tables + triggers + indexes
  - `0002_rls_policies.sql` — Least-privilege Row Level Security on every table
  - `0003_storage_bucket_and_policies.sql` — `site-media` bucket (10 MB limit, image MIME filter, admin-only writes)
  - `0004_seed_initial_content.sql` — Honest initial pages, templates, and all 15 real Sagasraa photographs

---

## 2. Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and fill in your Supabase keys
cp .env.example .env.local

# 3. Run unit tests
npm test

# 4. Run development server
npm run dev
```

Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the protected CMS.

> Note: Even before connecting Supabase, the public website renders cleanly with the 15 real Sagasraa photographs stored in `public/images/sagasraa/` and honest default content.

---

## 3. Supabase Project Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run the four migration files in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
   - `supabase/migrations/0003_storage_bucket_and_policies.sql`
   - `supabase/migrations/0004_seed_initial_content.sql`
3. Copy your project URL, `anon` public key, and `service_role` secret key into `.env.local` (never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`).
4. Upload all 15 initial Sagasraa photographs into Supabase Storage (`site-media` bucket) and link them in `media_assets`:
   ```bash
   npm run seed:media
   ```

---

## 4. Provisioning the First Administrator

Public sign-up is disabled by design. To provision the property owner's admin account:

1. In Supabase Dashboard → **Authentication → Users → Add user**, create the owner's email & password (check **Auto Confirm User**).
2. Copy the new user's UUID and insert them into `public.admin_profiles` via SQL Editor:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role, is_active)
   VALUES ('<USER-UUID-HERE>', 'owner@sagasraa.com', 'Sagasraa Owner', 'owner', true);
   ```
3. Sign in at `/admin/login`.

---

## 5. Managing Content Without a Developer

- **Configure WhatsApp Number & Contact Details:** Open `/admin/whatsapp`, enter the official number with country code (digits only, e.g., `9198XXXXXXXX`), test the `wa.me` preview link, customize the Room & Event message templates, and click **Save**.
- **Upload Bedroom Photos & Select Images:** Open `/admin/media` to upload JPEG/PNG/WebP/AVIF photos (or paste a safe HTTPS URL to import directly into Supabase Storage). Tag actual bedroom photos under **Rooms**.
- **Edit Pages & Publish:** Open `/admin/pages/home` to edit any headline, paragraph, CTA, or photograph, reorder sections with Move Up/Down, save drafts privately, and click **Publish Changes** when ready.
- **How WhatsApp Enquiries Work:** Submitting a Room or Banquet form prepares a URL-encoded `https://wa.me/` message for the visitor to review and press **Send** inside WhatsApp. The website never claims an automated or confirmed reservation.

---

## 6. Deployment (Vercel Recommended)

1. Push this repository to GitHub/GitLab.
2. Import the repository into Vercel.
3. Add all variables from `.env.example` in **Project Settings → Environment Variables**.
   - Set `NEXT_PUBLIC_STAGING_NOINDEX=true` on Preview/Staging deployments and `false` on Production.
4. Run `npm run typecheck && npm run lint && npm run build` to verify before going live.

---

## 7. Owner-Input Checklist Before Going Live

Do not guess these values — confirm and enter them in `/admin`:

1. Official WhatsApp contact number (with country calling code)
2. Primary fallback phone number (if different)
3. Public email address (if displayed)
4. Full verified street address, city, state, postal code, and map link
5. Actual guest bedroom interior photographs (the corridor photo is circulation context only)
6. Confirmed room categories, tariffs / rate policy, occupancy, and amenities
7. Confirmed banquet hall capacity, dimensions, event types, and policies
8. Official scalable SVG or transparent PNG brand logo (if different from wordmark)
9. Official social profile links and legal/cancellation policies (if applicable)
10. First administrator email provisioned in Supabase Auth

