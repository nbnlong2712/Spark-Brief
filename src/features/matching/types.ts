export type MatchFactorKey =
  | "skills"
  | "platform"
  | "performance"
  | "payout"
  | "niche"
  | "freshness";

export type MatchFactorScore = {
  key: MatchFactorKey;
  label: string;
  score: number;
  weight: number;
  detail: string;
};

export type MatchExplanation = {
  summary: string;
  factors: MatchFactorScore[];
};

export type MatchAlgorithmConfig = {
  weights: Record<MatchFactorKey, number>;
  topN: number;
  freshnessHalfLifeDays: number;
};

export type CreatorProfile = {
  id: string;
  displayName: string;
  role?: string;
  skillTags: string[];
  preferredPlatforms: string[];
  nicheTags: string[];
  preferredMinPayout?: number | null;
  preferredMaxPayout?: number | null;
  rankLevel: number;
  trustScore: number;
  matchConfig?: Partial<MatchAlgorithmConfig>;
  averageRating?: number | null;
  successRate?: number | null;
  completedBriefs?: number;
};

export type CreatorPerformanceMetrics = {
  creatorId: string;
  overallSuccessRate: number;
  averageRating: number;
  onTimeRate: number;
  totalSubmissions: number;
  totalWins: number;
};

export type BriefCandidate = {
  id: string;
  title: string;
  platform: string;
  payoutVnd: number;
  deadlineAt: string;
  status: string;
  assetTypes: string[];
  tags: string[];
  objective?: string | null;
  acceptance?: Record<string, unknown> | null;
  buyerDisplayName?: string | null;
  buyerRating?: number | null;
};

export type MatchRecord = {
  briefId: string;
  creatorId: string;
  score: number;
  rank: number;
  generatedAt: string;
  explanation: MatchExplanation;
  factorScores: Record<MatchFactorKey, number>;
  parameters: MatchAlgorithmConfig;
  dismissed: boolean;
  applied: boolean;
  feedbackPositiveCount: number;
  feedbackNegativeCount: number;
  lastFeedbackAt?: string | null;
};

export type MatchWithBrief = MatchRecord & {
  brief: BriefCandidate;
};

export type MatchFetchResult = {
  creator: CreatorProfile;
  matches: MatchWithBrief[];
  config: MatchAlgorithmConfig;
  fromMock: boolean;
  error?: string;
};
