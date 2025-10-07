# 6) Edge Functions (Server Logic)
- `claim_brief(bid)` — optional RPC wrapper around insert for analytics/validation side‑effects.  
- `submit_work(submission_id)` — validate checklist; freeze assets; compute optimization score; move to `submitted`.  
- `approve_submission(submission_id)` — transactional: mark approved → create payout row → emit rating prompts → append rank events.
- `initiate_payout(payout_id)` — call provider API with idempotency key; update status; handle retries; webhook handler updates `provider_ref` and final status.
- `record_template_royalty(submission_id)` — compute royalty and insert ledger rows.
- `trend_refresh()` (scheduled) — fetch signals; update `trend_insights`.

> All functions run with **service role** and enforce business rules beyond RLS; expose them via HTTPS with JWT validation.

---
