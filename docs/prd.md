# SparkBrief — Product Requirements Document (PRD)

**Version:** v0.9 (Draft)  
**Date:** 2025-10-07  
**Owner:** PM (John)  
**Stakeholders:** Founders, Product, Design/UX, Engineering, Data, Finance, Legal/Policy, Creator Success, Partnerships

---

## 1) Executive Summary
SparkBrief is a marketplace that turns any social-savvy user into an *income-earning Micro‑Creator*. Instead of a generic “create content” tool, SparkBrief aligns creation with *market demand* via a Brief Marketplace, and then removes friction with an AI creation engine and instant monetization rails. The initial target market is Gen Z/Millennials (18–35) seeking flexible side income across social commerce platforms (e.g., TikTok Shop, Reels, Facebook). The MVP focuses on three pillars:

1. **Discovery** — Brief Marketplace: find, qualify, and claim paid briefs matched to a creator’s skills and success history.  
2. **Creation** — AI Spark Engine: produce high‑quality UGC using templates, optimization checks, and text‑to‑visual assets.  
3. **Monetization** — Trust & Financial System: portfolio, ratings, payouts/royalties, and progression via Creator Rank.

Business model: hybrid transaction fees (10–15%) + **SparkBrief PRO** subscription for premium templates, analytics, early‑access briefs, and advanced exports.

---

## 2) Problem, Vision, and Goals
### 2.1 Problem
Creators (especially aspiring micro‑creators) struggle to (a) find paid demand for their skills, (b) produce consistently acceptable deliverables, and (c) get paid quickly and credibly.

### 2.2 Vision
A demand‑driven marketplace where creators *choose a brief → generate content → get approved → get paid* in the shortest possible loop, while building a public portfolio and advancing in rank to unlock higher‑value briefs.

### 2.3 Goals (12‑month)
- **GMV:** ≥ 1.5B VND monthly within 12 months.  
- **Payer Coverage:** ≥ 200 active buyers/brands posting briefs monthly.  
- **Creator Success:** ≥ 35% of active creators earn ≥ 1M VND/month.  
- **Brief Acceptance Rate:** ≥ 55% (first‑pass).  
- **Time‑to‑Payout:** ≤ 24 hours from buyer approval (domestic rails).  
- **PRO Conversion:** ≥ 6% of monthly active creators.

---

## 3) Target Users & Psych Drivers
### 3.1 Primary Segment
- **Profile:** Gen Z/Millennials (18–35), social‑savvy, Vietnam first market, side‑hustle motivated.  
- **Motivations:** Financial accomplishment, visible progression (rank, badges), social recognition/proof.  
- **Core JTBD:** "Help me find and complete paid content briefs quickly so I can reliably earn extra income and build a credible creator profile."

### 3.2 Secondary Segment
- **SMBs/individual sellers/brands** needing cost‑effective UGC at speed aligned to platform trends.  
- **JTBD:** "Give me vetted creators and templates so I can get on‑brand, performant UGC with minimal iteration."

### 3.3 Psychological Loops
- **Trigger:** Push/email “High‑Value Brief posted”, weekly income recaps.  
- **Action:** Claim hot brief → use AI templates → submit.  
- **Variable Reward:** higher‑than‑avg brief values, rank ups, public 5‑star ratings.  
- **Investment:** growing portfolio, tuned templates, trust score, referrals.

---

## 4) Scope & Feature Set (MVP → Post‑MVP)

### 4.1 MVP (V1)
**Pillar A — Discovery: Brief Marketplace**
- **Daily Hot Briefs** (curated/urgent briefs list).  
- **Trend Analyzer (AI)** to surface trending UGC patterns and suggest brief opportunities.  
- **Creator Matchmaking** using Creator Rank, skills, and past approvals to recommend/auto‑match.  
- Basic filters (type: 15s TikTok video, lifestyle photo, script; payout range; deadline; buyer rating).  

**Pillar B — Creation: AI Spark Engine**
- **AI Template Library** (video scripts, shot lists, photo layouts, Canva/Notion templates) per platform.  
- **Content Optimization Check** (compliance vs brief, platform heuristics, hook suggestions, tone/style).  
- **Asset Creator (Text‑to‑Visual)** to generate licensable visuals for commercial use.  
- Draft autosave, versioning, and brief‑specific submission package builder.

**Pillar C — Monetization & Trust**
- **Creator Portfolio** (public), showing sold/approved UGC, ratings, cumulative earnings.  
- **Rating & Trust Score** (two‑sided, buyer↔creator).  
- **Direct Payout** via local rails (e.g., bank transfer, e‑wallet) post‑approval; **Royalty Tracking** for sold templates.  
- **Creator Rank** (levels gate access to higher‑value briefs).

**Cross‑cutting**
- Account & KYC (tiered, lightweight for MVP).  
- Notifications (push/email), in‑app messaging (buyer↔creator per brief).  
- Analytics & dashboards (basic).  
- Localization: vi‑VN (primary), en‑US (secondary).

### 4.2 Post‑MVP (V2+)
- **SparkBrief PRO**: premium template sets, early‑access briefs, 4K/HDR exports, advanced analytics.  
- **Challenges/Trends Hub** (weekly contests with exclusive brief rewards).  
- **Referral Program** with tutor‑like overrides (small royalty on first transactions of referred creators).  
- **Advanced Brief Workflow** (multi‑asset deliverables, staged approvals, revision budgets).  
- **Buyer Tools:** bulk brief upload, budget pacing, A/B asset performance tracking.

---

## 5) User Journeys (MVP)
1. **New Creator → First Earning**  
   Sign up → view Daily Hot Briefs → claim one → open AI Template → customize → run Optimization Check → submit → buyer approves → payout → portfolio updates → rank progress.

2. **Buyer → Fast UGC**  
   Create brief (requirements, references, payout, deadline) → recommended creators (auto & manual invite) → review submissions → approve/reject with reasons → payout on approval → rate creator.

3. **Template Creator → Royalty**  
   Upload/sell template → creators use template → royalty tracked on each approved deliverable.

---

## 6) Functional Requirements (selected)

### 6.1 Discovery
- F‑DISC‑01: List/Filter/Sort briefs by type, payout, deadline, buyer rating.  
- F‑DISC‑02: AI Trend Analyzer surfaces 10–20 trending patterns per day with links/examples.  
- F‑DISC‑03: Matchmaking service outputs Top‑N matches per creator with confidence score.  
- F‑DISC‑04: Brief details page with requirements, acceptance criteria, examples, licensing terms.

### 6.2 Creation
- F‑CREATE‑01: Template browser by platform/use case with preview.  
- F‑CREATE‑02: Optimization Check returns: (score 0–100), compliance flags, hook lines, and “fix‑it” suggestions.  
- F‑CREATE‑03: Text‑to‑Visual supports prompts, size/aspect presets, rights metadata.  
- F‑CREATE‑04: Submission package validates against required assets before send.

### 6.3 Monetization & Trust
- F‑MON‑01: Portfolio auto‑publishes approved assets with buyer rating (buyer may toggle visibility).  
- F‑MON‑02: Trust Score computed from on‑time rate, revision count, dispute history, buyer ratings.  
- F‑MON‑03: Payout initiation upon approval; status visible to both parties.  
- F‑MON‑04: Royalty ledger for template creators; monthly statements.

### 6.4 Accounts, Notifications, Admin
- F‑ACC‑01: Tiered KYC (Level 0: low limits; Level 1+: higher payouts).  
- F‑NOTIF‑01: Push/email for brief invites, approvals, payouts.  
- F‑ADMIN‑01: Brief moderation, dispute tooling, fraud heuristics, template review queue.

---

## 7) Non‑Functional Requirements (NFRs)
- **Performance:** P95 page load ≤ 2.5s on 4G; optimization check turnaround ≤ 8s.  
- **Reliability:** 99.5% monthly uptime (MVP), graceful degradation for AI features.  
- **Security & Privacy:** OAuth2/OIDC; encrypted at rest/in transit; role‑based access; minimal PII; content rights tracking.  
- **Compliance:** Local e‑money/AML where applicable; DMCA‑like takedown; commercial license confirmation on AI assets.  
- **Localization & Accessibility:** vi‑VN default; WCAG AA; RTL‑ready later.  
- **Observability:** metrics, structured logs, audit trails for payouts/royalties.

---

## 8) Monetization Model & Pricing (Initial)
- **Transaction Fee:** 10–15% on approved, paid briefs (tiered by buyer volume).  
- **SparkBrief PRO:** monthly/annual; includes premium templates, 4K/HDR export, early‑access briefs, advanced analytics.  
- **Template Marketplace:** rev‑share for template creators via royalty ledger.  
- **Potential Add‑Ons:** featured brief placement, bulk buyer tooling.

---

## 9) KPIs & Analytics
- **Acquisition:** new creators, new buyers; CAC/CPA per channel.  
- **Activation:** % creators who submit within 7 days; first‑earn time (median).  
- **Quality:** brief first‑pass acceptance rate; average review cycle time.  
- **Monetization:** GMV, take‑rate revenue, PRO conversion, ARPPU (buyer).  
- **Trust:** avg rating, dispute rate, on‑time delivery.  
- **Engagement:** weekly briefs viewed/claimed per creator; repeat buyer rate.

**Instrumentation Notes:** event schema for brief lifecycle (posted → matched → claimed → submitted → approved → paid), optimization check outputs, portfolio views, template marketplace conversions.

---

## 10) Acceptance Criteria (MVP readiness)
1. A new creator can register, claim a brief, use a template, pass optimization check, submit, get approved, and receive payout — end‑to‑end in ≤ 72 hours (typical case).  
2. Buyer can create a brief with clear acceptance criteria, review ≥ 3 submissions, approve one, and pay in‑app.  
3. Portfolio auto‑updates after approval; rating flows prompt both parties.  
4. Trend Analyzer returns daily recommendations with measurable click‑through to briefs.  
5. Payout rails functional for domestic transfers with status tracking.  
6. Basic admin tools live: moderation, dispute record, fraud flags.

---

## 11) Constraints & Assumptions
- Vietnam is the launch market; payment rails prioritize common domestic methods first.  
- Buyers post per‑brief budgets; installments/escrow for V2 if needed.  
- AI model usage is a mix of hosted and 3rd‑party APIs; cost guardrails per transaction.

---

## 12) Risks & Mitigations
- **Low Brief Supply:** pre‑seed buyer partnerships and incentives; PRO perk = early access to brand briefs.  
- **Quality Mismatch:** enforce brief templates + optimization check; rank‑gated access to premium briefs.  
- **Fraud/Abuse:** KYC tiers; anomaly detection; staged payouts; dispute tooling.  
- **IP/Licensing:** explicit license terms; AI‑asset provenance tags; takedown flow.  
- **Platform Policy Changes:** modular connectors; monitor platform compliance.

---

## 13) Release Plan
- **V1 (MVP, 12–16 weeks):** Core marketplace, AI templates, optimization check, payouts, portfolio, ratings, rank v1.  
- **V1.1:** Template marketplace + royalties; referral v1.  
- **V2:** PRO, challenges/trends hub, advanced buyer tools, staged approvals, analytics deep‑dive.

---

## 14) Open Questions
1. Exact fee tiers by buyer volume?  
2. Rank algorithm inputs/weights and transparency policy?  
3. KYC vendor shortlist and payout partners for launch?  
4. Minimum viable optimization heuristics per platform at MVP?  
5. What content categories are out‑of‑scope at launch (e.g., regulated verticals)?

---

## 15) Appendices
- **Glossary:** Brief, UGC, Trust Score, Creator Rank, PRO, Royalty.  
- **Entity Sketch (High‑Level):** User, CreatorProfile, BuyerOrg, Brief, Submission, Template, Rating, Payout, RoyaltyLedger.  
- **Sample Brief Template (MVP):** objectives, asset types, required shots, tone/brand guardrails, examples, acceptance criteria, payout & timing, license scope.

