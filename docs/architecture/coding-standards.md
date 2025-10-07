# SparkBrief — Coding Standards (Next.js + Supabase)

> **Audience:** SparkBrief maintainers & contributors (humans and AI agents).  
> **Scope:** Next.js (App Router) + Tailwind + shadcn/ui + Framer Motion; data via **Supabase** (Auth, Postgres, Storage, Edge Functions, Realtime); TypeScript‑first; Vitest (unit/integration) + Playwright (E2E).  
> **Prime Directives:** *No duplication*, *one entity per file*, *RLS‑safe by default*, *idempotent changes*, *respect the repo topology*.

---

## 0) Do‑No‑Harm Rules (MUST)
1. **No duplicates / no re‑declaration**  
   - Before adding code, **search** the repo for an existing implementation; reuse/extend rather than copy.  
   - Never define the same exported identifier (component, hook, util, type, route) in more than one file.  
   - When updating, **modify in place** (preserve path/export name) unless an approved refactor requires otherwise.
2. **One entity per file**  
   - Exactly **one top‑level export** per file (component *or* hook *or* util *or* store *or* type group).  
   - Private helpers may live in the same file **only** if not exported and small.  
   - No “god” files or catch‑alls.
3. **Idempotent generation**  
   - Re‑running the same task must not generate new files if they already exist; updates must be deterministic.
4. **Lint & types are authoritative**  
   - ESLint and TypeScript must pass with **zero errors**. If ESLint and Prettier conflict, ESLint wins.

---

## 1) Repository Topology (Authoritative)
**Do not invent** new top‑level folders without an RFC. This is the canonical tree for the MVP:

```text
sparkbrief/
├─ app/
│  ├─ (public)/
│  │  └─ page.tsx
│  ├─ (creator)/
│  │  ├─ briefs/ (list)
│  │  │  ├─ page.tsx
│  │  │  └─ [id]/page.tsx (detail)
│  │  ├─ create/
│  │  │  ├─ templates/page.tsx
│  │  │  └─ editor/[briefId]/page.tsx
│  │  ├─ portfolio/[username]/page.tsx
│  │  ├─ earnings/page.tsx
│  │  ├─ inbox/page.tsx
│  │  └─ profile/page.tsx
│  ├─ (buyer)/
│  │  ├─ new-brief/page.tsx
│  │  ├─ briefs/[id]/page.tsx
│  │  └─ submissions/[id]/page.tsx
│  ├─ api/
│  │  ├─ submit-work/route.ts
│  │  ├─ approve-submission/route.ts
│  │  └─ payout-webhook/route.ts
│  ├─ layout.tsx
│  └─ page.tsx (Home: Hot Briefs + Trends)
├─ features/ (domain modules: UI + hooks + lib + types)
│  ├─ briefs/
│  ├─ editor/
│  ├─ payouts/
│  ├─ templates/
│  └─ trends/
├─ components/ (UI library; wrappers over shadcn/ui)
├─ lib/
│  ├─ supabase/client.ts (browser)
│  ├─ supabase/server.ts (server routes)
│  ├─ rls/ (mirrors of RLS checks)
│  ├─ auth.ts · analytics.ts · i18n/ · config.ts
├─ hooks/
├─ styles/ (globals.css, theme.css)
├─ public/
├─ supabase/
│  ├─ functions/ (Edge Functions)
│  └─ migrations/ (SQL via Supabase CLI)
├─ db/ (schema.sql, seed.sql)
├─ tests/ (unit, integration, e2e)
├─ .env.example · next.config.js · tsconfig.json · package.json · README.md
```

**Barrels:** one `index.ts` per folder is allowed **only for re‑exports** (no logic).  
**App boundaries:** `app/*` coordinates views/navigation; **no business logic**.

---

## 2) Language, Tooling & Config
- **TypeScript:** `"strict": true`; avoid `any` (justify if unavoidable).  
- **Next.js:** App Router, RSC‑first; client components must declare `"use client"`.  
- **Styling:** Tailwind; CSS Modules only for scoped overrides; design tokens in `styles/theme.css`.  
- **UI Kit:** shadcn/ui; **Motion:** Framer Motion (100–150ms micro‑interactions).  
- **Testing:** Vitest + @testing-library/react (unit/integration), Playwright (E2E).  
- **Lint/Format:** ESLint (Next core web vitals) + Prettier.

**Scripts (minimum):**
```jsonc
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

---

## 3) Naming & File Rules
- **One file = one exported entity.** File name mirrors exported name.  
  - Components: `PascalCase.tsx` (default export allowed; name must match file).  
  - Hooks/Utils: `camelCase.ts` with **named export** matching the file name.  
  - Types: `domain.types.ts` for a coherent group.  
- **Folder names:** `kebab-case` (except component folders matching component).  
- **Tests:** one test per entity (`*.test.ts(x)`), colocated or under `tests/unit`.

---

## 4) Imports & Module Boundaries
- Absolute imports via `@/` paths.  
- Import **only** from a feature’s public entry points; do **not** deep‑import private files of other features.  
- If a cycle appears, extract shared types/utils into `lib/`.

---

## 5) Rendering & Routes (SparkBrief)
- `(public)` routes: **SSR/ISR** as needed for marketing/SEO.  
- App interior `(creator)`/`(buyer)`: client‑heavy; keep server data ops in Server Actions or Edge Functions.  
- `app/api/*` is **minimal** (webhooks, proxies) — business rules live in **Edge Functions**.  
- Do **not** change SSR/ISR/Edge choices without an architecture note.

---

## 6) Data & Supabase
- **Postgres is the source of truth**. Enable **RLS on every table**.  
- **Storage:** separate buckets (`ugc`, `templates`, `previews`); signed URLs; attach `license` metadata.  
- **Access:** Client uses Supabase JS; privileged operations go through **Edge Functions** (service role), authenticated via JWT.  
- **RPC/Queries:** Typed helpers in `lib/*/lib/*.ts` or server actions; avoid raw SQL in components.  
- **Env contract:**
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
PAYOUT_PROVIDER_API_KEY
PUSH_EMAIL_API_KEY
IMAGE_GEN_API_KEY
```
- **Secrets:** never exposed in client components; server‑only modules guard service keys.

---

## 7) Styling, A11y & Motion
- Tailwind‑first; extract repeated classes to a `cx` helper.  
- Maintain visible focus rings; semantic HTML; correct ARIA roles/patterns (tabs, dialogs, meters).  
- Use `next/image` with proper sizes; lazy‑load heavy media; avoid gratuitous motion.

---

## 8) Testing Standards
- **Unit:** one per entity; pure logic in `features/*/lib/*.ts`.  
- **Integration:** verify RLS (read/write as user), Edge Functions behavior, webhook handling.  
- **E2E (Playwright):** critical journeys:  
  1) Creator: claim → create → submit → approve → payout.  
  2) Buyer: post brief → review → approve → rate.  
  3) Template royalty: use template → royalty ledger entry.  
- Prefer explicit assertions; keep snapshots minimal.

---

## 9) Performance & Quality Budgets
- Page P95 ≤ **2.5s** on 4G; Editor optimization check turnaround ≤ **8s**.  
- Home/landing SSR TTFB ≤ **500ms** (P50).  
- Filter/query interactions ≤ **300ms** when feasible.  
- Lighthouse: Perf ≥ **85**, A11y ≥ **90**.  
- Code‑split heavy features; prefetch brief detail on hover/in‑viewport.

---

## 10) Security, Rights & Compliance
- RLS everywhere; policy tests in CI.  
- Idempotent payouts with audit trails; **no privileged writes** from Edge routes — delegate to server handlers/Edge Functions.  
- License confirmations on submit; takedown/report entry points; minimal PII; TLS and at‑rest encryption (Supabase defaults).

---

## 11) Prohibited Patterns (Fail the PR)
- Creating a new component/hook/util when an equivalent exists.  
- Multiple unrelated exports in one file.  
- Duplicate symbol names across files.  
- Client component without explicit `"use client"`.  
- Deep‑importing private files from other features.  
- Privileged DB writes from client or public routes.

---

## 12) Agent/Human Execution Protocol (Step‑by‑Step)
1. **Discovery**: find the canonical file path or entity to modify.  
2. **Plan**: choose **one** target file path and export name.  
3. **Generate**: create exactly one exported entity; include only minimal private helpers.  
4. **Wire**: add/adjust imports where consumed; only re‑export from a barrel if needed.  
5. **Test**: add/modify exactly one test for the entity.  
6. **Validate**: run lint, typecheck, tests; verify idempotency.  
7. **Docs**: for public entities, add JSDoc and update feature docs/README if needed.

---

## 13) PR Checklist (Must Pass)
- [ ] No duplicates; reused/extended existing entities.  
- [ ] Exactly one exported entity per file.  
- [ ] Lint + typecheck + tests pass; no new warnings.  
- [ ] Rendering/runtime choices (SSR/ISR/Edge) respected.  
- [ ] Secrets not leaked to client; service keys are server‑only.  
- [ ] A11y & performance budgets met.  
- [ ] Barrel files contain **re‑exports only**.

---

## 14) Change Control
- Any deviation (new folders, multi‑entity files, runtime changes) requires an **Architecture Note** and approval.  
- Conventional commits (`feat:`, `fix:`, `refactor:`, `docs:`); small, focused PRs.

