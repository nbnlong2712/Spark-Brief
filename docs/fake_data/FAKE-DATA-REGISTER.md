# Fake Data Registry

Generated: 2025-10-11  
Owner: Codex Assistant (project-wide note)

This document tracks all features currently running on mock users/data so we can replace them cleanly once live Supabase auth + content is connected. Update the list whenever you add/remove mock flows.

---

## Overview

| Feature / Area | Mock Source | Trigger / Entry Point | Notes |
| --- | --- | --- | --- |
| Creator brief discovery | `src/data/briefs/*` (video/image/text/audio seeds) | `/ (creator)/briefs` page via `fetchMockBriefs` | React Query is wired to mock data only; Supabase hooks still TODO. |
| AI trend explorer | `src/data/trends/index.ts` (`MOCK_TREND_DAYS`, `MOCK_TRENDS_BY_DATE`) | `/trends` page → `getCachedTrends` fallback path | Service attempts Supabase first, then mock map when DB/env keys unavailable. |
| Matchmaking service | `src/data/matching/mocks.ts` (`MOCK_CREATORS`, `MOCK_BRIEF_CANDIDATES`) | `/matches` page, refresh/feedback APIs on failure | `fetchMatchesForCreator` catches Supabase errors and returns mock creator/matches. |
| Brief details page | `src/data/briefs/details.ts` (`MOCK_BRIEF_DETAILS`) | `/ (creator)/briefs/[id]` page via `fetchBriefDetails` fallback path | Save/apply API routes reply with mock success when Supabase credentials are missing. |
| Supabase verification | `scripts/verify-supabase.mjs`, `/supabase-check` dev route | Manual executions while secrets missing | Requires real credentials; no mock, but callout kept here for awareness. |

---

## Current Mock Users

- `Linh Dao` (`MOCK_MATCH_CREATOR_ID = 00000000-0000-4000-8000-matchmock01`)  
  Used by the matchmaking feature and refresh/feedback APIs as the default creator until auth is online.

---

## How To Transition To Live Data

1. **Briefs**
   - Swap `fetchMockBriefs` calls for Supabase queries in `useBriefsQuery`.
   - Remove `src/data/briefs/*` once API returns stable payloads; keep them for tests if helpful.

2. **Trends**
   - Ensure Supabase `trend_insights` is populated daily (Edge Function / cron).
   - Maintain `MOCK_TRENDS_BY_DATE` only as a local dev fallback; remove when staging/prod validated.

3. **Matchmaking**
   - Seed `profiles` with `skill_tags` and `preferred_platforms`, populate `brief_matches` via `/api/internal/matching/refresh` scheduled job.
   - Drop or gate the mock creator constants once real auth injects `creatorId`.

4. **General**
   - Document any new mock sources in this file.
   - When replacing a mock, note the commit/date here for traceability.
   - If there is fake data, create a task: if there is fake data, take note after completing the story, create a file in the format @fake_data/FAKE_DATA_story_1_xx.md (xx corresponds to 01, 02, 03,...that is stories name), the content presentation follows the format and headings of the file @fake_data/FAKE-DATA-REGISTER.md

---

## Action Items

- [ ] Replace mocks with Supabase reads on staging.
- [ ] Remove or guard mock fallbacks behind feature flags once production data is stable.
- [ ] Update this registry after each change to mock coverage.

