# 10) Security & Compliance
- **RLS everywhere;** no table without policy.  
- **Least privilege** service keys; idempotent payouts; audit trails (`payouts`, `royalty_ledger`).  
- **Content rights:** `license` metadata on assets; explicit checkbox on submit; takedown endpoint.  
- **PII:** minimal; encrypt at rest (Supabase) + TLS; purge schedules for old raw assets.

---
