# 2) High‑Level System Overview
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
