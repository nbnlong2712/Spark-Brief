# Fake Data Notes · Story F-DISC-04

Generated: 2025-10-11  
Story: `docs/stories/1.04-brief-details-page.md`

---

## Purpose

The brief details page currently relies on mock content because live Supabase data and authenticated users are not ready. This file records where the fake data lives so we can swap it once the backend is available.

---

## Mock Sources

| Area | File(s) | Notes |
| --- | --- | --- |
| Brief detail payloads | `src/data/briefs/details.ts` | Provides `MOCK_BRIEF_DETAILS` map used when Supabase queries fail or env vars are missing. |
| Save/Apply fallbacks | `/api/briefs/[id]/save`, `/api/briefs/[id]/apply` | Routes return `fromMock: true` responses when Supabase credentials aren’t configured, keeping the UI responsive. |

---

## Replacement Checklist

- [ ] Seed real data into `briefs`, `brief_examples`, `match_feedback`, and `brief_claims`.
- [ ] Confirm `fetchBriefDetails` succeeds against Supabase in staging.
- [ ] Remove or guard mock fallbacks once the live API is dependable.

