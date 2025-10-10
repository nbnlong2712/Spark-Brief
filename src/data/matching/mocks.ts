import { mockBriefs } from "@/data/briefs";
import type {
  BriefCandidate,
  CreatorPerformanceMetrics,
  CreatorProfile,
} from "@/features/matching/types";

export const MOCK_MATCH_CREATOR_ID = "00000000-0000-4000-8000-matchmock01";

export const MOCK_CREATORS: CreatorProfile[] = [
  {
    id: MOCK_MATCH_CREATOR_ID,
    displayName: "Linh Dao",
    role: "creator",
    skillTags: ["video editing", "scriptwriting", "ugc", "voiceover", "motion graphics"],
    preferredPlatforms: ["tiktok", "reels", "youtube shorts"],
    nicheTags: ["fashion", "beauty", "travel"],
    preferredMinPayout: 7_000_000,
    preferredMaxPayout: 25_000_000,
    rankLevel: 3,
    trustScore: 78,
    matchConfig: {
      weights: {
        skills: 0.42,
        platform: 0.16,
        performance: 0.18,
        payout: 0.1,
        niche: 0.09,
        freshness: 0.05,
      },
      topN: 8,
      freshnessHalfLifeDays: 12,
    },
    averageRating: 4.6,
    successRate: 0.68,
    completedBriefs: 24,
  },
];

const deriveTagsFromBriefType = (briefType: string) => {
  const type = briefType.toLowerCase();
  if (type === "video") {
    return ["ugc", "video", "short-form"];
  }
  if (type === "image") {
    return ["visual", "carousel", "photo"];
  }
  if (type === "text") {
    return ["copywriting", "script", "content"];
  }
  if (type === "audio") {
    return ["voiceover", "podcast", "audio"];
  }
  return [type];
};

export const MOCK_BRIEF_CANDIDATES: BriefCandidate[] = mockBriefs.map((brief) => ({
  id: brief.id,
  title: brief.title,
  platform: brief.briefType.toLowerCase() === "video" ? "tiktok" : brief.briefType.toLowerCase(),
  payoutVnd: brief.payoutVnd,
  deadlineAt: brief.deadlineAt,
  status: brief.status,
  assetTypes: [brief.briefType.toLowerCase()],
  tags: deriveTagsFromBriefType(brief.briefType),
  objective: null,
  acceptance: {
    skills: deriveTagsFromBriefType(brief.briefType),
  },
  buyerDisplayName: brief.buyerDisplayName,
  buyerRating: brief.buyerRating,
}));

export const MOCK_PERFORMANCE_METRICS: CreatorPerformanceMetrics[] = [
  {
    creatorId: MOCK_MATCH_CREATOR_ID,
    overallSuccessRate: 0.7,
    averageRating: 4.7,
    onTimeRate: 0.9,
    totalSubmissions: 32,
    totalWins: 22,
  },
];
