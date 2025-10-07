# 4) Data Model (Core Tables)
> Minimal set for MVP; can extend later. PKs are `uuid` unless noted. Timestamps are `timestamptz` with defaults.

## 4.1 Identity & Profiles
- **auth.users** (Supabase managed)  
- **profiles**: `id (uuid pk=auth.uid)`, `role (creator|buyer|both|admin)`, `display_name`, `avatar_url`, `rank_level int`, `trust_score numeric`, `kyc_level int`, `created_at`
- **buyer_orgs**: `id`, `owner_id`, `name`, `tax_id?`, `created_at`
- **org_members**: `org_id`, `user_id`, `role`, `created_at`

## 4.2 Briefs & Matching
- **briefs**: `id`, `org_id`, `title`, `objective`, `platform (tiktok|reels|fb)`, `asset_types jsonb`, `acceptance jsonb`, `payout_vnd int`, `deadline_at`, `rank_gate int`, `status (open|review|approved|paid|expired)`, `created_by`, `created_at`
- **brief_tags**: `brief_id`, `tag`
- **brief_matches** (optional cache): `brief_id`, `creator_id`, `score numeric`, `generated_at`
- **brief_claims**: `id`, `brief_id`, `creator_id`, `status (claimed|submitted|released)`, `claimed_at`, `released_at`

## 4.3 Submissions & Assets
- **submissions**: `id`, `brief_id`, `creator_id`, `template_id?`, `payload jsonb` (metadata, links), `opt_score int`, `status (draft|submitted|approved|rejected|revisions)`, `submitted_at`, `approved_at`, `review_note`
- **submission_assets**: `id`, `submission_id`, `storage_path`, `kind (video|image|script)`, `width`, `height`, `duration?`, `license jsonb`

## 4.4 Ratings, Portfolio, Rank
- **ratings**: `id`, `brief_id`, `rater_id`, `ratee_id`, `stars int`, `comment`, `created_at`
- **portfolio_items** (view): selects approved assets where buyer/creator visibility permits
- **rank_events**: `id`, `user_id`, `kind (approval|on_time|high_rating)`, `points int`, `created_at`

## 4.5 Templates & Royalties
- **templates**: `id`, `owner_id`, `title`, `kind (script|canva|notion|preset)`, `preview_url`, `price_vnd int?`, `license jsonb`, `status`
- **template_sales**: `id`, `template_id`, `buyer_id`, `submission_id?`, `amount_vnd`, `created_at`
- **royalty_ledger**: `id`, `template_id`, `owner_id`, `source_submission_id`, `amount_vnd`, `status (pending|settled)`, `created_at`

## 4.6 Money & Compliance
- **payouts**: `id`, `submission_id`, `payee_id`, `amount_vnd`, `provider (bank|wallet)`, `dest_ref`, `status (pending|processing|sent|failed)`, `provider_ref`, `created_at`, `sent_at`
- **wallet_tx** (optional): `id`, `user_id`, `type (credit|debit)`, `amount_vnd`, `ref_table`, `ref_id`, `created_at`
- **disputes**: `id`, `brief_id`, `submission_id`, `raised_by`, `reason`, `status`, `created_at`
- **messages**: `id`, `brief_id`, `sender_id`, `body`, `created_at`
- **trend_insights**: `id`, `platform`, `topic`, `score`, `data jsonb`, `created_at`

---
