import type { TrendCategory, TrendIndustry, TrendRecord } from "../types";

export type RawTrendSignal = {
  topic: string;
  description: string;
  platform: string;
  tags?: string[];
  metrics?: {
    velocity?: number;
    engagementRate?: number;
    volume?: number;
  };
  category?: TrendCategory;
  industry?: TrendIndustry;
  contentType?: string;
  sourceUrl?: string;
  publishedAt?: string;
};

const DEFAULT_CATEGORY: TrendCategory = "general";
const DEFAULT_INDUSTRY: TrendIndustry = "general";

const computeScore = (metrics?: RawTrendSignal["metrics"]) => {
  if (!metrics) {
    return 0.6;
  }
  const velocity = metrics.velocity ?? 0.5;
  const engagement = metrics.engagementRate ?? 0.5;
  const volume = metrics.volume ?? 0.5;
  const score = velocity * 0.4 + engagement * 0.4 + volume * 0.2;
  return Number(score.toFixed(2));
};

const normalizeCategory = (topic: RawTrendSignal): TrendCategory => {
  if (topic.category) return topic.category;
  if (topic.platform.toLowerCase().includes("tiktok") || topic.contentType === "short-form") {
    return "video";
  }
  if (topic.platform.toLowerCase().includes("instagram")) {
    return "image";
  }
  if (topic.platform.toLowerCase().includes("linkedin")) {
    return "text";
  }
  return DEFAULT_CATEGORY;
};

const normalizeIndustry = (topic: RawTrendSignal): TrendIndustry => {
  if (topic.industry) return topic.industry;
  const desc = `${topic.topic} ${topic.description}`.toLowerCase();
  if (desc.includes("fashion") || desc.includes("beauty")) return "fashion";
  if (desc.includes("gaming")) return "gaming";
  if (desc.includes("food")) return "food";
  if (desc.includes("travel")) return "travel";
  if (desc.includes("finance")) return "finance";
  if (desc.includes("ai") || desc.includes("tech")) return "tech";
  return DEFAULT_INDUSTRY;
};

let uuidCounter = 0;
const makeId = (prefix: string) => `${prefix}-${Date.now()}-${uuidCounter++}`;

export const analyzeTrendSignals = (signals: RawTrendSignal[]): TrendRecord[] => {
  const deduped = new Map<string, RawTrendSignal>();

  signals.forEach((signal) => {
    const key = signal.topic.toLowerCase();
    if (!deduped.has(key)) {
      deduped.set(key, signal);
      return;
    }
    const existing = deduped.get(key)!;
    const existingScore = computeScore(existing.metrics);
    const newScore = computeScore(signal.metrics);
    if (newScore > existingScore) {
      deduped.set(key, { ...signal, metrics: { ...existing.metrics, ...signal.metrics } });
    }
  });

  return Array.from(deduped.values())
    .map<TrendRecord>((signal) => ({
      id: makeId("trend"),
      title: signal.topic,
      summary: signal.description,
      category: normalizeCategory(signal),
      industry: normalizeIndustry(signal),
      platform: signal.platform,
      score: computeScore(signal.metrics),
      contentType: signal.contentType ?? "short-form",
      sourceUrl: signal.sourceUrl ?? "",
      publishedAt:
        signal.publishedAt ?? new Date().toISOString(),
      tags: signal.tags ?? [],
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
};
