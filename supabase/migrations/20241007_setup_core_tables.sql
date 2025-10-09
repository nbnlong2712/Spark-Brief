-- Core tables for SparkBrief MVP
-- Run with `npx supabase db push` or apply manually via SQL editor.

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text check (role in ('creator','buyer','both','admin')) default 'creator',
  display_name text,
  avatar_url text,
  rank_level int default 0,
  trust_score numeric default 0,
  kyc_level int default 0,
  created_at timestamptz default now()
);

create table if not exists public.buyer_orgs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null,
  tax_id text,
  created_at timestamptz default now()
);

create table if not exists public.org_members (
  org_id uuid references public.buyer_orgs (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  role text check (role in ('owner','manager','viewer')) default 'manager',
  created_at timestamptz default now(),
  primary key (org_id, user_id)
);

create table if not exists public.briefs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.buyer_orgs (id),
  title text not null,
  objective text,
  platform text check (platform in ('tiktok','reels','fb')),
  asset_types jsonb,
  acceptance jsonb,
  payout_vnd int not null,
  deadline_at timestamptz,
  rank_gate int default 0,
  status text check (status in ('open','review','approved','paid','expired')) default 'open',
  created_by uuid references public.profiles (id),
  created_at timestamptz default now()
);

create table if not exists public.brief_tags (
  brief_id uuid references public.briefs (id) on delete cascade,
  tag text not null,
  created_at timestamptz default now(),
  primary key (brief_id, tag)
);

create table if not exists public.brief_matches (
  brief_id uuid references public.briefs (id) on delete cascade,
  creator_id uuid references public.profiles (id) on delete cascade,
  score numeric,
  generated_at timestamptz default now(),
  primary key (brief_id, creator_id)
);

create table if not exists public.brief_claims (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id) on delete cascade,
  creator_id uuid references public.profiles (id) on delete cascade,
  status text check (status in ('claimed','submitted','released')) default 'claimed',
  claimed_at timestamptz default now(),
  released_at timestamptz
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id) on delete cascade,
  creator_id uuid references public.profiles (id) on delete cascade,
  template_id uuid,
  payload jsonb,
  opt_score int,
  status text check (status in ('draft','submitted','approved','rejected','revisions')) default 'draft',
  submitted_at timestamptz,
  approved_at timestamptz,
  review_note text,
  created_at timestamptz default now()
);

create table if not exists public.submission_assets (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.submissions (id) on delete cascade,
  storage_path text not null,
  kind text check (kind in ('video','image','script')),
  width int,
  height int,
  duration numeric,
  license jsonb,
  created_at timestamptz default now()
);

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id) on delete cascade,
  rater_id uuid references public.profiles (id) on delete cascade,
  ratee_id uuid references public.profiles (id) on delete cascade,
  stars int check (stars between 1 and 5),
  comment text,
  created_at timestamptz default now()
);

create table if not exists public.rank_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  kind text check (kind in ('approval','on_time','high_rating','bonus')),
  points int not null,
  created_at timestamptz default now()
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  title text not null,
  kind text check (kind in ('script','canva','notion','preset')),
  preview_url text,
  price_vnd int,
  license jsonb,
  status text check (status in ('draft','published','retired')) default 'draft',
  created_at timestamptz default now()
);

create table if not exists public.template_sales (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.templates (id) on delete cascade,
  buyer_id uuid references public.profiles (id) on delete set null,
  submission_id uuid references public.submissions (id),
  amount_vnd int not null,
  created_at timestamptz default now()
);

create table if not exists public.royalty_ledger (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.templates (id) on delete cascade,
  owner_id uuid references public.profiles (id) on delete cascade,
  source_submission_id uuid references public.submissions (id),
  amount_vnd int not null,
  status text check (status in ('pending','settled')) default 'pending',
  created_at timestamptz default now()
);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.submissions (id),
  payee_id uuid references public.profiles (id),
  amount_vnd int not null,
  provider text check (provider in ('bank','wallet')),
  dest_ref text,
  status text check (status in ('pending','processing','sent','failed')) default 'pending',
  provider_ref text,
  created_at timestamptz default now(),
  sent_at timestamptz
);

create table if not exists public.wallet_tx (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  type text check (type in ('credit','debit')),
  amount_vnd int not null,
  ref_table text,
  ref_id uuid,
  created_at timestamptz default now()
);

create table if not exists public.disputes (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id),
  submission_id uuid references public.submissions (id),
  raised_by uuid references public.profiles (id),
  reason text not null,
  status text check (status in ('open','investigating','resolved','dismissed')) default 'open',
  created_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references public.briefs (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);

create table if not exists public.trend_insights (
  id uuid primary key default gen_random_uuid(),
  platform text,
  topic text not null,
  score numeric,
  data jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_briefs_org on public.briefs (org_id);
create index if not exists idx_briefs_status on public.briefs (status);
create index if not exists idx_brief_claims_creator on public.brief_claims (creator_id);
create index if not exists idx_submissions_creator on public.submissions (creator_id);
create index if not exists idx_ratings_ratee on public.ratings (ratee_id);
create index if not exists idx_templates_owner on public.templates (owner_id);
create index if not exists idx_payouts_payee on public.payouts (payee_id);
