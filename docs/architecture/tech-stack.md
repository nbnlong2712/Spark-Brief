# SparkBrief — Tech Stack (MVP)

> **Scope:** Only what the MVP requires. No extras.

## Frontend
- **Next.js (App Router)** + **React** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **Framer Motion** (micro‑interactions)
- **React Query** (server cache)

## Backend (Supabase)
- **Postgres** (source of truth) with **Row Level Security (RLS)**
- **Auth** (email OTP / social)
- **Storage** (signed URLs; license metadata)
- **Realtime** (inbox, payout status)
- **Edge Functions** (TypeScript on Deno) for: submit/approve, payouts, royalties, trend refresh

## AI (Product‑critical)
- **LLM** for script/optimization (provider **TBD**)
- **Image Generation** for Asset Creator (provider **TBD**)

## Testing
- **Vitest** (unit/integration) + **@testing-library/react**
- **Playwright** (E2E)

## Deployment & Environments
- **Vercel** (web app)
- **Supabase** (DB/Auth/Storage/Realtime/Functions)
- Environments: **dev**, **staging**, **prod**

## Tooling
- **ESLint** + **Prettier**
- **TypeScript strict**
