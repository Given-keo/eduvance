-- ============================================================================
-- EDuvance — Supabase PostgreSQL bootstrap schema
-- Version: 1.0
-- Sumber: schema yang dijalankan user di Supabase SQL Editor (canonical).
-- RLS tetap AKTIF. Katalog anon bisa dibaca lewat catalog-read-patch.sql.
-- ============================================================================

begin;

-- ---------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ---------------------------------------------------------------------------

do $$ begin create type public.user_role as enum ('STUDENT', 'ORGANIZER', 'ADMIN');
exception when duplicate_object then null; end $$;

do $$ begin create type public.skill_level as enum ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');
exception when duplicate_object then null; end $$;

do $$ begin create type public.project_status as enum ('DRAFT', 'OPEN', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED');
exception when duplicate_object then null; end $$;

do $$ begin create type public.team_status as enum ('FORMING', 'ACTIVE', 'COMPLETED', 'DISBANDED');
exception when duplicate_object then null; end $$;

do $$ begin create type public.join_request_status as enum ('PENDING', 'APPROVED', 'REJECTED', 'WITHDRAWN');
exception when duplicate_object then null; end $$;

do $$ begin create type public.task_status as enum ('TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE');
exception when duplicate_object then null; end $$;

do $$ begin create type public.evidence_type as enum ('LINK', 'FILE', 'TEXT');
exception when duplicate_object then null; end $$;

do $$ begin create type public.metric_event_type as enum (
  'PROJECT_VIEW', 'PROJECT_SAVE', 'JOIN_REQUEST', 'TEAM_JOINED',
  'TASK_COMPLETED', 'EVIDENCE_ADDED', 'PORTFOLIO_PUBLISHED', 'ASSESSMENT_SUBMITTED'
);
exception when duplicate_object then null; end $$;

do $$ begin create type public.communication_preference as enum ('CHAT', 'VIDEO_CALL', 'ASYNC', 'IN_PERSON');
exception when duplicate_object then null; end $$;

do $$ begin create type public.day_of_week as enum ('MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN');
exception when duplicate_object then null; end $$;

do $$ begin create type public.match_entity_type as enum ('PROJECT', 'TEAM');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2. CORE USER / CAMPUS / ASSESSMENT TABLES
-- ---------------------------------------------------------------------------

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  email_verified boolean not null default false,
  role public.user_role not null default 'STUDENT',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists users_email_lower_uidx on public.users (lower(email));

create table if not exists public.campus_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  campus_email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists campus_verifications_token_hash_idx
  on public.campus_verifications(token_hash);
create index if not exists campus_verifications_expires_at_idx
  on public.campus_verifications(expires_at);

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  full_name text not null,
  campus text not null,
  major text not null,
  semester integer not null check (semester between 3 and 6),
  bio text,
  avatar_url text,
  communication_pref public.communication_preference not null default 'CHAT'
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  version integer not null default 1 check (version > 0),
  submitted_at timestamptz not null default now()
);
create index if not exists assessments_user_submitted_idx
  on public.assessments(user_id, submitted_at desc);

create table if not exists public.career_interests (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text
);
create index if not exists career_interests_slug_idx on public.career_interests(slug);

create table if not exists public.assessment_career_interests (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  interest_id uuid not null references public.career_interests(id) on delete restrict,
  weight integer not null default 1 check (weight between 1 and 5),
  constraint assessment_career_interests_assessment_interest_key unique (assessment_id, interest_id)
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text
);

create table if not exists public.assessment_skills (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  level public.skill_level not null,
  constraint assessment_skills_assessment_skill_key unique (assessment_id, skill_id)
);

create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  level public.skill_level not null,
  source text not null default 'ASSESSMENT'
    check (source in ('ASSESSMENT', 'MANUAL', 'PORTFOLIO')),
  constraint user_skills_user_skill_key unique (user_id, skill_id)
);
create index if not exists user_skills_skill_idx on public.user_skills(skill_id);
create index if not exists user_skills_user_idx on public.user_skills(user_id);

create table if not exists public.availabilities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  day_of_week public.day_of_week not null,
  start_minute integer not null check (start_minute between 0 and 1439),
  end_minute integer not null check (end_minute between 1 and 1440),
  timezone text not null default 'Asia/Jakarta',
  constraint availabilities_valid_interval check (start_minute < end_minute)
);
create index if not exists availabilities_user_day_idx
  on public.availabilities(user_id, day_of_week);

-- ---------------------------------------------------------------------------
-- 3. PROJECT / COMMUNITY / TEAM TABLES
-- ---------------------------------------------------------------------------

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  campus text not null,
  organizer_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists communities_organizer_idx on public.communities(organizer_id);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null,
  brief text not null,
  status public.project_status not null default 'DRAFT',
  start_date timestamptz,
  end_date timestamptz,
  max_members integer not null default 4 check (max_members > 0),
  community_id uuid references public.communities(id) on delete set null,
  organizer_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint projects_valid_dates check (end_date is null or start_date is null or end_date >= start_date)
);
create index if not exists projects_status_start_idx on public.projects(status, start_date);
create index if not exists projects_organizer_idx on public.projects(organizer_id);
create index if not exists projects_community_idx on public.projects(community_id);

create table if not exists public.project_roles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text,
  slots integer not null default 1 check (slots > 0),
  constraint project_roles_id_project_key unique (id, project_id)
);
create index if not exists project_roles_project_idx on public.project_roles(project_id);

create table if not exists public.project_role_skills (
  id uuid primary key default gen_random_uuid(),
  project_role_id uuid not null references public.project_roles(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete restrict,
  weight integer not null default 1 check (weight between 1 and 5),
  constraint project_role_skills_role_skill_key unique (project_role_id, skill_id)
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  status public.team_status not null default 'FORMING',
  created_at timestamptz not null default now(),
  constraint teams_id_project_key unique (id, project_id)
);
create index if not exists teams_project_idx on public.teams(project_id);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  project_role_id uuid not null references public.project_roles(id) on delete restrict,
  joined_at timestamptz not null default now(),
  constraint team_members_team_user_key unique (team_id, user_id)
);
create index if not exists team_members_user_idx on public.team_members(user_id);
create index if not exists team_members_role_idx on public.team_members(project_role_id);

create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  project_role_id uuid not null references public.project_roles(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  message text,
  status public.join_request_status not null default 'PENDING',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create unique index if not exists join_requests_one_pending_uidx
  on public.join_requests(user_id, project_role_id)
  where status = 'PENDING';
create index if not exists join_requests_project_status_idx
  on public.join_requests(project_id, status);
create index if not exists join_requests_user_idx on public.join_requests(user_id);

-- ---------------------------------------------------------------------------
-- 4. WORKSPACE / EVIDENCE / PORTFOLIO / SYSTEM TABLES
-- ---------------------------------------------------------------------------

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  team_id uuid references public.teams(id) on delete set null,
  title text not null,
  description text,
  status public.task_status not null default 'TODO',
  assigned_to uuid references public.users(id) on delete set null,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists tasks_project_status_idx on public.tasks(project_id, status);
create index if not exists tasks_assigned_status_idx on public.tasks(assigned_to, status);
create index if not exists tasks_team_idx on public.tasks(team_id);

create table if not exists public.evidence (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  type public.evidence_type not null,
  url text,
  file_path text,
  description text,
  created_at timestamptz not null default now(),
  constraint evidence_content_by_type check (
    (type = 'LINK' and url is not null and length(trim(url)) > 0)
    or (type = 'FILE' and file_path is not null and length(trim(file_path)) > 0)
    or (type = 'TEXT' and description is not null and length(trim(description)) > 0)
  )
);
create index if not exists evidence_task_idx on public.evidence(task_id);
create index if not exists evidence_user_idx on public.evidence(user_id);

create table if not exists public.portfolio_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  evidence_id uuid references public.evidence(id) on delete set null,
  title text not null,
  description text not null,
  public_slug text not null unique,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists portfolio_entries_user_published_idx
  on public.portfolio_entries(user_id, published_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_read_idx on public.notifications(user_id, read_at);

create table if not exists public.metric_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  event_type public.metric_event_type not null,
  entity_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);
create index if not exists metric_events_type_created_idx on public.metric_events(event_type, created_at);
create index if not exists metric_events_user_created_idx on public.metric_events(user_id, created_at);

create table if not exists public.matching_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  entity_type public.match_entity_type not null,
  entity_id uuid not null,
  score double precision not null check (score between 0 and 100),
  reasons jsonb not null default '[]'::jsonb check (jsonb_typeof(reasons) = 'array'),
  computed_at timestamptz not null default now(),
  constraint matching_scores_user_entity_key unique (user_id, entity_type, entity_id)
);
create index if not exists matching_scores_user_type_score_idx
  on public.matching_scores(user_id, entity_type, score desc);

-- ---------------------------------------------------------------------------
-- 5. SHARED FUNCTIONS / TRIGGERS
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.sync_auth_user_to_public_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if new.email is null then
    return new;
  end if;

  insert into public.users (id, email, email_verified)
  values (new.id, lower(new.email), new.email_confirmed_at is not null)
  on conflict (id) do update
    set email = excluded.email,
        email_verified = excluded.email_verified,
        updated_at = now();

  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid() and u.role = 'ADMIN'
  );
$$;

create or replace function public.is_verified_user()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid() and u.email_verified = true
  );
$$;

create or replace function public.is_project_organizer(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.projects p
    where p.id = p_project_id and p.organizer_id = auth.uid()
  );
$$;

create or replace function public.can_access_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(
    public.is_admin()
    or (
      public.is_verified_user()
      and (
        exists (
          select 1 from public.projects p
          where p.id = p_project_id and p.organizer_id = auth.uid()
        )
        or exists (
          select 1
          from public.teams t
          join public.team_members tm on tm.team_id = t.id
          where t.project_id = p_project_id and tm.user_id = auth.uid()
        )
      )
    ), false
  );
$$;

create or replace function public.can_view_team(p_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(
    public.is_admin()
    or exists (
      select 1
      from public.teams t
      join public.projects p on p.id = t.project_id
      where t.id = p_team_id
        and (
          public.can_access_project(p.id)
          or (public.is_verified_user() and p.status <> 'DRAFT')
        )
    ), false
  );
$$;

create or replace function public.can_access_task(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.tasks t
    where t.id = p_task_id and public.can_access_project(t.project_id)
  );
$$;

create or replace function public.can_view_user_availability(p_target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(
    p_target_user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1
      from public.team_members viewer
      join public.team_members target on target.team_id = viewer.team_id
      where viewer.user_id = auth.uid()
        and target.user_id = p_target_user_id
    )
    or exists (
      select 1
      from public.projects p
      join public.teams t on t.project_id = p.id
      join public.team_members target on target.team_id = t.id
      where p.organizer_id = auth.uid()
        and target.user_id = p_target_user_id
    ), false
  );
$$;

create or replace function public.validate_project_relationships()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  related_project_id uuid;
begin
  if tg_table_name = 'join_requests' then
    select pr.project_id into related_project_id
    from public.project_roles pr where pr.id = new.project_role_id;
    if related_project_id is null or related_project_id <> new.project_id then
      raise exception 'Join request project_id must match the selected project role';
    end if;

  elsif tg_table_name = 'team_members' then
    select t.project_id into related_project_id
    from public.teams t where t.id = new.team_id;
    if related_project_id is null then
      raise exception 'Team does not exist';
    end if;
    if not exists (
      select 1 from public.project_roles pr
      where pr.id = new.project_role_id and pr.project_id = related_project_id
    ) then
      raise exception 'Team member role must belong to the same project as the team';
    end if;

  elsif tg_table_name = 'tasks' and new.team_id is not null then
    select t.project_id into related_project_id
    from public.teams t where t.id = new.team_id;
    if related_project_id is null or related_project_id <> new.project_id then
      raise exception 'Task project_id must match its team project_id';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.set_task_completed_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.status = 'DONE' and (tg_op = 'INSERT' or old.status is distinct from 'DONE') then
    new.completed_at := coalesce(new.completed_at, now());
  elsif new.status <> 'DONE' then
    new.completed_at := null;
  end if;
  return new;
end;
$$;

create or replace function public.guard_join_request_transition()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or coalesce(auth.role(), '') = 'service_role' then
    return new;
  end if;

  if old.status <> 'PENDING' then
    raise exception 'Only pending join requests can change status';
  end if;

  if new.status = 'WITHDRAWN' and old.user_id = auth.uid() then
    new.reviewed_at := null;
    return new;
  end if;

  if new.status in ('APPROVED', 'REJECTED')
     and (public.is_project_organizer(old.project_id) or public.is_admin()) then
    new.reviewed_at := coalesce(new.reviewed_at, now());
    return new;
  end if;

  raise exception 'Not allowed to make this join request transition';
end;
$$;

drop trigger if exists auth_user_sync on auth.users;
create trigger auth_user_sync
after insert or update on auth.users
for each row execute function public.sync_auth_user_to_public_user();

drop trigger if exists join_requests_validate_project on public.join_requests;
create trigger join_requests_validate_project
before insert or update of project_id, project_role_id on public.join_requests
for each row execute function public.validate_project_relationships();

drop trigger if exists team_members_validate_project on public.team_members;
create trigger team_members_validate_project
before insert or update of team_id, project_role_id on public.team_members
for each row execute function public.validate_project_relationships();

drop trigger if exists tasks_validate_project on public.tasks;
create trigger tasks_validate_project
before insert or update of project_id, team_id on public.tasks
for each row execute function public.validate_project_relationships();

drop trigger if exists tasks_set_completed_at on public.tasks;
create trigger tasks_set_completed_at
before insert or update of status on public.tasks
for each row execute function public.set_task_completed_at();

drop trigger if exists join_requests_guard_transition on public.join_requests;
create trigger join_requests_guard_transition
before update of status on public.join_requests
for each row execute function public.guard_join_request_transition();

insert into public.users (id, email, email_verified)
select id, lower(email), email_confirmed_at is not null
from auth.users
where email is not null
on conflict (id) do update
  set email = excluded.email,
      email_verified = excluded.email_verified,
      updated_at = now();

-- ---------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.campus_verifications enable row level security;
alter table public.student_profiles enable row level security;
alter table public.assessments enable row level security;
alter table public.career_interests enable row level security;
alter table public.assessment_career_interests enable row level security;
alter table public.skills enable row level security;
alter table public.assessment_skills enable row level security;
alter table public.user_skills enable row level security;
alter table public.availabilities enable row level security;
alter table public.communities enable row level security;
alter table public.projects enable row level security;
alter table public.project_roles enable row level security;
alter table public.project_role_skills enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.join_requests enable row level security;
alter table public.tasks enable row level security;
alter table public.evidence enable row level security;
alter table public.portfolio_entries enable row level security;
alter table public.notifications enable row level security;
alter table public.metric_events enable row level security;
alter table public.matching_scores enable row level security;

do $$ declare p record; begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'users','campus_verifications','student_profiles','assessments',
        'career_interests','assessment_career_interests','skills','assessment_skills',
        'user_skills','availabilities','communities','projects','project_roles',
        'project_role_skills','teams','team_members','join_requests','tasks','evidence',
        'portfolio_entries','notifications','metric_events','matching_scores'
      )
  loop
    execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

create policy users_select_self_or_admin on public.users
for select to authenticated
using (id = auth.uid() or public.is_admin());

create policy student_profiles_select_verified on public.student_profiles
for select to authenticated
using (public.is_verified_user() or user_id = auth.uid() or public.is_admin());
create policy student_profiles_select_public_project_organizer on public.student_profiles
for select to anon
using (exists (select 1 from public.projects p where p.organizer_id = user_id and p.status <> 'DRAFT'));
create policy student_profiles_insert_self on public.student_profiles
for insert to authenticated
with check (user_id = auth.uid() and public.is_verified_user());
create policy student_profiles_update_self on public.student_profiles
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy assessments_select_self_or_admin on public.assessments
for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy assessments_insert_self on public.assessments
for insert to authenticated
with check (user_id = auth.uid() and public.is_verified_user());

create policy career_interests_read_verified on public.career_interests
for select to authenticated using (public.is_verified_user());

-- FIX: qualify outer "skills.id" to remove ambiguity
create policy skills_read_verified on public.skills
for select to authenticated using (public.is_verified_user());
create policy skills_read_public_preview on public.skills
for select to anon using (exists (
  select 1 from public.project_role_skills prs
  join public.project_roles pr on pr.id = prs.project_role_id
  join public.projects p on p.id = pr.project_id
  where prs.skill_id = skills.id and p.status <> 'DRAFT'
));

create policy assessment_career_interests_select_owner on public.assessment_career_interests
for select to authenticated
using (exists (select 1 from public.assessments a where a.id = assessment_id and (a.user_id = auth.uid() or public.is_admin())));
create policy assessment_career_interests_insert_owner on public.assessment_career_interests
for insert to authenticated
with check (exists (select 1 from public.assessments a where a.id = assessment_id and a.user_id = auth.uid()));

create policy assessment_skills_select_owner on public.assessment_skills
for select to authenticated
using (exists (select 1 from public.assessments a where a.id = assessment_id and (a.user_id = auth.uid() or public.is_admin())));
create policy assessment_skills_insert_owner on public.assessment_skills
for insert to authenticated
with check (exists (select 1 from public.assessments a where a.id = assessment_id and a.user_id = auth.uid()));

create policy user_skills_select_verified on public.user_skills
for select to authenticated
using (public.is_verified_user() or user_id = auth.uid() or public.is_admin());
create policy user_skills_insert_self on public.user_skills
for insert to authenticated
with check (user_id = auth.uid() and public.is_verified_user());
create policy user_skills_update_self on public.user_skills
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());
create policy user_skills_delete_self on public.user_skills
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy availabilities_select_allowed on public.availabilities
for select to authenticated
using (public.can_view_user_availability(user_id));
create policy availabilities_insert_self on public.availabilities
for insert to authenticated
with check (user_id = auth.uid() and public.is_verified_user());
create policy availabilities_update_self on public.availabilities
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());
create policy availabilities_delete_self on public.availabilities
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy communities_select_verified on public.communities
for select to authenticated
using (public.is_verified_user() or organizer_id = auth.uid() or public.is_admin());
-- FIX: qualify outer "communities.id" to remove ambiguity
create policy communities_select_public_preview on public.communities
for select to anon
using (exists (select 1 from public.projects p where p.community_id = communities.id and p.status <> 'DRAFT'));
create policy communities_insert_organizer on public.communities
for insert to authenticated
with check (
  organizer_id = auth.uid()
  and public.is_verified_user()
  and (public.is_admin() or exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'ORGANIZER'))
);
create policy communities_update_owner on public.communities
for update to authenticated
using (organizer_id = auth.uid() or public.is_admin())
with check (organizer_id = auth.uid() or public.is_admin());
create policy communities_delete_owner on public.communities
for delete to authenticated
using (organizer_id = auth.uid() or public.is_admin());

create policy projects_select_visible on public.projects
for select to authenticated
using (
  (status <> 'DRAFT' and public.is_verified_user())
  or organizer_id = auth.uid()
  or public.can_access_project(id)
  or public.is_admin()
);
create policy projects_select_public_preview on public.projects
for select to anon
using (status <> 'DRAFT');
create policy projects_insert_owner on public.projects
for insert to authenticated
with check (organizer_id = auth.uid() and public.is_verified_user());
create policy projects_update_owner on public.projects
for update to authenticated
using (organizer_id = auth.uid() or public.is_admin())
with check (organizer_id = auth.uid() or public.is_admin());
create policy projects_delete_owner on public.projects
for delete to authenticated
using (organizer_id = auth.uid() or public.is_admin());

create policy project_roles_select_visible on public.project_roles
for select to authenticated
using (
  exists (
    select 1 from public.projects p
    where p.id = project_roles.project_id
      and ((p.status <> 'DRAFT' and public.is_verified_user())
        or p.organizer_id = auth.uid() or public.can_access_project(p.id) or public.is_admin())
  )
);
create policy project_roles_select_public_preview on public.project_roles
for select to anon
using (exists (select 1 from public.projects p where p.id = project_roles.project_id and p.status <> 'DRAFT'));
create policy project_roles_insert_owner on public.project_roles
for insert to authenticated
with check (public.is_project_organizer(project_id) or public.is_admin());
create policy project_roles_update_owner on public.project_roles
for update to authenticated
using (public.is_project_organizer(project_id) or public.is_admin())
with check (public.is_project_organizer(project_id) or public.is_admin());
create policy project_roles_delete_owner on public.project_roles
for delete to authenticated
using (public.is_project_organizer(project_id) or public.is_admin());

create policy project_role_skills_select_visible on public.project_role_skills
for select to authenticated
using (exists (
  select 1 from public.project_roles pr join public.projects p on p.id = pr.project_id
  where pr.id = project_role_skills.project_role_id
    and ((p.status <> 'DRAFT' and public.is_verified_user())
      or p.organizer_id = auth.uid() or public.can_access_project(p.id) or public.is_admin())
));
create policy project_role_skills_select_public_preview on public.project_role_skills
for select to anon
using (exists (
  select 1 from public.project_roles pr join public.projects p on p.id = pr.project_id
  where pr.id = project_role_skills.project_role_id and p.status <> 'DRAFT'
));
create policy project_role_skills_insert_owner on public.project_role_skills
for insert to authenticated
with check (exists (select 1 from public.project_roles pr where pr.id = project_role_id and (public.is_project_organizer(pr.project_id) or public.is_admin())));
create policy project_role_skills_update_owner on public.project_role_skills
for update to authenticated
using (exists (select 1 from public.project_roles pr where pr.id = project_role_id and (public.is_project_organizer(pr.project_id) or public.is_admin())))
with check (exists (select 1 from public.project_roles pr where pr.id = project_role_id and (public.is_project_organizer(pr.project_id) or public.is_admin())));
create policy project_role_skills_delete_owner on public.project_role_skills
for delete to authenticated
using (exists (select 1 from public.project_roles pr where pr.id = project_role_id and (public.is_project_organizer(pr.project_id) or public.is_admin())));

create policy teams_select_visible on public.teams
for select to authenticated
using (public.can_view_team(id));
create policy teams_insert_owner on public.teams
for insert to authenticated
with check (public.is_project_organizer(project_id) or public.is_admin());
create policy teams_update_owner on public.teams
for update to authenticated
using (public.is_project_organizer(project_id) or public.is_admin())
with check (public.is_project_organizer(project_id) or public.is_admin());
create policy teams_delete_owner on public.teams
for delete to authenticated
using (public.is_project_organizer(project_id) or public.is_admin());

create policy team_members_select_visible on public.team_members
for select to authenticated
using (public.can_view_team(team_id) or user_id = auth.uid() or public.is_admin());
create policy team_members_delete_self_or_owner on public.team_members
for delete to authenticated
using (
  user_id = auth.uid()
  or exists (select 1 from public.teams t where t.id = team_id and public.is_project_organizer(t.project_id))
  or public.is_admin()
);

create policy join_requests_select_applicant_or_owner on public.join_requests
for select to authenticated
using (user_id = auth.uid() or public.is_project_organizer(project_id) or public.is_admin());
create policy join_requests_insert_self on public.join_requests
for insert to authenticated
with check (
  user_id = auth.uid()
  and public.is_verified_user()
  and exists (
    select 1 from public.projects p
    join public.project_roles pr on pr.project_id = p.id
    where p.id = project_id and pr.id = project_role_id and p.status = 'OPEN'
  )
);
create policy join_requests_update_applicant_or_owner on public.join_requests
for update to authenticated
using (user_id = auth.uid() or public.is_project_organizer(project_id) or public.is_admin())
with check (user_id = auth.uid() or public.is_project_organizer(project_id) or public.is_admin());
create policy join_requests_delete_applicant_or_owner on public.join_requests
for delete to authenticated
using (user_id = auth.uid() or public.is_project_organizer(project_id) or public.is_admin());

create policy tasks_select_project_members on public.tasks
for select to authenticated
using (public.can_access_project(project_id));
create policy tasks_insert_project_members on public.tasks
for insert to authenticated
with check (public.can_access_project(project_id));
create policy tasks_update_project_members on public.tasks
for update to authenticated
using (public.can_access_project(project_id))
with check (public.can_access_project(project_id));
create policy tasks_delete_project_members on public.tasks
for delete to authenticated
using (public.can_access_project(project_id));

create policy evidence_select_project_members on public.evidence
for select to authenticated
using (public.can_access_task(task_id));
create policy evidence_insert_project_members on public.evidence
for insert to authenticated
with check (user_id = auth.uid() and public.can_access_task(task_id));
create policy evidence_update_owner_or_admin on public.evidence
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());
create policy evidence_delete_owner_or_admin on public.evidence
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy portfolio_entries_select_published_or_owner on public.portfolio_entries
for select to authenticated
using (published_at is not null or user_id = auth.uid() or public.is_admin());
create policy portfolio_entries_select_published_public on public.portfolio_entries
for select to anon
using (published_at is not null);
create policy portfolio_entries_insert_owner on public.portfolio_entries
for insert to authenticated
with check (user_id = auth.uid() and public.is_verified_user());
create policy portfolio_entries_update_owner on public.portfolio_entries
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());
create policy portfolio_entries_delete_owner on public.portfolio_entries
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy notifications_select_owner on public.notifications
for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy notifications_update_read_state on public.notifications
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy metric_events_select_admin on public.metric_events
for select to authenticated using (public.is_admin());
create policy matching_scores_select_owner on public.matching_scores
for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- 7. FUNCTION PERMISSIONS / TABLE GRANTS
-- ---------------------------------------------------------------------------

revoke all on function public.is_admin() from public;
revoke all on function public.is_verified_user() from public;
revoke all on function public.is_project_organizer(uuid) from public;
revoke all on function public.can_access_project(uuid) from public;
revoke all on function public.can_view_team(uuid) from public;
revoke all on function public.can_access_task(uuid) from public;
revoke all on function public.can_view_user_availability(uuid) from public;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_verified_user() to authenticated;
grant execute on function public.is_project_organizer(uuid) to authenticated;
grant execute on function public.can_access_project(uuid) to authenticated;
grant execute on function public.can_view_team(uuid) to authenticated;
grant execute on function public.can_access_task(uuid) to authenticated;
grant execute on function public.can_view_user_availability(uuid) to authenticated;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.portfolio_entries, public.projects, public.project_roles,
  public.project_role_skills, public.communities, public.student_profiles, public.skills to anon;
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ---------------------------------------------------------------------------
-- 8. SEED REFERENCE DATA
-- ---------------------------------------------------------------------------

insert into public.career_interests (slug, name, description) values
  ('product-management', 'Product Management', 'Merancang arah dan prioritas produk.'),
  ('ui-ux-design', 'UI/UX Design', 'Merancang pengalaman dan antarmuka pengguna.'),
  ('software-engineering', 'Software Engineering', 'Membangun dan memelihara perangkat lunak.'),
  ('data-science', 'Data Science', 'Mengolah data untuk menghasilkan insight dan model.'),
  ('data-analytics', 'Data Analytics', 'Menganalisis data untuk mendukung keputusan.'),
  ('cybersecurity', 'Cybersecurity', 'Melindungi sistem, jaringan, dan informasi.'),
  ('cloud-devops', 'Cloud & DevOps', 'Mengelola infrastruktur cloud dan proses delivery.'),
  ('artificial-intelligence', 'Artificial Intelligence', 'Mengembangkan solusi berbasis kecerdasan buatan.'),
  ('digital-marketing', 'Digital Marketing', 'Mengembangkan pemasaran melalui kanal digital.'),
  ('business-development', 'Business Development', 'Mengembangkan peluang dan kemitraan bisnis.'),
  ('entrepreneurship', 'Entrepreneurship', 'Membangun dan mengembangkan usaha.'),
  ('graphic-design', 'Graphic Design', 'Menyampaikan pesan melalui komunikasi visual.'),
  ('content-creation', 'Content Creation', 'Membuat konten untuk audiens digital.'),
  ('research', 'Research', 'Melakukan riset dan validasi berbasis bukti.'),
  ('project-management', 'Project Management', 'Merencanakan dan mengoordinasikan proyek.')
on conflict (slug) do update set name = excluded.name, description = excluded.description;

insert into public.skills (slug, name, category) values
  ('figma', 'Figma', 'design'),
  ('adobe-illustrator', 'Adobe Illustrator', 'design'),
  ('adobe-photoshop', 'Adobe Photoshop', 'design'),
  ('ui-design', 'UI Design', 'design'),
  ('ux-research', 'UX Research', 'design'),
  ('wireframing', 'Wireframing', 'design'),
  ('prototyping', 'Prototyping', 'design'),
  ('design-systems', 'Design Systems', 'design'),
  ('html-css', 'HTML & CSS', 'engineering'),
  ('javascript', 'JavaScript', 'engineering'),
  ('typescript', 'TypeScript', 'engineering'),
  ('react', 'React', 'engineering'),
  ('nextjs', 'Next.js', 'engineering'),
  ('nodejs', 'Node.js', 'engineering'),
  ('python', 'Python', 'engineering'),
  ('java', 'Java', 'engineering'),
  ('sql', 'SQL', 'data'),
  ('postgresql', 'PostgreSQL', 'data'),
  ('supabase', 'Supabase', 'engineering'),
  ('api-development', 'API Development', 'engineering'),
  ('git', 'Git', 'engineering'),
  ('docker', 'Docker', 'engineering'),
  ('cloud-computing', 'Cloud Computing', 'engineering'),
  ('data-analysis', 'Data Analysis', 'data'),
  ('data-visualization', 'Data Visualization', 'data'),
  ('excel', 'Microsoft Excel', 'data'),
  ('power-bi', 'Power BI', 'data'),
  ('tableau', 'Tableau', 'data'),
  ('statistics', 'Statistics', 'data'),
  ('machine-learning', 'Machine Learning', 'data'),
  ('deep-learning', 'Deep Learning', 'data'),
  ('cybersecurity', 'Cybersecurity', 'engineering'),
  ('networking', 'Computer Networking', 'engineering'),
  ('public-speaking', 'Public Speaking', 'communication'),
  ('communication', 'Communication', 'communication'),
  ('teamwork', 'Teamwork', 'communication'),
  ('leadership', 'Leadership', 'communication'),
  ('project-management', 'Project Management', 'management'),
  ('product-strategy', 'Product Strategy', 'management'),
  ('technical-writing', 'Technical Writing', 'communication')
on conflict (slug) do update set name = excluded.name, category = excluded.category;

-- ---------------------------------------------------------------------------
-- 9. OPTIONAL PRIVATE STORAGE BUCKET
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'evidence',
  'evidence',
  false,
  52428800,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists evidence_storage_read on storage.objects;
create policy evidence_storage_read on storage.objects
for select to authenticated
using (
  bucket_id = 'evidence'
  and case
    when array_length(storage.foldername(name), 1) >= 2
      and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then (storage.foldername(name))[1] = auth.uid()::text
      or public.can_access_project(((storage.foldername(name))[2])::uuid)
    else false
  end
);

drop policy if exists evidence_storage_upload on storage.objects;
create policy evidence_storage_upload on storage.objects
for insert to authenticated
with check (
  bucket_id = 'evidence'
  and case
    when array_length(storage.foldername(name), 1) >= 2
      and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then (storage.foldername(name))[1] = auth.uid()::text
      and public.can_access_project(((storage.foldername(name))[2])::uuid)
    else false
  end
);

drop policy if exists evidence_storage_delete_own on storage.objects;
create policy evidence_storage_delete_own on storage.objects
for delete to authenticated
using (
  bucket_id = 'evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
);

commit;
