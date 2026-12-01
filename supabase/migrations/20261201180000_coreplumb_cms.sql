-- CorePlumb CMS & Quote Requests Schema
-- Safe to run multiple times (idempotent)

create extension if not exists pgcrypto;

-- Private schema for internal RLS helpers (not exposed via Data API)
create schema if not exists private;

-- 1. Admins table
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Helper functions in private schema (security definer, fixed search_path)
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1 from public.admins where id = auth.uid()
    );
$$;

create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1 from public.admins where id = auth.uid() and role = 'owner'
    );
$$;

drop policy if exists "Admins can read own or all if owner" on public.admins;
create policy "Admins can read own or all if owner"
  on public.admins for select
  to authenticated
  using ((select auth.uid()) = id or private.is_admin());

drop policy if exists "Owners can insert admins" on public.admins;
create policy "Owners can insert admins"
  on public.admins for insert
  to authenticated
  with check (private.is_owner());

drop policy if exists "Owners can update admins" on public.admins;
create policy "Owners can update admins"
  on public.admins for update
  to authenticated
  using (private.is_owner())
  with check (private.is_owner());

drop policy if exists "Owners can delete admins" on public.admins;
create policy "Owners can delete admins"
  on public.admins for delete
  to authenticated
  using (private.is_owner() and id <> (select auth.uid()));

-- 2. Published CMS singleton sections (publicly readable)
create table if not exists public.cms_sections (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.cms_sections enable row level security;

drop policy if exists "Public can read published cms sections" on public.cms_sections;
create policy "Public can read published cms sections"
  on public.cms_sections for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert cms sections" on public.cms_sections;
create policy "Admins can insert cms sections"
  on public.cms_sections for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update cms sections" on public.cms_sections;
create policy "Admins can update cms sections"
  on public.cms_sections for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete cms sections" on public.cms_sections;
create policy "Admins can delete cms sections"
  on public.cms_sections for delete
  to authenticated
  using (private.is_admin());

-- 3. Draft CMS singleton sections (admin-only)
create table if not exists public.cms_section_drafts (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.cms_section_drafts enable row level security;

drop policy if exists "Admins can manage cms section drafts" on public.cms_section_drafts;
create policy "Admins can manage cms section drafts"
  on public.cms_section_drafts for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 4. Services collection
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  short_description text not null,
  icon text not null default 'pipe',
  cover_image text not null default '',
  cover_image_alt text not null default '',
  cover_focal_point text not null default '50% 50%',
  body text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  sort_order int not null default 0,
  published boolean not null default true,
  draft_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists services_published_order_idx on public.services (published, sort_order);
alter table public.services enable row level security;

drop policy if exists "Public can read published services" on public.services;
create policy "Public can read published services"
  on public.services for select
  to anon, authenticated
  using (published = true or private.is_admin());

drop policy if exists "Admins can insert services" on public.services;
create policy "Admins can insert services"
  on public.services for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update services" on public.services;
create policy "Admins can update services"
  on public.services for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete services" on public.services;
create policy "Admins can delete services"
  on public.services for delete
  to authenticated
  using (private.is_admin());

-- 5. Blog posts collection
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  published_date date not null default current_date,
  excerpt text not null,
  cover_image text not null default '',
  cover_image_alt text not null default '',
  cover_focal_point text not null default '50% 50%',
  body text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  status text not null default 'published' check (status in ('draft', 'published', 'scheduled')),
  scheduled_for timestamptz,
  draft_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_status_date_idx on public.blog_posts (status, published_date desc);
alter table public.blog_posts enable row level security;

drop policy if exists "Public can read published blog posts" on public.blog_posts;
create policy "Public can read published blog posts"
  on public.blog_posts for select
  to anon, authenticated
  using (
    (status = 'published' and (scheduled_for is null or scheduled_for <= now()))
    or private.is_admin()
  );

drop policy if exists "Admins can insert blog posts" on public.blog_posts;
create policy "Admins can insert blog posts"
  on public.blog_posts for insert
  to authenticated
  with check (private.is_admin());

drop policy if exists "Admins can update blog posts" on public.blog_posts;
create policy "Admins can update blog posts"
  on public.blog_posts for update
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Admins can delete blog posts" on public.blog_posts;
create policy "Admins can delete blog posts"
  on public.blog_posts for delete
  to authenticated
  using (private.is_admin());

-- 6. Testimonials collection
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  name text not null,
  source text not null,
  avatar text not null default '',
  stars int not null default 5 check (stars between 1 and 5),
  row_number int not null default 1 check (row_number in (1, 2)),
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists testimonials_row_order_idx on public.testimonials (published, row_number, sort_order);
alter table public.testimonials enable row level security;

drop policy if exists "Public can read published testimonials" on public.testimonials;
create policy "Public can read published testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (published = true or private.is_admin());

drop policy if exists "Admins can manage testimonials" on public.testimonials;
create policy "Admins can manage testimonials"
  on public.testimonials for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 7. FAQs collection
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  published boolean not null default true,
  open_by_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists faqs_published_order_idx on public.faqs (published, sort_order);
alter table public.faqs enable row level security;

drop policy if exists "Public can read published faqs" on public.faqs;
create policy "Public can read published faqs"
  on public.faqs for select
  to anon, authenticated
  using (published = true or private.is_admin());

drop policy if exists "Admins can manage faqs" on public.faqs;
create policy "Admins can manage faqs"
  on public.faqs for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 8. Media library assets
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text unique not null,
  public_url text not null,
  variants jsonb not null default '{}'::jsonb,
  filename text not null,
  mime_type text not null,
  size_bytes int not null,
  width int,
  height int,
  alt_text text not null default '',
  focal_point text not null default '50% 50%',
  created_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

drop policy if exists "Public can read media metadata" on public.media_assets;
create policy "Public can read media metadata"
  on public.media_assets for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage media metadata" on public.media_assets;
create policy "Admins can manage media metadata"
  on public.media_assets for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 9. Version history (last 20 per item)
create table if not exists public.cms_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id text not null,
  snapshot jsonb not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists cms_versions_entity_idx on public.cms_versions (entity_type, entity_id, created_at desc);
alter table public.cms_versions enable row level security;

drop policy if exists "Admins can manage cms versions" on public.cms_versions;
create policy "Admins can manage cms versions"
  on public.cms_versions for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

-- 10. Quote requests inbox
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_type text not null check (customer_type in ('residential', 'commercial')),
  first_name text not null,
  last_name text not null,
  email text not null,
  service text not null,
  page_url text,
  user_agent text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  notes text not null default ''
);

create index if not exists quote_requests_created_idx on public.quote_requests (created_at desc);
create index if not exists quote_requests_status_idx on public.quote_requests (status);
alter table public.quote_requests enable row level security;

-- Public submits via server API route (using service role or insert policy); admins read/update/delete
drop policy if exists "Admins can manage quote requests" on public.quote_requests;
create policy "Admins can manage quote requests"
  on public.quote_requests for all
  to authenticated
  using (private.is_admin())
  with check (private.is_admin());

drop policy if exists "Public can insert quote requests" on public.quote_requests;
create policy "Public can insert quote requests"
  on public.quote_requests for insert
  to anon, authenticated
  with check (true);

-- 11. Quote rate limit log (accessed via service_role only)
create table if not exists public.quote_rate_limits (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists quote_rate_limits_ip_time_idx on public.quote_rate_limits (ip_hash, created_at desc);
alter table public.quote_rate_limits enable row level security;

-- 12. Storage bucket for CMS media
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'coreplumb-media',
  'coreplumb-media',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

drop policy if exists "Public read coreplumb media" on storage.objects;
create policy "Public read coreplumb media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'coreplumb-media');

drop policy if exists "Admins upload coreplumb media" on storage.objects;
create policy "Admins upload coreplumb media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'coreplumb-media' and private.is_admin());

drop policy if exists "Admins update coreplumb media" on storage.objects;
create policy "Admins update coreplumb media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'coreplumb-media' and private.is_admin())
  with check (bucket_id = 'coreplumb-media' and private.is_admin());

drop policy if exists "Admins delete coreplumb media" on storage.objects;
create policy "Admins delete coreplumb media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'coreplumb-media' and private.is_admin());
