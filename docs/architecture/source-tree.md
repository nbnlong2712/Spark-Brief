# SparkBrief — Source Tree (Proposed)

**Goal:** Lightweight source structure for the **Next.js + Supabase** MVP (Auth, Postgres, Storage, Edge Functions, Realtime). Optimized for “speed‑to‑earn”, easy to extend, safe with RLS.

---

## 1) Proposed Directory Tree
```text
sparkbrief/
├─ app/                                  # Next.js App Router (SSR/ISR + client routes)
│  ├─ (public)/                          # Landing/marketing pages, no auth required
│  │  └─ page.tsx
│  ├─ (creator)/                         # Creator area
│  │  ├─ briefs/                         # List & filters
│  │  │  ├─ page.tsx
│  │  │  └─ [id]/page.tsx                # Brief Detail
│  │  ├─ create/
│  │  │  ├─ templates/page.tsx          # Template library
│  │  │  └─ editor/[briefId]/page.tsx   # Editor (split‑pane)
│  │  ├─ portfolio/[username]/page.tsx
│  │  ├─ earnings/page.tsx               # Balance & payouts
│  │  ├─ inbox/page.tsx                  # Messages/Realtime
│  │  └─ profile/page.tsx                # Rank, KYC, settings
│  ├─ (buyer)/                           # Buyer/Org area
│  │  ├─ new-brief/page.tsx
│  │  ├─ briefs/[id]/page.tsx            # Manage a brief
│  │  └─ submissions/[id]/page.tsx       # Review/approve submission
│  ├─ api/                               # Route handlers (server‑only)
│  │  ├─ submit-work/route.ts            # Proxy → Edge Fn (if needed)
│  │  ├─ approve-submission/route.ts
│  │  └─ payout-webhook/route.ts         # Webhook from payout provider
│  ├─ layout.tsx
│  └─ page.tsx                           # Home: Daily Hot Briefs + Trends
├─ features/                             # Domain modules (UI + hooks + lib + types)
│  ├─ briefs/
│  │  ├─ components/BriefCard.tsx
│  │  ├─ hooks/useBriefs.ts
│  │  ├─ lib/queries.ts
│  │  └─ types.ts
│  ├─ editor/
│  │  ├─ components/OptimizationMeter.tsx
│  │  ├─ components/HookChips.tsx
│  │  ├─ hooks/useOptimization.ts
│  │  ├─ lib/submit.ts
│  │  └─ types.ts
│  ├─ payouts/
│  │  ├─ components/PayoutStatusChip.tsx
│  │  ├─ lib/payouts.ts
│  │  └─ types.ts
│  ├─ templates/
│  │  ├─ components/TemplateCard.tsx
│  │  ├─ lib/templates.ts
│  │  └─ types.ts
│  └─ trends/
│     ├─ components/TrendCard.tsx
│     └─ lib/trends.ts
├─ components/                           # UI library (wrappers around shadcn/ui)
│  ├─ ui/                                # Button, Input, Dialog, Tabs, Sheet, Toast...
│  ├─ layout/                            # AppShell, PageHeader, SplitPane
│  ├─ forms/                             # FormField, SelectField, PriceField
│  └─ icons/
├─ lib/
│  ├─ supabase/client.ts                 # Supabase client (browser)
│  ├─ supabase/server.ts                 # Supabase server client (route handlers)
│  ├─ rls/                               # Helpers mirroring RLS checks
│  ├─ auth.ts                            # Session helpers
│  ├─ analytics.ts                       # Event log → DB
│  ├─ i18n/                              # vi‑VN default
│  └─ config.ts
├─ hooks/
│  ├─ useAuth.ts
│  ├─ useToast.ts
│  └─ useRealtimeChannel.ts
├─ styles/
│  ├─ globals.css
│  └─ theme.css
├─ public/
│  └─ ...
├─ supabase/
│  ├─ functions/                         # Edge Functions (service role)
│  │  ├─ approve_submission/index.ts
│  │  ├─ initiate_payout/index.ts
│  │  ├─ payout_webhook/index.ts
│  │  ├─ record_template_royalty/index.ts
│  │  └─ trend_refresh/index.ts
│  └─ migrations/                        # SQL migrations via Supabase CLI
│     ├─ 0001_init.sql
│     └─ ...
├─ db/
│  ├─ schema.sql                         # Combined schema snapshot
│  └─ seed.sql
├─ tests/
│  ├─ e2e/                               # Playwright
│  ├─ integration/                       # RLS & Edge Functions
│  └─ unit/
├─ .env.example
├─ next.config.js
├─ package.json
├─ tsconfig.json
└─ README.md
```

---

## 2) Conventions & Constraints
- **TypeScript strict**; domain‑first modules in `features/*` (UI + hooks + lib + types together).
- **React Query** for server cache; every fetch declares scope (creator/buyer) and policy awareness.
- **Route groups** `(public)`, `(creator)`, `(buyer)` to separate layouts/guards.
- **Uploads** directly to Supabase Storage (signed URL); attach license metadata.
- **Realtime:** channels per `brief_id` (inbox) and `payout_id` (status chips).
- **i18n:** vi‑VN default; keep strings in dedicated files.

---

## 3) Dependency Boundaries
- `app/*` only coordinates views and navigation; **no business logic**.
- Business logic lives in `features/<domain>/lib/*` and its hooks.
- DB interactions via Supabase JS client or Edge Functions; **never** write SQL in components.
- `app/api/*` route handlers only when server‑only is required (webhooks, sensitive ops); prefer Edge Functions for business rules.

---

## 4) States, Errors & Skeletons
- Each page uses **loading.tsx** and **error.tsx** where applicable.
- List components (Briefs, Templates) include SkeletonCard variants.
- Unified error UX: concise toast + retry; Editor auto‑saves drafts.

---

## 5) Code Standards & Testing
- **ESLint + Prettier**; commit hooks with lint‑staged.
- **Testing:**
  - Unit: logic in `features/*/lib/*.ts`.
  - Integration: RLS correctness (read/write as specific user) + Edge Functions.
  - E2E: Creator journey “claim → submit → approve → payout”.

---

## 6) ENV & Secrets (example .env.example)
```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
PAYOUT_PROVIDER_API_KEY=
PUSH_EMAIL_API_KEY=
IMAGE_GEN_API_KEY=
```

---

## 7) Suggested Scripts (package.json)
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "supabase:gen": "supabase gen types typescript --project-id $PROJECT_ID --schema public > db/schema.ts",
    "migrate": "supabase db push",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

---

## 8) Initial File Creation Path
1) Initialize Next.js + Tailwind + shadcn/ui.
2) Add `lib/supabase/*` and configure a session Provider.
3) Scaffold `app/(creator)/*`, `app/(buyer)/*`, and Home.
4) Add domain modules: `features/briefs`, `features/editor`, `features/payouts`.
5) Wire up core Edge Functions: approve, initiate_payout, webhook.
6) Create migration 0001 (profiles, briefs, brief_claims, submissions, payouts…).

---

## 9) Additional Notes
- Consolidate **design tokens** in `styles/theme.css` to keep UI consistent.
- For heavy media: enable Supabase CDN/transforms or proxy through Next Image.
- Avoid over‑engineering: no microservices or message brokers for MVP.

