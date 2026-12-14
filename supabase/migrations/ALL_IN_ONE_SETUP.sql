-- ==============================================================================
-- CampusConnect AI — ALL-IN-ONE PostgreSQL Database & RLS Setup
-- ==============================================================================
-- Copy this ENTIRE file and paste it into:
--   Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Safe to run on a fresh project (combines 001 and 002 migrations).

-- 1. Student & Admin Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  college text,
  degree text,
  branch text,
  grad_year integer,
  current_year text,
  target_role text default 'Frontend Developer',
  experience_level text default 'Beginner',
  interests text[] default '{}',
  skills text[] default '{}',
  bio text,
  linkedin_url text,
  github_url text,
  portfolio_url text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile as student" on public.profiles;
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

drop policy if exists "Users can update own profile without escalating role" on public.profiles;
create policy "Users can update own profile without escalating role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = public.current_user_profile_role()
  );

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

drop policy if exists "Users manage own roadmaps" on public.roadmaps;
create policy "Users manage own roadmaps"
  on public.roadmaps for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Student Skills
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

drop policy if exists "Users manage own skills" on public.skills;
create policy "Users manage own skills"
  on public.skills for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Career Goals & Plans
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

drop policy if exists "Users manage own career goals" on public.career_goals;
create policy "Users manage own career goals"
  on public.career_goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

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

drop policy if exists "Users manage own career plans" on public.career_plans;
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

drop policy if exists "Users manage own learning tasks" on public.learning_tasks;
create policy "Users manage own learning tasks"
  on public.learning_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 6. Skill Assessments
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

drop policy if exists "Users manage own skill assessments" on public.skill_assessments;
create policy "Users manage own skill assessments"
  on public.skill_assessments for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Resumes & Versions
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

drop policy if exists "Users manage own resumes" on public.resumes;
create policy "Users manage own resumes"
  on public.resumes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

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

drop policy if exists "Users manage own resume versions" on public.resume_versions;
create policy "Users manage own resume versions"
  on public.resume_versions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 8. Opportunities & Saved Bookmarks & Applications
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  location text not null,
  mode text not null check (mode in ('Remote', 'Hybrid', 'On-site')),
  type text not null check (type in ('Internship', 'Full-Time')),
  role_category text not null,
  experience_level text default 'Fresher / Student',
  compensation text,
  skills text[] default '{}',
  summary text not null,
  eligibility text,
  apply_url text not null,
  source_url text not null,
  source_name text default 'Admin Curated',
  is_verified boolean not null default false,
  verified_by uuid references auth.users (id),
  verified_at timestamptz,
  deadline date,
  created_at timestamptz not null default now()
);

alter table public.opportunities enable row level security;

drop policy if exists "Authenticated or public users read verified opportunities" on public.opportunities;
create policy "Authenticated or public users read verified opportunities"
  on public.opportunities for select
  using (is_verified = true);

drop policy if exists "Only admins insert or update opportunities" on public.opportunities;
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

create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  status text not null default 'saved' check (status in ('saved', 'applied')),
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

alter table public.saved_opportunities enable row level security;

drop policy if exists "Users manage own saved opportunities" on public.saved_opportunities;
create policy "Users manage own saved opportunities"
  on public.saved_opportunities for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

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

drop policy if exists "Users manage own applications" on public.applications;
create policy "Users manage own applications"
  on public.applications for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
  before update on public.applications
  for each row execute procedure public.set_updated_at();

-- 9. AI Conversations & Rate Limiting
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

drop policy if exists "Users manage own AI conversations" on public.ai_conversations;
create policy "Users manage own AI conversations"
  on public.ai_conversations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists ai_conversations_set_updated_at on public.ai_conversations;
create trigger ai_conversations_set_updated_at
  before update on public.ai_conversations
  for each row execute procedure public.set_updated_at();

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_usage_logs enable row level security;

drop policy if exists "Users view own AI usage logs" on public.ai_usage_logs;
create policy "Users view own AI usage logs"
  on public.ai_usage_logs for select
  using (auth.uid() = user_id);

-- 10. Public Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can submit a contact message" on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages for insert
  with check (
    length(trim(name)) between 2 and 100
    and length(trim(email)) between 3 and 120
    and length(trim(message)) between 10 and 1000
  );
