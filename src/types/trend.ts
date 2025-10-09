export type Trend = {
  id: string;
  title: string;
  category: string;
  description: string;
  sourceUrl: string;
  exampleUrl: string;
  createdAt: string;
  isTrending: boolean;
  trendStrength: number; // A value between 0 and 10 representing how strong the trend is
};

export type TrendCategory = 'Video' | 'Image' | 'Audio' | 'Text';

export type TrendResponse = {
  trends: Trend[];
  lastUpdated: string;
  totalTrends: number;
};