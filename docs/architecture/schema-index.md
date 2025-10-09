# Schema Index  SparkBrief MVP

> The single source of truth for the SparkBrief database schema.  
> **All schema changes must be updated here.**  

---

## Table: profiles
- **Description:** User profiles linked to Supabase auth users
- **Primary Key:** id (uuid)
- **Columns:**
  - id  references `auth.users.id` (on delete cascade)
  - role (text, default 'creator', check: 'creator' | 'buyer' | 'both' | 'admin')
  - display_name (text)
  - avatar_url (text)
  - rank_level (int, default 0)
  - trust_score (numeric, default 0)
  - kyc_level (int, default 0)
  - created_at (timestamptz, default now())
- **Indexes:** 
- **Owner:** Core Platform

---

## Table: buyer_orgs
- **Description:** Organizations registered by buyers
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - owner_id  references `profiles.id` (on delete set null)
  - name (text, not null)
  - tax_id (text)
  - created_at (timestamptz, default now())
- **Indexes:** 
- **Owner:** Squad Buyer

---

## Table: org_members
- **Description:** Membership relation between users and buyer organizations
- **Primary Key:** (org_id, user_id)
- **Columns:**
  - org_id  references `buyer_orgs.id` (on delete cascade)
  - user_id  references `profiles.id` (on delete cascade)
  - role (text, default 'manager', check: 'owner' | 'manager' | 'viewer')
  - created_at (timestamptz, default now())
- **Indexes:** 
- **Owner:** Squad Buyer

---

## Table: briefs
- **Description:** Campaign briefs created by buyers
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - org_id  references `buyer_orgs.id`
  - title (text, not null)
  - objective (text)
  - platform (text, check: 'tiktok' | 'reels' | 'fb')
  - asset_types (jsonb)
  - acceptance (jsonb)
  - payout_vnd (int, not null)
  - deadline_at (timestamptz)
  - rank_gate (int, default 0)
  - status (text, default 'open', check: 'open' | 'review' | 'approved' | 'paid' | 'expired')
  - created_by  references `profiles.id`
  - created_at (timestamptz, default now())
- **Indexes:**
  - idx_briefs_org (org_id)
  - idx_briefs_status (status)
- **Owner:** Squad Buyer

---

## Table: brief_tags
- **Description:** Tags assigned to briefs
- **Primary Key:** (brief_id, tag)
- **Columns:**
  - brief_id  references `briefs.id` (on delete cascade)
  - tag (text, not null)
  - created_at (timestamptz, default now())
- **Owner:** Squad Buyer

---

## Table: brief_matches
- **Description:** System-generated match scores between briefs and creators
- **Primary Key:** (brief_id, creator_id)
- **Columns:**
  - brief_id  references `briefs.id` (on delete cascade)
  - creator_id  references `profiles.id` (on delete cascade)
  - score (numeric)
  - generated_at (timestamptz, default now())

---

## Table: brief_claims
- **Description:** Claims made by creators to participate in briefs
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - brief_id  references `briefs.id` (on delete cascade)
  - creator_id  references `profiles.id` (on delete cascade)
  - status (text, default 'claimed', check: 'claimed' | 'submitted' | 'released')
  - claimed_at (timestamptz, default now())
  - released_at (timestamptz)
- **Indexes:** idx_brief_claims_creator (creator_id)

---

## Table: submissions
- **Description:** Creator submissions responding to briefs
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - brief_id  references `briefs.id` (on delete cascade)
  - creator_id  references `profiles.id` (on delete cascade)
  - template_id (uuid)
  - payload (jsonb)
  - opt_score (int)
  - status (text, default 'draft', check: 'draft' | 'submitted' | 'approved' | 'rejected' | 'revisions')
  - submitted_at (timestamptz)
  - approved_at (timestamptz)
  - review_note (text)
  - created_at (timestamptz, default now())
- **Indexes:** idx_submissions_creator (creator_id)

---

## Table: submission_assets
- **Description:** Assets linked to a submission
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - submission_id  references `submissions.id` (on delete cascade)
  - storage_path (text, not null)
  - kind (text, check: 'video' | 'image' | 'script')
  - width (int)
  - height (int)
  - duration (numeric)
  - license (jsonb)
  - created_at (timestamptz, default now())

---

## Table: ratings
- **Description:** Ratings between users for briefs
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - brief_id  references `briefs.id` (on delete cascade)
  - rater_id  references `profiles.id` (on delete cascade)
  - ratee_id  references `profiles.id` (on delete cascade)
  - stars (int, check between 15)
  - comment (text)
  - created_at (timestamptz, default now())
- **Indexes:** idx_ratings_ratee (ratee_id)

---

## Table: rank_events
- **Description:** Rank progression events for creators
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - user_id references `profiles.id` (on delete cascade)
  - kind (text, check: 'approval' | 'on_time' | 'high_rating' | 'bonus')
  - points (int, not null)
  - created_at (timestamptz, default now())

---

## Table: trend_insights
- **Description:** Daily AI-generated trend insights surfaced to creators
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - platform (text)
  - topic (text, not null)
  - score (numeric)
  - data (jsonb) - source payload (tags, industry, publishedAt, etc.)
  - trend_date (date, default current_date)
  - category (text, e.g., 'video' | 'image' | 'text' | 'audio' | 'live' | 'ai-tool' | 'general')
  - summary (text)
  - source_url (text)
  - content_type (text)
  - importance (numeric)
  - created_at (timestamptz, default now())
- **Indexes:**
  - idx_trend_insights_date (trend_date desc)
  - idx_trend_insights_category (category)
- **Owner:** Squad Discovery

---

## Table: templates
- **Description:** Creative templates for reuse
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - owner_id  references `profiles.id` (on delete set null)
  - title (text, not null)
  - kind (text, check: 'script' | 'canva' | 'notion' | 'preset')
  - preview_url (text)
  - price_vnd (int)
  - license (jsonb)
  - status (text, default 'draft', check: 'draft' | 'published' | 'retired')
  - created_at (timestamptz, default now())
- **Indexes:** idx_templates_owner (owner_id)

---

## Table: template_sales
- **Description:** Records of template purchases
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - template_id  references `templates.id` (on delete cascade)
  - buyer_id  references `profiles.id` (on delete set null)
  - submission_id  references `submissions.id`
  - amount_vnd (int, not null)
  - created_at (timestamptz, default now())

---

## Table: royalty_ledger
- **Description:** Royalties due to template owners
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - template_id  references `templates.id` (on delete cascade)
  - owner_id  references `profiles.id` (on delete cascade)
  - source_submission_id  references `submissions.id`
  - amount_vnd (int, not null)
  - status (text, default 'pending', check: 'pending' | 'settled')
  - created_at (timestamptz, default now())

---

## Table: payouts
- **Description:** Payments to creators
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - submission_id  references `submissions.id`
  - payee_id  references `profiles.id`
  - amount_vnd (int, not null)
  - provider (text, check: 'bank' | 'wallet')
  - dest_ref (text)
  - status (text, default 'pending', check: 'pending' | 'processing' | 'sent' | 'failed')
  - provider_ref (text)
  - created_at (timestamptz, default now())
  - sent_at (timestamptz)
- **Indexes:** idx_payouts_payee (payee_id)

---

## Table: wallet_tx
- **Description:** Internal wallet transaction log
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - user_id  references `profiles.id` (on delete cascade)
  - type (text, check: 'credit' | 'debit')
  - amount_vnd (int, not null)
  - ref_table (text)
  - ref_id (uuid)
  - created_at (timestamptz, default now())

---

## Table: disputes
- **Description:** Dispute records for briefs or submissions
- **Primary Key:** id (uuid)
- **Columns:**
  - id (uuid, default gen_random_uuid())
  - brief_id  references `briefs.id`
  - submission_id  references `submissions.id`
  - raised_by  references `profiles.id`
  - reason (text, not null)
  - status (text, default 'open', check: 'open' | 'inv


