-- ==============================================================================
-- CampusConnect AI — Initial PostgreSQL Schema & Row Level Security (RLS)
-- ==============================================================================
-- Run this SQL inside your Supabase Dashboard -> SQL Editor when ready to
-- connect your live database.

-- 1. Student & Admin Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  college text,
  degree text,
  grad_year integer,
  target_role text default 'Frontend Developer',
  skills text[] default '{}',
  bio text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile as student"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'student');

create or replace function public.current_user_profile_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = auth.uid()
$$;

revoke all on function public.current_user_profile_role() from public;
grant execute on function public.current_user_profile_role() to authenticated;

create policy "Users can update own profile without escalating role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_profile_role()
  );

-- Auto-create profile row when a new student registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, college, target_role, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Student'),
    new.raw_user_meta_data ->> 'college',
    coalesce(new.raw_user_meta_data ->> 'target_role', 'Frontend Developer'),
    'student'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Saved AI Career Roadmaps
create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text not null,
  skill_level text not null,
  hours_per_week integer not null default 10,
  timeline_weeks integer not null default 10,
  steps_json jsonb not null,
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  created_at timestamptz not null default now()
);

alter table public.roadmaps enable row level security;

create policy "Users manage own roadmaps"
  on public.roadmaps for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Resume Records
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Primary Resume',
  sections_json jsonb not null,
  last_ai_score integer,
  last_ai_feedback_json jsonb,
  updated_at timestamptz not null default now()
);

alter table public.resumes enable row level security;

create policy "Users manage own resumes"
  on public.resumes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Verified Internships & Job Opportunities
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  location text not null,
  mode text not null check (mode in ('Remote', 'Hybrid', 'On-site')),
  type text not null check (type in ('Internship', 'Full-Time')),
  role_category text not null,
  compensation text,
  skills text[] default '{}',
  summary text not null,
  apply_url text not null,
  source_url text not null,
  is_verified boolean not null default false,
  verified_by uuid references auth.users (id),
  verified_at timestamptz,
  deadline date,
  created_at timestamptz not null default now()
);

alter table public.opportunities enable row level security;

create policy "Authenticated or public users read verified opportunities"
  on public.opportunities for select
  using (is_verified = true);

create policy "Only admins insert or update opportunities"
  on public.opportunities for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- 5. Saved Opportunities (Bookmarks)
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  status text not null default 'saved' check (status in ('saved', 'applied')),
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

alter table public.saved_opportunities enable row level security;

create policy "Users manage own saved opportunities"
  on public.saved_opportunities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. AI Usage Rate-Limit Tracking (Server-side guard against abuse)
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_usage_logs enable row level security;

create policy "Users view own AI usage logs"
  on public.ai_usage_logs for select
  using (auth.uid() = user_id);
