# 13) Risks & Mitigations
- **Payout failures:** provider timeout → retry w/ backoff; manual reconcile view.  
- **Fraud/abuse:** rank gates, dispute flow, anomaly heuristics (late submissions, asset reuse).  
- **AI cost spikes:** set per‑user/day quotas; cache optimization hints; batch trend jobs.  
- **Storage bloat:** lifecycle policies; move old originals to cold storage.  
- **RLS gaps:** policy tests; read‑as‑user integration tests.

---
