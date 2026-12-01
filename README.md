# CorePlumb — Plumbing Website & Built-In CMS

Production-ready Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion + Supabase CMS website for **CorePlumb**.

## Features

- **Public Site (`/`, `/services/[slug]`, `/blog`, `/blog/[slug]`, `/privacy-policy`)**
  - Full-bleed hero with full-color photo (no blue wash; optional 0–60% neutral darkness slider in CMS)
  - Accessible `Residential` / `Commercial` quote form with Zod validation, honeypot, 2s minimum fill check, DB-backed rate limiting (5/IP/10min), optional Cloudflare Turnstile, and Resend email notifications
  - Floating, count-up stat cards, 3×3 Services grid, opposing dual Testimonials marquees, CTA banner, smooth multi-open FAQ accordion, Blog cards with hover reveal, and `#002454` Footer
- **Login-Protected CMS (`/admin`)**
  - Email + password login & password reset via Supabase Auth
  - Edit every homepage section, navigation link, site setting (primary color, font family, SEO, emails), and Privacy Policy
  - Collections manager for Services (with icon picker / SVG / PNG & ordering), Blog Posts (draft / published / scheduled), Testimonials, and FAQs
  - Media Library with drag-and-drop upload, automatic WebP responsive variants (`480/960/1600/2400`), alt text, and focal point picker
  - Visual Edit Mode (`Edit page` toggle visible only to signed-in admins)
  - Draft vs Published workflow + 20-version history with one-click restore + on-demand Next.js cache revalidation
  - Quote Requests Inbox with filters, status updates, internal notes, and CSV export

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase, Admin, and Resend credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) — public client key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase secret/service role key (server-only, used for seeding, media processing, and rate limiting)
- `ADMIN_EMAIL` & `ADMIN_PASSWORD` — credentials for the initial `owner` admin user created by the seed script
- `RESEND_API_KEY` & `EMAIL_FROM` — for quote notification & confirmation emails

### 3. Apply Database Schema & Storage Policies

Run [supabase/migrations/20261201180000_coreplumb_cms.sql](supabase/migrations/20261201180000_coreplumb_cms.sql) in your Supabase project's **SQL Editor**, or via the Supabase CLI:

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

### Automatic Supabase Sync on GitHub Push

A GitHub Actions workflow is included at [.github/workflows/supabase-deploy.yml](.github/workflows/supabase-deploy.yml). Whenever you push changes under `supabase/migrations/**` to `main`, it automatically runs `supabase db push` against your Supabase project.

Add these **Repository Secrets** in GitHub (**Settings → Secrets and variables → Actions**):
- `SUPABASE_ACCESS_TOKEN` — personal access token from **Supabase Account → Access Tokens**
- `SUPABASE_PROJECT_ID` — your project ref (e.g. `kifizrfrzlpxypeibitb`)
- `SUPABASE_DB_PASSWORD` — your Postgres database password

*(Optional, if you want to trigger `npm run seed` manually from the Actions tab: also add `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.)*

### 4. Seed Content, Images & First Admin User

```bash
npm run seed
```

This downloads the initial stock images into the `coreplumb-media` Supabase Storage bucket (with WebP variants), seeds all homepage sections, 9 services, 6 testimonials, 8 FAQs, 3 blog posts, and creates the initial owner account at `/admin`.

### 5. Run Locally

```bash
npm run dev
```

- Public site: `http://localhost:3000`
- CMS login: `http://localhost:3000/admin` (not linked publicly; `noindex`)

---

## Deploying to Vercel

1. Import this repository in Vercel.
2. Add all variables from `.env.example` in **Project Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain (used for `sitemap.xml`, `robots.txt`, and JSON-LD).
4. Deploy.
