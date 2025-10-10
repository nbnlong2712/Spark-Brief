import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  MOCK_BRIEF_CANDIDATES,
  MOCK_CREATORS,
  MOCK_MATCH_CREATOR_ID,
  MOCK_PERFORMANCE_METRICS,
} from "@/data/matching/mocks";
import {
  DEFAULT_MATCH_CONFIG,
  generateMatchesForCreator,
} from "./matchingAlgorithm";
import type {
  BriefCandidate,
  CreatorPerformanceMetrics,
  CreatorProfile,
  MatchAlgorithmConfig,
  MatchFetchResult,
  MatchRecord,
  MatchWithBrief,
} from "../types";

type SupabaseProfileRow = {
  id: string;
  display_name: string | null;
  role?: string | null;
  skill_tags?: string[] | null;
  preferred_platforms?: string[] | null;
  niche_tags?: string[] | null;
  preferred_min_payout?: number | null;
  preferred_max_payout?: number | null;
  rank_level?: number | null;
  trust_score?: number | null;
  match_config?: MatchAlgorithmConfig | null;
};

type SupabaseBriefRow = {
  id: string;
  title: string | null;
  platform: string | null;
  payout_vnd: number | null;
  deadline_at: string | null;
  status: string | null;
  asset_types?: unknown;
  acceptance?: unknown;
  objective?: string | null;
  brief_tags?: { tag: string | null }[] | null;
};

type SupabaseMatchRow = {
  brief_id: string;
  creator_id: string;
  score: number | string | null;
  generated_at: string | null;
  explanation?: unknown;
  factor_scores?: Record<string, number> | null;
  parameters?: MatchAlgorithmConfig | null;
  dismissed?: boolean | null;
  applied?: boolean | null;
  feedback_positive_count?: number | null;
  feedback_negative_count?: number | null;
  last_feedback_at?: string | null;
  brief?: SupabaseBriefRow | null;
};

const toStringArray = (input: unknown): string[] => {
  if (!input) {
    return [];
  }
  if (Array.isArray(input)) {
    return input
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }
        if (item && typeof item === "object" && "tag" in item && item.tag) {
          return String(item.tag);
        }
        return null;
      })
      .filter((value): value is string => Boolean(value));
  }
  if (typeof input === "object") {
    return Object.values(input as Record<string, unknown>)
      .map((value) => (typeof value === "string" ? value : null))
      .filter((value): value is string => Boolean(value));
  }
  return [];
};

const mapProfileRow = (row: SupabaseProfileRow): CreatorProfile => ({
  id: row.id,
  displayName: row.display_name ?? "Unknown creator",
  role: row.role ?? undefined,
  skillTags: toStringArray(row.skill_tags),
  preferredPlatforms: toStringArray(row.preferred_platforms),
  nicheTags: toStringArray(row.niche_tags),
  preferredMinPayout: row.preferred_min_payout ?? undefined,
  preferredMaxPayout: row.preferred_max_payout ?? undefined,
  rankLevel: row.rank_level ?? 0,
  trustScore: row.trust_score ?? 0,
  matchConfig: row.match_config ?? undefined,
  averageRating: undefined,
  successRate: undefined,
  completedBriefs: undefined,
});

const mapBriefRow = (row: SupabaseBriefRow): BriefCandidate => ({
  id: row.id,
  title: row.title ?? "Untitled brief",
  platform: row.platform ?? "unknown",
  payoutVnd: row.payout_vnd ?? 0,
  deadlineAt: row.deadline_at ?? "",
  status: row.status ?? "open",
  assetTypes: toStringArray(row.asset_types),
  tags: toStringArray(row.brief_tags),
  objective: row.objective ?? null,
  acceptance: (row.acceptance as Record<string, unknown>) ?? null,
  buyerDisplayName: null,
  buyerRating: null,
});

const mapMatchRow = (
  row: SupabaseMatchRow,
  index: number
): MatchWithBrief => {
  const explanation =
    row.explanation && typeof row.explanation === "object"
      ? row.explanation
      : {
        summary: "Match confidence details unavailable.",
        factors: [],
      };

  const parameters = row.parameters ?? DEFAULT_MATCH_CONFIG;
  const factorScores =
    row.factor_scores && typeof row.factor_scores === "object"
      ? row.factor_scores
      : {};

  const brief = row.brief ? mapBriefRow(row.brief) : {
    id: row.brief_id,
    title: "Recommended brief",
    platform: "unknown",
    payoutVnd: 0,
    deadlineAt: "",
    status: "open",
    assetTypes: [],
    tags: [],
    objective: null,
    acceptance: null,
    buyerDisplayName: null,
    buyerRating: null,
  };

  return {
    brief,
    briefId: row.brief_id,
    creatorId: row.creator_id,
    score: typeof row.score === "string" ? Number(row.score) : row.score ?? 0,
    rank: index + 1,
    generatedAt: row.generated_at ?? new Date().toISOString(),
    explanation: explanation as MatchRecord["explanation"],
    factorScores: factorScores as MatchRecord["factorScores"],
    parameters,
    dismissed: Boolean(row.dismissed),
    applied: Boolean(row.applied),
    feedbackPositiveCount: row.feedback_positive_count ?? 0,
    feedbackNegativeCount: row.feedback_negative_count ?? 0,
    lastFeedbackAt: row.last_feedback_at ?? null,
  };
};

const fallbackResult = (creatorId: string, error?: string): MatchFetchResult => {
  const creator =
    MOCK_CREATORS.find((profile) => profile.id === creatorId) ??
    MOCK_CREATORS[0] ??
    {
      id: creatorId,
      displayName: "Creator",
      role: "creator",
      skillTags: [],
      preferredPlatforms: [],
      nicheTags: [],
      rankLevel: 0,
      trustScore: 0,
    };

  const performance =
    MOCK_PERFORMANCE_METRICS.find((metric) => metric.creatorId === creator.id);

  const generated = generateMatchesForCreator({
    creator,
    briefs: MOCK_BRIEF_CANDIDATES,
    performance,
  }).map<MatchWithBrief>((record) => ({
    ...record,
    brief: MOCK_BRIEF_CANDIDATES.find((brief) => brief.id === record.briefId) ?? {
      id: record.briefId,
      title: "Mock brief",
      platform: "unknown",
      payoutVnd: 0,
      deadlineAt: "",
      status: "open",
      assetTypes: [],
      tags: [],
      objective: null,
      acceptance: null,
      buyerDisplayName: null,
      buyerRating: null,
    },
  }));

  return {
    creator,
    matches: generated,
    config: creator.matchConfig
      ? {
        ...DEFAULT_MATCH_CONFIG,
        ...creator.matchConfig,
        weights: {
          ...DEFAULT_MATCH_CONFIG.weights,
          ...(creator.matchConfig.weights ?? {}),
        },
      }
      : DEFAULT_MATCH_CONFIG,
    fromMock: true,
    error,
  };
};

export const DEFAULT_MATCHMAKING_CREATOR_ID = MOCK_MATCH_CREATOR_ID;

const loadPerformanceMetrics = async (
  supabase: ReturnType<typeof getSupabaseServerClient>,
  creatorId: string
): Promise<CreatorPerformanceMetrics | undefined> => {
  try {
    const [
      { data: approvals, count: approvalsCount },
      { data: total, count: totalCount },
    ] =
      await Promise.all([
        supabase
          .from("submissions")
          .select("id", { count: "exact", head: true })
          .eq("creator_id", creatorId)
          .eq("status", "approved"),
        supabase
          .from("submissions")
          .select("id", { count: "exact", head: true })
          .eq("creator_id", creatorId),
      ]);

    const [{ data: ratingAgg }] = await Promise.all([
      supabase
        .from("ratings")
        .select("avg:avg(stars)")
        .eq("ratee_id", creatorId)
        .maybeSingle(),
    ]);

    const approvalsTotal = approvalsCount ?? approvals?.length ?? 0;
    const submissionsTotal = totalCount ?? total?.length ?? 0;
    const successRate =
      submissionsTotal > 0 ? approvalsTotal / submissionsTotal : undefined;
    const rawAvg = ratingAgg?.avg;
    const averageRating =
      typeof rawAvg === "number"
        ? rawAvg
        : rawAvg != null
          ? Number.parseFloat(String(rawAvg))
          : 4;

    return {
      creatorId,
      overallSuccessRate: successRate ?? 0.5,
      averageRating: averageRating,
      onTimeRate: 0.7,
      totalSubmissions: submissionsTotal,
      totalWins: approvalsTotal,
    };
  } catch {
    return undefined;
  }
};

const fetchMatchesFromSupabase = async (
  creatorId: string,
  limit: number
): Promise<MatchFetchResult> => {
  const supabase = getSupabaseServerClient();

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, display_name, role, skill_tags, preferred_platforms, niche_tags, preferred_min_payout, preferred_max_payout, rank_level, trust_score, match_config"
    )
    .eq("id", creatorId)
    .maybeSingle();

  if (profileError || !profileRow) {
    throw profileError ?? new Error("Creator profile not found");
  }

  const creator = mapProfileRow(profileRow as SupabaseProfileRow);

  const { data: matchRows, error: matchError } = await supabase
    .from("brief_matches")
    .select(
      `
        brief_id,
        creator_id,
        score,
        generated_at,
        explanation,
        factor_scores,
        parameters,
        dismissed,
        applied,
        feedback_positive_count,
        feedback_negative_count,
        last_feedback_at,
        brief:briefs (
          id,
          title,
          objective,
          platform,
          payout_vnd,
          deadline_at,
          status,
          asset_types,
          acceptance,
          brief_tags (tag)
        )
      `
    )
    .eq("creator_id", creatorId)
    .order("score", { ascending: false })
    .limit(limit);

  if (matchError) {
    throw matchError;
  }

  const matches = (matchRows ?? []).map((row, index) =>
    mapMatchRow(row as SupabaseMatchRow, index)
  );

  if (matches.length > 0) {
    return {
      creator,
      matches,
      config: matches[0]?.parameters ?? DEFAULT_MATCH_CONFIG,
      fromMock: false,
    };
  }

  // fallback to generating matches live if table empty
  const { data: briefRows, error: briefError } = await supabase
    .from("briefs")
    .select(
      "id, title, platform, payout_vnd, deadline_at, status, asset_types, acceptance, objective, brief_tags (tag)"
    )
    .eq("status", "open")
    .limit(50);

  if (briefError) {
    throw briefError;
  }

  const performance = await loadPerformanceMetrics(supabase, creatorId);

  const briefCandidates = (briefRows ?? []).map(
    (row) => mapBriefRow(row as SupabaseBriefRow)
  );

  const generated = generateMatchesForCreator({
    creator,
    briefs: briefCandidates,
    performance,
  }).map<MatchWithBrief>((record) => ({
    ...record,
    brief:
      briefCandidates.find((brief) => brief.id === record.briefId) ??
      briefCandidates[0],
  }));

  return {
    creator,
    matches: generated,
    config: creator.matchConfig
      ? {
        ...DEFAULT_MATCH_CONFIG,
        ...creator.matchConfig,
        weights: {
          ...DEFAULT_MATCH_CONFIG.weights,
          ...(creator.matchConfig.weights ?? {}),
        },
      }
      : DEFAULT_MATCH_CONFIG,
    fromMock: false,
  };
};

export const fetchMatchesForCreator = async (
  creatorId: string,
  limit = 10
): Promise<MatchFetchResult> => {
  try {
    return await fetchMatchesFromSupabase(creatorId, limit);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to fetch matches.";
    return fallbackResult(creatorId, message);
  }
};

type RefreshOptions = {
  limitPerCreator?: number;
  creatorIds?: string[];
  configOverride?: Partial<MatchAlgorithmConfig>;
};

export const refreshMatches = async ({
  limitPerCreator = DEFAULT_MATCH_CONFIG.topN,
  creatorIds,
  configOverride,
}: RefreshOptions = {}) => {
  try {
    const supabase = getSupabaseServerClient();

    const profileQuery = supabase
      .from("profiles")
      .select(
        "id, display_name, role, skill_tags, preferred_platforms, niche_tags, preferred_min_payout, preferred_max_payout, rank_level, trust_score, match_config"
      );

    if (creatorIds && creatorIds.length > 0) {
      profileQuery.in("id", creatorIds);
    }

    const [{ data: profileRows, error: profileError }, { data: briefRows, error: briefError }] =
      await Promise.all([
        profileQuery,
        supabase
          .from("briefs")
          .select(
            "id, title, platform, payout_vnd, deadline_at, status, asset_types, acceptance, objective, brief_tags (tag)"
          )
          .eq("status", "open"),
      ]);

    if (profileError) {
      throw profileError;
    }
    if (briefError) {
      throw briefError;
    }

    const creators = (profileRows ?? []).map(
      (row) => mapProfileRow(row as SupabaseProfileRow)
    );
    const briefs = (briefRows ?? []).map(
      (row) => mapBriefRow(row as SupabaseBriefRow)
    );

    if (creators.length === 0 || briefs.length === 0) {
      return {
        fromMock: true,
        upserts: 0,
        reason: "No creators or briefs available to match.",
      };
    }

    const existingMatchesQuery = supabase
      .from("brief_matches")
      .select(
        "brief_id, creator_id, dismissed, applied, feedback_positive_count, feedback_negative_count, last_feedback_at"
      );

    if (creatorIds && creatorIds.length > 0) {
      existingMatchesQuery.in("creator_id", creatorIds);
    }

    const { data: existingRows } = await existingMatchesQuery;
    const existingMap = new Map<string, SupabaseMatchRow>();

    (existingRows ?? []).forEach((row) => {
      const key = `${row.creator_id}-${row.brief_id}`;
      existingMap.set(key, row as SupabaseMatchRow);
    });

    const now = new Date();
    const payload: Record<string, unknown>[] = [];

    for (const creator of creators) {
      const performance = await loadPerformanceMetrics(supabase, creator.id);
      const matches = generateMatchesForCreator({
        creator,
        briefs,
        performance,
        now,
        configOverride,
      })
        .slice(0, limitPerCreator)
        .map((match) => {
          const existing = existingMap.get(`${creator.id}-${match.briefId}`);
          return {
            brief_id: match.briefId,
            creator_id: creator.id,
            score: match.score,
            generated_at: match.generatedAt,
            explanation: match.explanation,
            factor_scores: match.factorScores,
            parameters: match.parameters,
            dismissed: existing?.dismissed ?? false,
            applied: existing?.applied ?? false,
            feedback_positive_count: existing?.feedback_positive_count ?? 0,
            feedback_negative_count: existing?.feedback_negative_count ?? 0,
            last_feedback_at: existing?.last_feedback_at ?? null,
          };
        });

      payload.push(...matches);
    }

    if (payload.length === 0) {
      return { fromMock: false, upserts: 0 };
    }

    const { error: upsertError } = await supabase
      .from("brief_matches")
      .upsert(payload, { onConflict: "brief_id,creator_id" });

    if (upsertError) {
      throw upsertError;
    }

    return {
      fromMock: false,
      upserts: payload.length,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to refresh matches.";
    return { fromMock: true, upserts: 0, error: message };
  }
};
