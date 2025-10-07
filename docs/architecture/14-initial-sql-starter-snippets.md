# 14) Initial SQL (Starter Snippets)
```sql
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('creator','buyer','both','admin')) default 'creator',
  display_name text,
  avatar_url text,
  rank_level int default 0,
  trust_score numeric default 0,
  kyc_level int default 0,
  created_at timestamptz default now()
);

create table if not exists briefs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references buyer_orgs(id),
  title text not null,
  objective text,
  platform text check (platform in ('tiktok','reels','fb')),
  asset_types jsonb,
  acceptance jsonb,
  payout_vnd int not null,
  deadline_at timestamptz,
  rank_gate int default 0,
  status text check (status in ('open','review','approved','paid','expired')) default 'open',
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table if not exists brief_claims (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references briefs(id) on delete cascade,
  creator_id uuid references profiles(id) on delete cascade,
  status text check (status in ('claimed','submitted','released')) default 'claimed',
  claimed_at timestamptz default now(),
  released_at timestamptz
);

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid references briefs(id) on delete cascade,
  creator_id uuid references profiles(id) on delete cascade,
  template_id uuid,
  payload jsonb,
  opt_score int,
  status text check (status in ('draft','submitted','approved','rejected','revisions')) default 'draft',
  submitted_at timestamptz,
  approved_at timestamptz,
  review_note text
);
```

---
