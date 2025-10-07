# 8) API Surface (Simplified)
**Public (client) via Supabase:**
- Read: `briefs` (open), `trend_insights`, `templates` (approved)  
- Mutations: claim brief (insert `brief_claims`), create/update `submissions` (draft), messages

**Private (Edge Functions):**
- `POST /fn/submit_work` `{ submission_id }`  
- `POST /fn/approve_submission` `{ submission_id }`  
- `POST /fn/initiate_payout` `{ payout_id }`  
- Webhook: `/fn/payout_webhook` provider→Edge

---
