import type { RawTrendSignal } from "./trendAnalyzer";

type SourceConfig = {
  name: string;
  weight: number;
};

const SOURCE_CONFIG: SourceConfig[] = [
  { name: "tiktok_explore", weight: 1 },
  { name: "instagram_hashtags", weight: 0.8 },
  { name: "reddit_creative", weight: 0.6 },
  { name: "newsletters_ai", weight: 0.4 },
];

const SYNTHETIC_DATA: Record<string, RawTrendSignal[]> = {
  tiktok_explore: [
    {
      topic: "Dynamic Split Screen Product Unboxings",
      description:
        "Creators show product and reaction side by side using trending CapCut template, yielding 8% click-through.",
      platform: "TikTok",
      tags: ["ugc", "split-screen", "capcut"],
      metrics: { velocity: 0.9, engagementRate: 0.82, volume: 0.75 },
      category: "video",
      industry: "tech",
      contentType: "short-form",
      sourceUrl: "https://www.tiktok.com/tag/splitscreenunboxing",
    },
  ],
  instagram_hashtags: [
    {
      topic: "AI-Painted Product Hero Shots",
      description:
        "Brands blend Midjourney textures with studio photos, racking up 40% more saves on carousel posts.",
      platform: "Instagram",
      tags: ["ai", "carousel", "brand"],
      metrics: { velocity: 0.7, engagementRate: 0.77, volume: 0.68 },
      category: "image",
      industry: "beauty",
      contentType: "carousel",
      sourceUrl: "https://www.instagram.com/explore/tags/aiproductart",
    },
  ],
  reddit_creative: [
    {
      topic: "Transparent Pricing Story Posts",
      description:
        "Creators share Canva story templates showing before/after pricing to build trust with small business audiences.",
      platform: "Instagram Stories",
      tags: ["pricing", "story", "canva-template"],
      metrics: { velocity: 0.6, engagementRate: 0.65, volume: 0.5 },
      category: "text",
      industry: "finance",
      contentType: "story",
      sourceUrl: "https://www.reddit.com/r/Entrepreneur/comments/storypricing",
    },
  ],
  newsletters_ai: [
    {
      topic: "AI Script Prompts for Seasonal Campaigns",
      description:
        "Newsletter curators release prompt bundles for holiday scripts that reduce copywriting time by 50%.",
      platform: "Newsletter",
      tags: ["ai-tool", "prompt", "holiday"],
      metrics: { velocity: 0.5, engagementRate: 0.72, volume: 0.45 },
      category: "text",
      industry: "general",
      contentType: "long-form",
      sourceUrl: "https://example.com/holiday-prompts",
    },
  ],
};

export const collectRawTrendSignals = async (): Promise<RawTrendSignal[]> => {
  const combined: RawTrendSignal[] = [];

  for (const source of SOURCE_CONFIG) {
    const rows = SYNTHETIC_DATA[source.name] ?? [];
    rows.forEach((row) => {
      combined.push({
        ...row,
        metrics: {
          velocity: (row.metrics?.velocity ?? 0.5) * source.weight,
          engagementRate: (row.metrics?.engagementRate ?? 0.5) * source.weight,
          volume: (row.metrics?.volume ?? 0.5) * source.weight,
        },
      });
    });
  }

  return combined;
};
