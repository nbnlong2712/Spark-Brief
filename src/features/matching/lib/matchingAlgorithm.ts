import type {
  BriefCandidate,
  CreatorPerformanceMetrics,
  CreatorProfile,
  MatchAlgorithmConfig,
  MatchFactorKey,
  MatchRecord,
} from "../types";

const DEFAULT_WEIGHTS: Record<MatchFactorKey, number> = {
  skills: 0.4,
  platform: 0.15,
  performance: 0.2,
  payout: 0.1,
  niche: 0.1,
  freshness: 0.05,
};

export const DEFAULT_MATCH_CONFIG: MatchAlgorithmConfig = {
  weights: DEFAULT_WEIGHTS,
  topN: 8,
  freshnessHalfLifeDays: 10,
};

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

const uniqLower = (items: (string | null | undefined)[]) =>
  Array.from(
    new Set(items.map((item) => item?.trim().toLowerCase()).filter(Boolean) as string[])
  );

const jaccardSimilarity = (a: string[], b: string[]) => {
  if (a.length === 0 || b.length === 0) {
    return 0;
  }

  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;

  setA.forEach((value) => {
    if (setB.has(value)) {
      intersection += 1;
    }
  });

  const union = new Set([...setA, ...setB]).size;
  if (union === 0) {
    return 0;
  }

  return intersection / union;
};

const resolveConfig = (
  base: MatchAlgorithmConfig,
  override?: Partial<MatchAlgorithmConfig>
): MatchAlgorithmConfig => {
  if (!override) {
    return base;
  }

  const mergedWeights = {
    ...base.weights,
    ...(override.weights ?? {}),
  } satisfies Record<MatchFactorKey, number>;

  const sum = Object.values(mergedWeights).reduce((acc, value) => acc + value, 0);
  const normalized =
    sum > 0
      ? (Object.entries(mergedWeights).reduce<Record<MatchFactorKey, number>>(
        (acc, [key, value]) => {
          acc[key as MatchFactorKey] = value / sum;
          return acc;
        },
        {} as Record<MatchFactorKey, number>
      ))
      : base.weights;

  return {
    weights: normalized,
    topN: override.topN ?? base.topN,
    freshnessHalfLifeDays: override.freshnessHalfLifeDays ?? base.freshnessHalfLifeDays,
  };
};

const extractBriefSkillTokens = (brief: BriefCandidate) => {
  const assetTokens = Array.isArray(brief.assetTypes)
    ? brief.assetTypes
    : [];
  const acceptanceTokens = Array.isArray(
    (brief.acceptance as { skills?: string[] } | undefined)?.skills
  )
    ? ((brief.acceptance as { skills?: string[] }).skills ?? [])
    : [];
  return uniqLower([
    ...assetTokens,
    ...(Array.isArray(brief.tags) ? brief.tags : []),
    ...acceptanceTokens,
  ]);
};

const computeSkillScore = (creator: CreatorProfile, brief: BriefCandidate) => {
  const creatorTokens = uniqLower(creator.skillTags);
  const briefTokens = extractBriefSkillTokens(brief);
  if (creatorTokens.length === 0 || briefTokens.length === 0) {
    return 0.35;
  }
  return jaccardSimilarity(creatorTokens, briefTokens);
};

const computePlatformScore = (creator: CreatorProfile, brief: BriefCandidate) => {
  if (!brief.platform) {
    return 0.5;
  }

  const preferences = uniqLower(creator.preferredPlatforms);
  if (preferences.length === 0) {
    return 0.6;
  }

  const platform = brief.platform.toLowerCase();
  if (preferences.includes(platform)) {
    return 1;
  }

  const partialMatch = preferences.some((pref) => platform.includes(pref) || pref.includes(platform));
  return partialMatch ? 0.75 : 0.25;
};

const computePerformanceScore = (
  creator: CreatorProfile,
  metrics?: CreatorPerformanceMetrics
) => {
  const trustComponent = clamp(creator.trustScore / 100);
  const rankComponent = clamp(creator.rankLevel / 10);
  const successComponent = clamp(metrics?.overallSuccessRate ?? creator.successRate ?? 0.45);
  const ratingComponent = clamp((metrics?.averageRating ?? creator.averageRating ?? 3) / 5);
  const onTime = clamp(metrics?.onTimeRate ?? 0.5);

  const weighted =
    successComponent * 0.4 +
    ratingComponent * 0.25 +
    trustComponent * 0.15 +
    rankComponent * 0.1 +
    onTime * 0.1;

  return clamp(weighted);
};

const computePayoutScore = (creator: CreatorProfile, payout: number) => {
  if (!payout || (!creator.preferredMinPayout && !creator.preferredMaxPayout)) {
    return 0.6;
  }

  const min = creator.preferredMinPayout ?? 0;
  const max = creator.preferredMaxPayout ?? Number.MAX_SAFE_INTEGER;

  if (payout >= min && payout <= max) {
    return 1;
  }

  if (payout < min) {
    const delta = min - payout;
    const tolerance = Math.max(min * 0.3, 5_000_000);
    return clamp(1 - delta / tolerance, 0.15, 0.85);
  }

  // payout above max
  const over = payout - max;
  const tolerance = Math.max(max * 0.4, 10_000_000);
  return clamp(0.85 - over / tolerance, 0.2, 0.9);
};

const computeNicheScore = (creator: CreatorProfile, brief: BriefCandidate) => {
  const creatorNiches = uniqLower(creator.nicheTags);
  const briefTags = uniqLower(brief.tags);
  if (creatorNiches.length === 0 || briefTags.length === 0) {
    return 0.5;
  }
  return clamp(jaccardSimilarity(creatorNiches, briefTags));
};

const computeFreshnessScore = (
  brief: BriefCandidate,
  now: Date,
  halfLifeDays: number
) => {
  if (!brief.deadlineAt) {
    return 0.6;
  }

  const deadline = new Date(brief.deadlineAt);
  if (Number.isNaN(deadline.getTime())) {
    return 0.6;
  }

  const millisPerDay = 86_400_000;
  const diffDays = (deadline.getTime() - now.getTime()) / millisPerDay;
  if (diffDays < 0) {
    return 0.2;
  }

  const decay = Math.exp(-diffDays / Math.max(halfLifeDays, 1));
  return clamp(0.4 + decay * 0.6);
};

const summaryFromFactors = (factors: Record<MatchFactorKey, number>) => {
  const entries = Object.entries(factors)
    .filter(([, score]) => score >= 0.5)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([key]) => key);

  if (entries.length === 0) {
    return "Solid overall fit with balanced confidence across our signals.";
  }

  const toReadable = (key: MatchFactorKey) => {
    switch (key) {
      case "skills":
        return "skill alignment";
      case "platform":
        return "platform history";
      case "performance":
        return "recent performance";
      case "payout":
        return "payout fit";
      case "niche":
        return "audience relevance";
      case "freshness":
        return "timing";
      default:
        return key;
    }
  };

  if (entries.length === 1) {
    return `High confidence match driven by ${toReadable(entries[0])}.`;
  }

  if (entries.length === 2) {
    return `Confidence anchored by ${toReadable(entries[0])} and ${toReadable(entries[1])}.`;
  }

  return `Confidence comes from ${toReadable(entries[0])}, ${toReadable(entries[1])}, and ${toReadable(entries[2])}.`;
};

const factorDetailText: Record<MatchFactorKey, (score: number) => string> = {
  skills: (score) =>
    score >= 0.8
      ? "Creator skill tags closely mirror the brief requirements."
      : score >= 0.5
        ? "Moderate overlap between creator capabilities and required skills."
        : "Limited shared skills detected. Consider stretching into new territory.",
  platform: (score) =>
    score >= 0.9
      ? "Primary platform preference matches the brief perfectly."
      : score >= 0.6
        ? "Platform is adjacent to creator comfort zone."
        : "Platform falls outside primary preference set.",
  performance: (score) =>
    score >= 0.85
      ? "Recent performance signals are excellent with high success rate."
      : score >= 0.6
        ? "Performance history is solid with room to grow."
        : "Limited performance data or recent slowdowns detected.",
  payout: (score) =>
    score >= 0.85
      ? "Payout sits right inside the creator's preferred band."
      : score >= 0.6
        ? "Payout fits most creator expectations."
        : "Payout falls outside preferred range—flag for review.",
  niche: (score) =>
    score >= 0.8
      ? "Audience and niche tags are a tight match."
      : score >= 0.5
        ? "Some overlapping niche interests are present."
        : "Few shared niche tags; treat as experimental.",
  freshness: (score) =>
    score >= 0.8
      ? "Deadline is ideal for quick wins without time pressure."
      : score >= 0.5
        ? "Timeline is workable with some urgency."
        : "Deadline is tight—prioritize only if other factors are strong.",
};

export const generateMatchesForCreator = ({
  creator,
  briefs,
  performance,
  now = new Date(),
  configOverride,
}: {
  creator: CreatorProfile;
  briefs: BriefCandidate[];
  performance?: CreatorPerformanceMetrics;
  now?: Date;
  configOverride?: Partial<MatchAlgorithmConfig>;
}): MatchRecord[] => {
  const resolvedConfig = resolveConfig(
    DEFAULT_MATCH_CONFIG,
    configOverride ?? creator.matchConfig
  );

  const factorWeights = resolvedConfig.weights;

  const scored = briefs
    .filter((brief) => brief.status === "open" || !brief.status)
    .map((brief) => {
      const factors: Record<MatchFactorKey, number> = {
        skills: clamp(computeSkillScore(creator, brief)),
        platform: clamp(computePlatformScore(creator, brief)),
        performance: clamp(computePerformanceScore(creator, performance)),
        payout: clamp(computePayoutScore(creator, brief.payoutVnd)),
        niche: clamp(computeNicheScore(creator, brief)),
        freshness: clamp(
          computeFreshnessScore(brief, now, resolvedConfig.freshnessHalfLifeDays)
        ),
      };

      const totalScore = (Object.entries(factors) as [MatchFactorKey, number][]).reduce(
        (accumulator, [key, value]) => accumulator + value * (factorWeights[key] ?? 0),
        0
      );

      return {
        brief,
        score: Number(totalScore.toFixed(4)),
        factors,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, resolvedConfig.topN);

  const generatedAt = now.toISOString();

  return scored.map<MatchRecord>((entry, index) => {
    const factorsArray = (Object.entries(entry.factors) as [MatchFactorKey, number][]).map(
      ([key, score]) => ({
        key,
        label: key.charAt(0).toUpperCase() + key.slice(1),
        score: Number(score.toFixed(3)),
        weight: Number((factorWeights[key] ?? 0).toFixed(3)),
        detail: factorDetailText[key](score),
      })
    );

    return {
      briefId: entry.brief.id,
      creatorId: creator.id,
      score: entry.score,
      rank: index + 1,
      generatedAt,
      explanation: {
        summary: summaryFromFactors(entry.factors),
        factors: factorsArray,
      },
      factorScores: entry.factors,
      parameters: resolvedConfig,
      dismissed: false,
      applied: false,
      feedbackPositiveCount: 0,
      feedbackNegativeCount: 0,
      lastFeedbackAt: null,
    };
  });
};
