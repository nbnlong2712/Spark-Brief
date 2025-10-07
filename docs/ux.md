# SparkBrief — Front-End Specification (UX)

**Version:** v0.1 (Draft)

**Date:** 2025-10-07

**Owner:** UX Expert (Sally)

**Based on:** SparkBrief PRD v0.9 and strategic brief

---

## 1) Product Summary & UX Principles
SparkBrief is a marketplace that aligns creator output with paid demand via a Brief Marketplace, an AI-powered creation engine, and instant monetization. UX prioritizes **speed-to-earn**, **clarity of acceptance criteria**, and **trust**.

**Guiding Principles**
- **Shortest Path to First Earning:** Minimize steps from sign-up → claim brief → submit → payout.
- **Demand-Led Creation:** Always expose brief context while creating.
- **Clarity & Confidence:** Explicit acceptance criteria + optimization score + fix‑it hints.
- **Progress & Recognition:** Rank, badges, and portfolio visibility embedded in core flows.
- **Trust by Design:** Ratings, Trust Score, licensing confirmations, payout transparency.

---

## 2) Personas & Primary Use Cases
**Personas**
- **Creator (Primary):** Social‑savvy, wants side income. Flows: discover/claim, create, submit, track, get paid, grow rank.
- **Buyer (Secondary):** SMB/brand needing on‑trend UGC. Flows: post briefs, review, approve, pay, rate.
- **Template Creator (Secondary):** Sells reusable templates; earns royalties.

**Use Cases (MVP)**
1. New creator earns within 72 hours.
2. Buyer posts a brief and approves one submission quickly.
3. Creator sells/uses templates; royalties tracked.

---

## 3) Information Architecture (IA)
**Global Navigation (Creator mode)**
- **Home** (Daily Hot Briefs + Trends)
- **Briefs** (Browse, Filters, Saved, My Claimed)
- **Create** (Templates, Editor, Asset Creator)
- **Portfolio** (Public profile preview)
- **Earnings** (Balance, Payouts)
- **Inbox** (Messages/Notifications)
- **Profile** (Account, Rank, KYC)

**Global Navigation (Buyer mode)**
- **Post Brief**
- **My Briefs** (Status: Open/Review/Approved/Paid)
- **Submissions** (per brief)
- **Payouts**
- **Inbox**
- **Org/Profile**

**Key Routes**
- `/` Home  
- `/briefs` list  
- `/briefs/:id` detail  
- `/create` templates  
- `/create/editor/:briefId` editor  
- `/asset` text‑to‑visual  
- `/portfolio/:username` public  
- `/earnings`  
- `/inbox`  
- `/profile`  
- `/buyer/new` create brief  
- `/buyer/briefs/:id` manage  

---

## 4) Core Screens & States

### 4.1 Home — Daily Hot Briefs
**Purpose:** Immediate exposure to paid demand.
**Key Elements:**
- Hot Briefs carousel (deadline chip, payout chip, buyer rating, difficulty).
- Trend Analyzer panel (top 5 trends today; link to filtered briefs).
- Rank progress widget (progress bar, next unlocks).
- Quick CTA: **Claim & Create**.
**States:** empty (no briefs), loading skeletons, error (retry), geo not supported.

### 4.2 Briefs — List & Filters
**Components:**
- Filters: Type (Video 15s, Lifestyle Photo, Script), Payout range slider, Deadline, Buyer rating, Platform (TikTok/Reels/Facebook), Rank gate toggle.
- Sort: Highest payout, Ending soon, Relevance.
- BriefCard: title, platform, payout, deadline, acceptance summary, buyer score, tags.
**Interactions:** save brief, share, claim.

### 4.3 Brief Detail
**Sections:**
- Overview (objective, asset types, tone/brand guardrails, examples).
- **Acceptance Criteria** (checklist).
- Licensing terms & usage rights.
- Buyer profile & past approvals.
- CTA: **Claim Brief** (shows gating if rank insufficient).
**States:** claimed vs unclaimed; expired; revision round.

### 4.4 Create — Templates Library
**Purpose:** Reduce from‑scratch friction.
**Elements:** search, platform filter, use‑case chips (review, unboxing, lifestyle), TemplateCard (preview, conversion badge, creator rating if community).
**CTA:** **Use Template** → opens Editor.

### 4.5 Editor — AI Spark Engine
**Layout:** 2‑pane: left **Brief Context**; right **Editor**.
- **Left Pane:** acceptance criteria, buyer examples, notes, chat with buyer (threaded).
- **Right Pane Tabs:** Script/Storyboard • Shot List • Uploads • **Asset Creator** • Optimization Check • Submission Package.
**Key Widgets:**
- **Hook Suggestions** (chips).
- **Optimization Score** (0–100 meter) with issues & one‑click fixes.
- **Compliance Flags** (e.g., missing CTA, aspect ratio).
- **Auto Versioning** with restore.
**Submission:** validates required fields; shows pass/fail per criterion.

### 4.6 Asset Creator — Text‑to‑Visual
**Elements:** prompt box, style presets (lifestyle, flat‑lay, studio), aspect presets (9:16, 1:1, 4:5), batch generate, rights metadata badge.
**States:** generating, queued, failed (rate‑limit), licensed/attribution metadata preview.

### 4.7 Portfolio (Public)
**Sections:** earnings badge (opt‑in), approved UGC grid, ratings, categories, shareables (auto infographic: "I earned X VND this week").
**Privacy:** asset visibility toggle per buyer setting.

### 4.8 Earnings & Payouts
**Elements:** current balance, pending, last payouts timeline, payout methods (bank/e‑wallet), **Payout Status Chips** (Pending → Processing → Sent), ledger export.

### 4.9 Buyer — Post Brief
**Form Sections:** objectives, asset types, required shots, tone/brand guardrails, examples, acceptance criteria, payout & timing, license scope, platform.
**Preview:** brief summary card, estimated match count.

### 4.10 Buyer — Submissions Review
**Layout:** gallery grid + detail side panel.
**Actions:** approve, request revisions (templated requests), reject with reason; auto‑payout on approval.
**Signals:** optimization score at submit time; compliance pass/fail history.

---

## 5) Component Library (MVP)
- **BriefCard**, **TrendCard**, **TemplateCard**
- **RankBadge**, **TrustScoreBadge**, **RatingStars**
- **OptimizationMeter**, **ComplianceFlag**, **HookChips**
- **Stepper**, **Checklist**, **ProgressBar**
- **PayoutStatusChip**, **KYCLevelTag**
- **EmptyState** (icon + copy + CTA), **Skeletons**
- **Modal** (claim, PRO upsell), **Toast** (save, submit), **Inline Validation**

Each component requires: props, interaction notes, error/empty/loading states, accessibility notes.

---

## 6) States, Errors, and Edge Cases
- **Empty:** No briefs; suggest following categories; tutorial CTA.
- **Gated:** Rank too low → explain unlock path; preview only.
- **Expired Brief:** disable claim; suggest similar briefs.
- **Submission Fail:** show failed criteria with quick‑fix.
- **Dispute/Revision:** threaded discussion; revision budget meter.
- **Network/AI Failure:** retry/backoff; autosave; offline draft warning.

---

## 7) UX Copy & Tone (selected)
- **Optimization Score Title:** "Looks strong — let’s polish a few details"
- **Fix‑it CTA:** "Apply suggested hooks"
- **Gated Brief Copy:** "You’re one step away. Complete 2 approved briefs to unlock this tier."
- **Payout Timeline:** "Expected to arrive within 24h after approval"
- **Revision Request:** "Please add a 3‑sec product logo outro per brief criteria."

---

## 8) Accessibility & Localization
- Keyboard‑first navigation; visible focus rings; escape to close modals.
- ARIA patterns for tabs, dialogs, progress meters.
- Color contrast ≥ WCAG AA; never rely on color alone for state.
- Localization: vi‑VN default; extract all strings; date/currency formats; right‑to‑left ready later.

---

## 9) Responsive & Layout
- **Breakpoints:** xs <480 • sm 480–767 • md 768–1023 • lg 1024–1439 • xl ≥1440.
- **Mobile‑first:** sticky primary CTAs; bottom sheet filters; one‑hand reach zones.
- **Desktop:** split panes for context + editor.

---

## 10) Onboarding & KYC Flow
- Stepper: Account → Basics → Skills → Payout Method → KYC (tiered) → Success.
- Progress save; explain limits per tier; privacy statement.

---

## 11) PRO Upsell Moments
- Template detail (premium sets), Optimization advanced insights, Early‑access brief gate, 4K/HDR export.
- Modal includes value bullets + monthly/annual toggle + trust badges.

---

## 12) Analytics & Event Tracking (MVP)
**Core Events**
- `brief_viewed`, `brief_saved`, `brief_claimed`
- `trend_click`, `template_opened`, `template_used`
- `optimization_run`, `optimization_fix_applied`
- `submission_created`, `submission_sent`, `submission_approved`
- `payout_initiated`, `payout_sent`
- `rank_level_up`, `rating_given`

**Dimensions:** user_type, platform, payout_band, deadline_band, rank_level.

---

## 13) Security, Rights & Policy Hooks (UI)
- Explicit license checkbox before submit.
- Template license surface (creator vs marketplace).
- Report/DMCA entry point on asset pages.

---

## 14) Open Questions (UX)
1. What is the exact rank gating model per brief tier?  
2. Are there regulated content categories we must block at creation time?  
3. Which payout methods launch first; what are their UI error codes/messages?  
4. Minimum optimization heuristics per platform (TikTok/Reels/Facebook) to expose in UI?

---

## 15) Next Deliverables
- Low‑fidelity wireframes for sections 4.1–4.6.
- Component specs (props & variants) for Library in §5.
- Empty/error/loading states catalog.
- Content design strings file (vi‑VN).
- Prototype for Editor split‑pane flow.

