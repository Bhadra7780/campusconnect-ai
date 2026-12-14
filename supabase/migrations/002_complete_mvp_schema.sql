-- ==============================================================================
-- CampusConnect AI — Complete Core MVP Schema Extension & RLS Policies
-- ==============================================================================
-- Preserves 001_initial_schema.sql tables and adds Phase 1–6 columns & tables
-- without creating duplicates. Run in Supabase Dashboard -> SQL Editor.

-- 1. Extend profiles with full academic & career fields
alter table public.profiles
  add column if not exists branch text,
  add column if not exists current_year text,
  add column if not exists experience_level text default 'Beginner',
  add column if not exists interests text[] default '{}',
  add column if not exists linkedin_url text,
  add column if not exists github_url text,
  add column if not exists portfolio_url text;

-- Update auth trigger so registration metadata populates all profile fields
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    college,
    degree,
    branch,
    grad_year,
    current_year,
    target_role,
    role
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Student'),
    new.raw_user_meta_data ->> 'college',
    new.raw_user_meta_data ->> 'degree',
    new.raw_user_meta_data ->> 'branch',
    nullif(new.raw_user_meta_data ->> 'grad_year', '')::integer,
    new.raw_user_meta_data ->> 'current_year',
    coalesce(new.raw_user_meta_data ->> 'target_role', 'Frontend Developer'),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Helper trigger for automatic updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- 2. Student Skills (normalized proficiency tracking)
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  proficiency text not null default 'Beginner' check (proficiency in ('Beginner', 'Intermediate', 'Advanced')),
  category text default 'Technical',
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create index if not exists idx_skills_user_id on public.skills (user_id);
alter table public.skills enable row level security;

create policy "Users manage own skills"
  on public.skills for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Career Goals
create table if not exists public.career_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text not null,
  experience_level text not null default 'Beginner',
  hours_per_week integer not null default 10,
  timeline_months integer default 6,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_career_goals_user_id on public.career_goals (user_id);
alter table public.career_goals enable row level security;

create policy "Users manage own career goals"
  on public.career_goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Career Plans (AI-generated structured roadmaps & mentor recommendations)
create table if not exists public.career_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  goal_id uuid references public.career_goals (id) on delete set null,
  target_role text not null,
  summary text,
  recommended_roles text[] default '{}',
  plan_json jsonb not null,
  is_ai_generated boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_career_plans_user_id on public.career_plans (user_id);
alter table public.career_plans enable row level security;

create policy "Users manage own career plans"
  on public.career_plans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Weekly Learning Tasks
create table if not exists public.learning_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id uuid references public.career_plans (id) on delete cascade,
  title text not null,
  week_number integer not null default 1,
  category text default 'Skill',
  due_date date,
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_learning_tasks_user_id on public.learning_tasks (user_id);
alter table public.learning_tasks enable row level security;

create policy "Users manage own learning tasks"
  on public.learning_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Skill Assessments (Module 4 Skill Gap Reports)
create table if not exists public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  target_role text not null,
  readiness_score integer not null check (readiness_score between 0 and 100),
  report_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_skill_assessments_user_id on public.skill_assessments (user_id);
alter table public.skill_assessments enable row level security;

create policy "Users manage own skill assessments"
  on public.skill_assessments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Resume Versions (links to existing public.resumes table)
create table if not exists public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  resume_id uuid not null references public.resumes (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  version_label text not null,
  template_name text not null default 'classic-ats',
  snapshot_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_resume_versions_user_id on public.resume_versions (user_id);
alter table public.resume_versions enable row level security;

create policy "Users manage own resume versions"
  on public.resume_versions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 8. Extend opportunities table for Module 6 metadata (without duplicating table)
alter table public.opportunities
  add column if not exists experience_level text default 'Fresher / Student',
  add column if not exists eligibility text,
  add column if not exists source_name text default 'Admin Curated';

-- Allow reading verified listings publicly, and allow admins to manage all rows
-- (Preserves existing policies in 001_initial_schema.sql)

-- 9. Applications Tracker (Module 6 — 7-stage status pipeline)
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid references public.opportunities (id) on delete set null,
  title text not null,
  company text not null,
  apply_url text,
  deadline date,
  status text not null default 'Interested' check (
    status in ('Interested', 'Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected')
  ),
  notes text,
  applied_at timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_applications_user_id on public.applications (user_id);
alter table public.applications enable row level security;

create policy "Users manage own applications"
  on public.applications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute procedure public.set_updated_at();

-- 10. AI Conversations (Module 3 — AI Career Mentor history)
create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Career Mentor Session',
  target_role text,
  messages_json jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_conversations_user_id on public.ai_conversations (user_id);
alter table public.ai_conversations enable row level security;

create policy "Users manage own AI conversations"
  on public.ai_conversations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists ai_conversations_set_updated_at on public.ai_conversations;
create trigger ai_conversations_set_updated_at
  before update on public.ai_conversations
  for each row execute procedure public.set_updated_at();
