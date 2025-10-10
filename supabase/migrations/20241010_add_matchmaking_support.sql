-- Matchmaking support migration
-- Adds profile preference columns, enriches brief_matches, and introduces match_feedback table with RLS.

alter table if exists public.profiles
  add column if not exists skill_tags text[] default '{}'::text[],
  add column if not exists preferred_platforms text[] default '{}'::text[],
  add column if not exists niche_tags text[] default '{}'::text[],
  add column if not exists preferred_min_payout int,
  add column if not exists preferred_max_payout int,
  add column if not exists match_config jsonb;

alter table if exists public.brief_matches
  add column if not exists explanation jsonb,
  add column if not exists parameters jsonb,
  add column if not exists factor_scores jsonb,
  add column if not exists viewed_at timestamptz,
  add column if not exists applied boolean default false,
  add column if not exists dismissed boolean default false,
  add column if not exists feedback_positive_count int default 0,
  add column if not exists feedback_negative_count int default 0,
  add column if not exists last_feedback_at timestamptz;

create table if not exists public.match_feedback (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id) on delete cascade,
  creator_id uuid references public.profiles (id) on delete cascade,
  feedback text check (feedback in ('positive','negative','not_interested','saved')),
  reason text,
  created_at timestamptz default now()
);

create index if not exists idx_brief_matches_creator_score on public.brief_matches (creator_id, score desc);
create index if not exists idx_match_feedback_creator on public.match_feedback (creator_id, created_at desc);

alter table if exists public.brief_matches enable row level security;
alter table if exists public.match_feedback enable row level security;

create policy if not exists "Creators view their matches"
  on public.brief_matches
  for select
  using (auth.uid() = creator_id);

create policy if not exists "Service upserts matches"
  on public.brief_matches
  for insert
  with check (auth.role() = 'service_role');

create policy if not exists "Service updates matches"
  on public.brief_matches
  for update
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy if not exists "Service deletes matches"
  on public.brief_matches
  for delete
  using (auth.role() = 'service_role');

create policy if not exists "Creators view feedback"
  on public.match_feedback
  for select
  using (auth.uid() = creator_id);

create policy if not exists "Creators insert feedback"
  on public.match_feedback
  for insert
  with check (auth.uid() = creator_id);

create policy if not exists "Service manages feedback"
  on public.match_feedback
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
