# 7) Frontend Architecture (App)
- **Framework:** Next.js (SSR/ISR where SEO matters; client routes for app area).  
- **State:** React Query for server cache; simple local store for UI.  
- **Auth:** Supabase Auth UI kit for OTP/social; session in client; server actions verify JWT.  
- **Uploads:** direct to Supabase Storage via signed URLs; progress; retry.  
- **Editor:** split‑pane; Optimization panel pulls from Edge Function; autosave drafts to `submissions` with status `draft`.  
- **Realtime:** Supabase Realtime channels for brief threads and payouts status chips.  
- **Accessibility/Perf:** WCAG AA; P95 ≤ 2.5s on 4G; lazy load heavy components; image/video transforms via CDN.

---
