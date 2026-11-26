-- Optional patch for the canonical schema: allow anon to read reference catalog.
--
-- In supabase/schema.sql, anon can only see skills that are attached to a
-- non-DRAFT project role, and has no policy at all for career_interests.
-- A fresh project therefore returns [] for GET /rest/v1/skills with the
-- publishable key, even though section 8 seeded 40 skills.
--
-- This patch adds permissive SELECT policies for public reference data only.
-- RLS stays ENABLED and anon still has no write access (see DECISIONS.md D-02).

begin;

grant select on public.career_interests to anon;

drop policy if exists career_interests_read_public_catalog on public.career_interests;
create policy career_interests_read_public_catalog on public.career_interests
for select to anon using (true);

drop policy if exists skills_read_public_catalog on public.skills;
create policy skills_read_public_catalog on public.skills
for select to anon using (true);

commit;
