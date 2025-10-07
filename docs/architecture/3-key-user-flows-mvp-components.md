# 3) Key User Flows (MVP) → Components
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
