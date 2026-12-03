-- ============================================================================
-- OPH2025-Edit — Pure Supabase Schema (Postgres + Auth + Storage)
-- Run this once in your Dokploy Supabase Studio -> SQL Editor
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Helper trigger for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Users profile table (synced with Supabase auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null default '',
  picture text default '',
  tag text not null default '',
  key text not null default '',
  tucmc boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists users_tag_key_unique
  on public.users (tag, key)
  where tag <> '' and key <> '';

-- 3. Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  is_admin boolean not null default false,
  key text not null unique,
  tag text not null default 'organizations',
  error text not null default '',
  email text not null default '',
  name text default '',
  thainame text not null unique,
  status text not null default '',
  members text not null default '0',
  ig text default '',
  fb text default '',
  others text default '',
  activities text default '',
  position text default '',
  working text default '',
  captureimg1 text default '',
  descimg1 text default '',
  captureimg2 text default '',
  descimg2 text default '',
  captureimg3 text default '',
  descimg3 text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text default '',
  organization_id uuid references public.users(id) on delete set null
);

create unique index if not exists organizations_email_unique
  on public.organizations (email)
  where email <> '';

-- 4. Clubs
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  is_admin boolean not null default false,
  key text not null unique,
  tag text not null default 'clubs',
  error text not null default '',
  club_key text not null unique,
  email text not null default '',
  name text default '',
  thainame text not null unique,
  status text not null default '',
  members text not null default '0',
  ig text default '',
  fb text default '',
  others text default '',
  activities text default '',
  benefits text default '',
  working text default '',
  captureimg1 text default '',
  descimg1 text default '',
  captureimg2 text default '',
  descimg2 text default '',
  captureimg3 text default '',
  descimg3 text default '',
  logo text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text default '',
  club_id uuid references public.users(id) on delete set null
);

create unique index if not exists clubs_email_unique
  on public.clubs (email)
  where email <> '';

-- 5. Programs
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  is_admin boolean not null default false,
  key text not null unique,
  tag text not null default 'programs',
  error text not null default '',
  email text not null default '',
  name text default '',
  thainame text not null unique,
  status text not null default '',
  members text not null default '0',
  ig text default '',
  fb text default '',
  others text default '',
  admissions text default '',
  courses text default '',
  interests text default '',
  captureimg1 text default '',
  descimg1 text default '',
  captureimg2 text default '',
  descimg2 text default '',
  captureimg3 text default '',
  descimg3 text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text default '',
  program_id uuid references public.users(id) on delete set null
);

create unique index if not exists programs_email_unique
  on public.programs (email)
  where email <> '';

-- 6. Gifted
create table if not exists public.gifted (
  id uuid primary key default gen_random_uuid(),
  is_admin boolean not null default false,
  key text not null unique,
  tag text not null default 'gifted',
  error text not null default '',
  email text not null default '',
  name text default '',
  thainame text not null unique,
  status text not null default '',
  members text not null default '0',
  ig text default '',
  fb text default '',
  others text default '',
  admissions text default '',
  courses text default '',
  interests text default '',
  captureimg1 text default '',
  descimg1 text default '',
  captureimg2 text default '',
  descimg2 text default '',
  captureimg3 text default '',
  descimg3 text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text default '',
  gifted_id uuid references public.users(id) on delete set null
);

create unique index if not exists gifted_email_unique
  on public.gifted (email)
  where email <> '';

-- 7. Reviews (up to 3 per entity key)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  count text not null,
  profile text default '',
  nick text not null default '',
  gen text not null default '',
  contact text not null default '',
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text default '',
  unique (key, count)
);

create index if not exists reviews_key_idx on public.reviews (key);

-- 8. Attach updated_at triggers
drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at before update on public.users
  for each row execute function public.set_updated_at();

drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();

drop trigger if exists trg_clubs_updated_at on public.clubs;
create trigger trg_clubs_updated_at before update on public.clubs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_programs_updated_at on public.programs;
create trigger trg_programs_updated_at before update on public.programs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_gifted_updated_at on public.gifted;
create trigger trg_gifted_updated_at before update on public.gifted
  for each row execute function public.set_updated_at();

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at before update on public.reviews
  for each row execute function public.set_updated_at();

-- 9. Auto-sync new Supabase Auth users into public.users
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email, name, picture, tag, key, tucmc)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', ''),
    '',
    '',
    false
  )
  on conflict (email) do update set
    name = excluded.name,
    picture = excluded.picture;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 10. Row-Level Security (RLS)
alter table public.users enable row level security;
alter table public.organizations enable row level security;
alter table public.clubs enable row level security;
alter table public.programs enable row level security;
alter table public.gifted enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
  on public.users for select
  using (auth.uid() = id);

-- 11. Supabase Storage bucket for uploaded images (replaces Imgur)
insert into storage.buckets (id, name, public)
values ('oph-media', 'oph-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read access for oph-media" on storage.objects;
create policy "Public read access for oph-media"
  on storage.objects for select
  using (bucket_id = 'oph-media');
