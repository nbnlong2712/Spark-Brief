-- Brief detail support migration

alter table if exists public.briefs
  add column if not exists license_terms text;

create table if not exists public.brief_examples (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id) on delete cascade,
  title text not null,
  description text,
  example_url text,
  example_type text check (example_type in ('link','video','image','document')) default 'link',
  created_at timestamptz default now()
);

create index if not exists idx_brief_examples_brief on public.brief_examples (brief_id);

alter table if exists public.brief_examples enable row level security;

create policy if not exists "Public read brief examples"
  on public.brief_examples
  for select
  using (true);

create policy if not exists "Service manage brief examples"
  on public.brief_examples
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
