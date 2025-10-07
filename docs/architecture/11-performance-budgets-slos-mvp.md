# 11) Performance Budgets & SLOs (MVP)
- Page P95 ≤ 2.5s (4G), Editor optimization check ≤ 8s, Edge Fn p95 ≤ 1.5s.  
- Realtime updates under 2s for payout/status changes.  
- DB: key queries under 50ms p95; indexes on `briefs(status, deadline_at)`, `brief_claims(creator_id, status)`, `submissions(brief_id,status)`.

---
