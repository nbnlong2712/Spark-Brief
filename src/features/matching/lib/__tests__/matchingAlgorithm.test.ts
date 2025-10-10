import { describe, expect, it } from "vitest";
import { generateMatchesForCreator } from "../matchingAlgorithm";
import type {
  BriefCandidate,
  CreatorPerformanceMetrics,
  CreatorProfile,
} from "../../types";

const mockCreator: CreatorProfile = {
  id: "creator-1",
  displayName: "Test Creator",
  role: "creator",
  skillTags: ["video editing", "scriptwriting", "voiceover"],
  preferredPlatforms: ["tiktok", "youtube"],
  nicheTags: ["fashion", "beauty"],
  preferredMinPayout: 5_000_000,
  preferredMaxPayout: 20_000_000,
  rankLevel: 3,
  trustScore: 70,
};

const performance: CreatorPerformanceMetrics = {
  creatorId: "creator-1",
  overallSuccessRate: 0.7,
  averageRating: 4.6,
  onTimeRate: 0.8,
  totalSubmissions: 18,
  totalWins: 12,
};

const brief = (overrides: Partial<BriefCandidate>): BriefCandidate => ({
  id: "brief",
  title: "Brief",
  platform: "tiktok",
  payoutVnd: 10_000_000,
  deadlineAt: new Date().toISOString(),
  status: "open",
  assetTypes: ["video"],
  tags: ["fashion"],
  objective: null,
  acceptance: {
    skills: ["video editing", "scriptwriting"],
  },
  buyerDisplayName: null,
  buyerRating: null,
  ...overrides,
});

describe("generateMatchesForCreator", () => {
  it("ranks briefs with higher skill alignment above others", () => {
    const matches = generateMatchesForCreator({
      creator: mockCreator,
      briefs: [
        brief({
          id: "aligned",
          tags: ["fashion", "beauty"],
          acceptance: { skills: ["video editing", "scriptwriting"] },
        }),
        brief({
          id: "low-match",
          platform: "pinterest",
          tags: ["tech"],
          acceptance: { skills: ["graphic design"] },
        }),
      ],
      performance,
    });

    expect(matches[0]?.briefId).toBe("aligned");
    expect(matches[0]?.score).toBeGreaterThan(matches[1]?.score ?? 0);
  });

  it("honors payout preferences via score weighting", () => {
    const matches = generateMatchesForCreator({
      creator: mockCreator,
      briefs: [
        brief({
          id: "in-range",
          payoutVnd: 12_000_000,
        }),
        brief({
          id: "below-range",
          payoutVnd: 1_000_000,
        }),
      ],
      performance,
    });

    expect(matches[0]?.briefId).toBe("in-range");
  });

  it("adapts when config override boosts payout weight", () => {
    const matches = generateMatchesForCreator({
      creator: {
        ...mockCreator,
        matchConfig: {
          weights: {
            payout: 0.6,
            skills: 0.15,
            platform: 0.1,
            performance: 0.08,
            niche: 0.04,
            freshness: 0.03,
          },
        },
        preferredMinPayout: 15_000_000,
        preferredMaxPayout: 50_000_000,
      },
      briefs: [
        brief({
          id: "high-payout",
          payoutVnd: 30_000_000,
          acceptance: { skills: ["video editing"] },
        }),
        brief({
          id: "perfect-skills",
          payoutVnd: 6_000_000,
          acceptance: { skills: ["video editing", "scriptwriting", "voiceover"] },
        }),
      ],
      performance,
    });

    expect(matches[0]?.briefId).toBe("high-payout");
  });
});
