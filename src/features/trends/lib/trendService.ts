import { cache } from "react";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { TrendRecord, TrendSourceRow, TrendFetchResult } from "../types";
import { analyzeTrendSignals, type RawTrendSignal } from "./trendAnalyzer";
import { MOCK_TRENDS_BY_DATE } from "@/data/trends";

const TABLE_NAME = "trend_insights";

const mapRowToTrend = (row: TrendSourceRow): TrendRecord => ({
  id: row.id,
  title: row.topic ?? "Untitled trend",
  summary: row.summary ?? (row.data?.summary as string) ?? "",
  category: (row.category as TrendRecord["category"]) ?? "general",
  industry: ((row.data?.industry as string) ?? "general") as TrendRecord["industry"],
  platform: row.platform ?? "unknown",
  score: Number(row.score ?? row.importance ?? 0),
  contentType: row.content_type ?? (row.data?.contentType as string) ?? "short-form",
  sourceUrl: row.source_url ?? (row.data?.sourceUrl as string) ?? "",
  publishedAt:
    row.data?.publishedAt?.toString() ??
    row.trend_date ??
    new Date().toISOString(),
  tags: Array.isArray(row.data?.tags) ? (row.data?.tags as string[]) : [],
});

export const getCachedTrends = cache(async (date: string): Promise<TrendFetchResult> => {
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select("*")
    .eq("trend_date", date)
    .order("importance", { ascending: false })
    .limit(20);

  if (error) {
    const fallback = MOCK_TRENDS_BY_DATE.get(date);
    if (fallback) {
      return {
        date,
        trends: fallback,
        fromCache: true,
        error: error.message,
      };
    }

    return {
      date,
      trends: [],
      fromCache: false,
      error: error.message,
    };
  }

  if (!data || data.length === 0) {
    const fallback = MOCK_TRENDS_BY_DATE.get(date);
    if (fallback) {
      return {
        date,
        trends: fallback,
        fromCache: true,
        error: "No live data available. Showing mock trends.",
      };
    }

    return {
      date,
      trends: [],
      fromCache: true,
      error: "No trends available for this date.",
    };
  }

  return {
    date,
    trends: data.map((row) => mapRowToTrend(row as TrendSourceRow)),
    fromCache: true,
  };
});

export const saveTrends = async (date: string, signals: RawTrendSignal[]) => {
  const supabase = getSupabaseServerClient();
  const trends = analyzeTrendSignals(signals);

  const payload = trends.map((trend) => ({
    id: trend.id,
    platform: trend.platform,
    topic: trend.title,
    score: trend.score,
    data: {
      tags: trend.tags,
      contentType: trend.contentType,
      industry: trend.industry,
      publishedAt: trend.publishedAt,
    },
    trend_date: date,
    category: trend.category,
    summary: trend.summary,
    source_url: trend.sourceUrl,
    content_type: trend.contentType,
    importance: trend.score,
  }));

  const { error } = await supabase.from(TABLE_NAME).upsert(payload, {
    onConflict: "id",
  });

  if (error) {
    throw error;
  }

  return trends;
};

export const listAvailableTrendDates = async (): Promise<string[]> => {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select("trend_date")
    .order("trend_date", { ascending: false })
    .limit(14);

  if (error) {
    return Array.from(MOCK_TRENDS_BY_DATE.keys());
  }

  const dates = new Set<string>();
  data?.forEach((row) => {
    if (row.trend_date) {
      dates.add(row.trend_date as string);
    }
  });

  if (dates.size === 0) {
    MOCK_TRENDS_BY_DATE.forEach((_, key) => dates.add(key));
  }

  return Array.from(dates.values());
};
