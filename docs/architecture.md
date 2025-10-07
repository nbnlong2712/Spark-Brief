# SparkBrief — Full‑Stack Architecture (Supabase‑First)

**Version:** v0.1 (Draft)  
**Date:** 2025-10-07  
**Owner:** Architect (Winston)  
**Scope:** Minimal, pragmatic architecture with **Supabase** as the managed backend (Auth, Postgres, Storage, Edge Functions, Realtime). Frontend kept simple and fast.

---

## 1) Goals & Constraints
- **Keep it simple:** Single web app (Next.js) + Supabase managed backend. No microservices for MVP.  
- **Speed‑to‑earn:** Optimize flows that move creators from sign‑up → first payout.  
- **Low‑ops:** Use Supabase features (Auth, RLS, Functions, Storage, Realtime, cron) to minimize infra.  
- **Trust & Safety:** Clear ownership via RLS; auditable payouts/royalties.  
- **Cost control:** AI calls behind Edge Functions with budget guards; cache trend intel.  
- **Regional reality:** Vietnam launch; local payout providers integrated via Edge Functions.

---

## 2) High‑Level System Overview
**Frontend (App):** Next.js + React + Tailwind/shadcn UI → Supabase JS client for Auth/DB/Storage.

**Backend (Managed via Supabase):**
- **Postgres** with **Row Level Security (RLS)**
- **Auth** (email OTP / social) + JWT → **role‑based policies**
- **Storage** buckets for assets (UGC, thumbnails, template files)
- **Edge Functions** for protected server logic (payouts, royalties, optimization, rank updates)
- **Realtime** for inbox/chat, notifications, live status chips
- **Cron/Schedules** for Trend Analyzer jobs and clean‑ups

**External Integrations:**
- **AI Services**: LLM (script/optimization); Image Gen (text‑to‑visual)
- **Payout Provider(s)**: bank transfer/e‑wallet via HTTPS API (webhooks back to Edge Function)
- **Email/Push**: transactional email + push vendor
- **Analytics/Telemetry**: client events → Postgres events table; error tracking via SaaS

**Deployment:** Next.js on Vercel (or similar); Supabase for backend. Separate projects: `dev`, `staging`, `prod`.

---

## 3) Key User Flows (MVP) → Components
1) **Creator: Claim → Create → Submit → Approve → Payout → Portfolio**  
   UI: Briefs List, Brief Detail, Editor (split‑pane), Optimization Check, Submission, Payout Status.  
   Backend: `brief_claims`, `submissions`, `payouts`, Edge Fn `initiate_payout`, RLS ensures visibility.

2) **Buyer: Post → Match → Review → Approve/Revise → Pay → Rate**  
   UI: Post Brief, My Briefs, Submissions Review.  
   Backend: `briefs`, `brief_matches`, `ratings`, Edge Fn `approve_submission` (atomic approve+payout intent).

3) **Template Royalty:** template used in submission → royalty ledger entry.  
   Backend: trigger on `submissions.template_id` insert → upsert `royalty_ledger` rows.

4) **Trend Analyzer:** scheduled Edge Fn pulls platform signals → stores `trend_insights` → links to eligible briefs.

---

## 4) Data Model (Core Tables)
> Minimal set for MVP; can extend later. PKs are `uuid` unless noted. Timestamps are `timestamptz` with defaults.

### 4.1 Identity & Profiles
- **auth.users** (Supabase managed)  
- **profiles**: `id (uuid pk=auth.uid)`, `role (creator|buyer|both|admin)`, `display_name`, `avatar_url`, `rank_level int`, `trust_score numeric`, `kyc_level int`, `created_at`
- **buyer_orgs**: `id`, `owner_id`, `name`, `tax_id?`, `created_at`
- **org_members**: `org_id`, `user_id`, `role`, `created_at`

### 4.2 Briefs & Matching
- **briefs**: `id`, `org_id`, `title`, `objective`, `platform (tiktok|reels|fb)`, `asset_types jsonb`, `acceptance jsonb`, `payout_vnd int`, `deadline_at`, `rank_gate int`, `status (open|review|approved|paid|expired)`, `created_by`, `created_at`
- **brief_tags**: `brief_id`, `tag`
- **brief_matches** (optional cache): `brief_id`, `creator_id`, `score numeric`, `generated_at`
- **brief_claims**: `id`, `brief_id`, `creator_id`, `status (claimed|submitted|released)`, `claimed_at`, `released_at`

### 4.3 Submissions & Assets
- **submissions**: `id`, `brief_id`, `creator_id`, `template_id?`, `payload jsonb` (metadata, links), `opt_score int`, `status (draft|submitted|approved|rejected|revisions)`, `submitted_at`, `approved_at`, `review_note`
- **submission_assets**: `id`, `submission_id`, `storage_path`, `kind (video|image|script)`, `width`, `height`, `duration?`, `license jsonb`

### 4.4 Ratings, Portfolio, Rank
- **ratings**: `id`, `brief_id`, `rater_id`, `ratee_id`, `stars int`, `comment`, `created_at`
- **portfolio_items** (view): selects approved assets where buyer/creator visibility permits
- **rank_events**: `id`, `user_id`, `kind (approval|on_time|high_rating)`, `points int`, `created_at`

### 4.5 Templates & Royalties
- **templates**: `id`, `owner_id`, `title`, `kind (script|canva|notion|preset)`, `preview_url`, `price_vnd int?`, `license jsonb`, `status`
- **template_sales**: `id`, `template_id`, `buyer_id`, `submission_id?`, `amount_vnd`, `created_at`
- **royalty_ledger**: `id`, `template_id`, `owner_id`, `source_submission_id`, `amount_vnd`, `status (pending|settled)`, `created_at`

### 4.6 Money & Compliance
- **payouts**: `id`, `submission_id`, `payee_id`, `amount_vnd`, `provider (bank|wallet)`, `dest_ref`, `status (pending|processing|sent|failed)`, `provider_ref`, `created_at`, `sent_at`
- **wallet_tx** (optional): `id`, `user_id`, `type (credit|debit)`, `amount_vnd`, `ref_table`, `ref_id`, `created_at`
- **disputes**: `id`, `brief_id`, `submission_id`, `raised_by`, `reason`, `status`, `created_at`
- **messages**: `id`, `brief_id`, `sender_id`, `body`, `created_at`
- **trend_insights**: `id`, `platform`, `topic`, `score`, `data jsonb`, `created_at`

---

## 5) Row Level Security (RLS) — Examples
Enable RLS on all app tables. Create roles via Postgres policies; use `auth.uid()` in policies.

**profiles:** users can `select/update` only their row; public can `select` limited fields.

**briefs:**
```sql
create policy briefs_public_read on briefs for select
using ( status in ('open','review','approved') );
create policy briefs_buyer_manage on briefs for all
using ( auth.uid() = created_by );
```

**brief_claims:** only creator can insert claim when: brief is open, rank ≥ gate, and no existing active claim.
```sql
create or replace function can_claim_brief(bid uuid) returns boolean as $$
  select exists(
    select 1 from briefs b
    join profiles p on p.id = auth.uid()
    where b.id = bid and b.status = 'open' and coalesce(p.rank_level,0) >= b.rank_gate
  ) and not exists(
    select 1 from brief_claims c where c.brief_id = bid and c.creator_id = auth.uid() and c.status <> 'released'
  );
$$ language sql stable;

create policy claim_insert on brief_claims for insert
with check ( can_claim_brief(brief_id) );
```

**submissions:** creator who has an active claim can insert/update until submitted; buyer can read for their brief; only buyer can set `approved`.

**payouts:** only created/updated by Edge Function with service role; users can `select` own payouts.

**storage:** use separate buckets (`ugc`, `templates`, `previews`); signed URLs; attach `license` metadata; validate paths in Edge Functions.

---

## 6) Edge Functions (Server Logic)
- `claim_brief(bid)` — optional RPC wrapper around insert for analytics/validation side‑effects.  
- `submit_work(submission_id)` — validate checklist; freeze assets; compute optimization score; move to `submitted`.  
- `approve_submission(submission_id)` — transactional: mark approved → create payout row → emit rating prompts → append rank events.
- `initiate_payout(payout_id)` — call provider API with idempotency key; update status; handle retries; webhook handler updates `provider_ref` and final status.
- `record_template_royalty(submission_id)` — compute royalty and insert ledger rows.
- `trend_refresh()` (scheduled) — fetch signals; update `trend_insights`.

> All functions run with **service role** and enforce business rules beyond RLS; expose them via HTTPS with JWT validation.

---

## 7) Frontend Architecture (App)
- **Framework:** Next.js (SSR/ISR where SEO matters; client routes for app area).  
- **State:** React Query for server cache; simple local store for UI.  
- **Auth:** Supabase Auth UI kit for OTP/social; session in client; server actions verify JWT.  
- **Uploads:** direct to Supabase Storage via signed URLs; progress; retry.  
- **Editor:** split‑pane; Optimization panel pulls from Edge Function; autosave drafts to `submissions` with status `draft`.  
- **Realtime:** Supabase Realtime channels for brief threads and payouts status chips.  
- **Accessibility/Perf:** WCAG AA; P95 ≤ 2.5s on 4G; lazy load heavy components; image/video transforms via CDN.

---

## 8) API Surface (Simplified)
**Public (client) via Supabase:**
- Read: `briefs` (open), `trend_insights`, `templates` (approved)  
- Mutations: claim brief (insert `brief_claims`), create/update `submissions` (draft), messages

**Private (Edge Functions):**
- `POST /fn/submit_work` `{ submission_id }`  
- `POST /fn/approve_submission` `{ submission_id }`  
- `POST /fn/initiate_payout` `{ payout_id }`  
- Webhook: `/fn/payout_webhook` provider→Edge

---

## 9) Observability & Data
- **App analytics:** `events` table (`name`, `user_id`, `context jsonb`, `ts`); nightly aggregation views.  
- **Logs:** Supabase + Vercel logs; forward errors to Sentry‑like service.  
- **Metrics:** count of posted/claimed/submitted/approved briefs; payout latency; acceptance rate; rank level ups.

---

## 10) Security & Compliance
- **RLS everywhere;** no table without policy.  
- **Least privilege** service keys; idempotent payouts; audit trails (`payouts`, `royalty_ledger`).  
- **Content rights:** `license` metadata on assets; explicit checkbox on submit; takedown endpoint.  
- **PII:** minimal; encrypt at rest (Supabase) + TLS; purge schedules for old raw assets.

---

## 11) Performance Budgets & SLOs (MVP)
- Page P95 ≤ 2.5s (4G), Editor optimization check ≤ 8s, Edge Fn p95 ≤ 1.5s.  
- Realtime updates under 2s for payout/status changes.  
- DB: key queries under 50ms p95; indexes on `briefs(status, deadline_at)`, `brief_claims(creator_id, status)`, `submissions(brief_id,status)`.

---

## 12) Deployment & Environments
- **Envs:** `dev` → `staging` → `prod`.  
- **DB migrations:** SQL files via Supabase CLI.  
- **Secrets:** Supabase Config + Vercel Env.  
- **CD:** Vercel preview branches; Edge Functions CI via GitHub Actions.

---

## 13) Risks & Mitigations
- **Payout failures:** provider timeout → retry w/ backoff; manual reconcile view.  
- **Fraud/abuse:** rank gates, dispute flow, anomaly heuristics (late submissions, asset reuse).  
- **AI cost spikes:** set per‑user/day quotas; cache optimization hints; batch trend jobs.  
- **Storage bloat:** lifecycle policies; move old originals to cold storage.  
- **RLS gaps:** policy tests; read‑as‑user integration tests.

---

## 14) Initial SQL (Starter Snippets)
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

## 15) Open Questions
1) Exact payout provider(s) and webhook spec?  
2) Rank formula and thresholds per brief tier?  
3) Royalty percentage and settlement cadence?  
4) Which AI providers for optimization/image gen (budget caps)?  
5) Storage lifecycle (durations per asset type)?

