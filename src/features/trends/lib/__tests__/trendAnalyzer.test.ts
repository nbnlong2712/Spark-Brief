import { describe, expect, it } from "vitest";
import { analyzeTrendSignals } from "../trendAnalyzer";

describe("analyzeTrendSignals", () => {
  it("deduplicates topics and keeps highest score", () => {
    const result = analyzeTrendSignals([
      {
        topic: "Split Screen Storytelling",
        description: "First signal",
        platform: "TikTok",
        metrics: { velocity: 0.5, engagementRate: 0.5, volume: 0.5 },
      },
      {
        topic: "Split Screen Storytelling",
        description: "Second signal",
        platform: "TikTok",
        metrics: { velocity: 0.9, engagementRate: 0.9, volume: 0.9 },
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].summary).toBe("Second signal");
  });

  it("assigns categories based on platform heuristics", () => {
    const result = analyzeTrendSignals([
      {
        topic: "LinkedIn Long Form",
        description: "Long form posts",
        platform: "LinkedIn",
      },
    ]);

    expect(result[0].category).toBe("text");
  });

  it("limits to 20 trends", () => {
    const result = analyzeTrendSignals(
      Array.from({ length: 25 }, (_, idx) => ({
        topic: `Trend ${idx}`,
        description: "desc",
        platform: "TikTok",
      }))
    );

    expect(result).toHaveLength(20);
  });
});
