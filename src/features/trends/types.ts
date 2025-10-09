export type TrendCategory =
  | "video"
  | "image"
  | "text"
  | "audio"
  | "live"
  | "ugc"
  | "ai-tool"
  | "general";

export type TrendIndustry =
  | "fashion"
  | "beauty"
  | "gaming"
  | "food"
  | "travel"
  | "finance"
  | "tech"
  | "general";

export type TrendRecord = {
  id: string;
  title: string;
  summary: string;
  category: TrendCategory;
  industry: TrendIndustry;
  platform: string;
  score: number;
  contentType: string;
  sourceUrl: string;
  publishedAt: string;
  tags: string[];
};

export type TrendDay = {
  date: string;
  trends: TrendRecord[];
};

export type TrendFetchResult = {
  date: string;
  trends: TrendRecord[];
  fromCache: boolean;
  error?: string;
};

export type TrendSourceRow = {
  id: string;
  platform: string | null;
  topic: string | null;
  score: number | null;
  data: Record<string, unknown> | null;
  trend_date: string | null;
  category: string | null;
  summary: string | null;
  source_url: string | null;
  content_type: string | null;
  importance: number | null;
};
