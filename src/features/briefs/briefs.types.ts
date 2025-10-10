export type Brief = {
  id: string;
  title: string;
  briefType: string;
  payoutVnd: number;
  deadlineAt: string;
  buyerRating: number | null;
  buyerDisplayName: string | null;
  status: string;
  buyerId: string | null;
};

export type BriefFilterState = {
  types: string[];
  payoutMin?: number;
  payoutMax?: number;
  deadlineFrom?: string;
  deadlineTo?: string;
  buyerRatingMin?: number;
  sortBy: BriefSortKey;
  sortDirection: SortDirection;
};

export type BriefSortKey = "payout_vnd" | "deadline_at" | "buyer_rating";

export type SortDirection = "asc" | "desc";

export type BriefQueryParams = BriefFilterState & {
  page: number;
  pageSize: number;
};

export type BriefsResponse = {
  briefs: Brief[];
  total: number;
  hasMore: boolean;
  nextPage: number | null;
};

export type BriefAcceptanceSection = {
  title: string;
  items: string[];
};

export type BriefExample = {
  id: string;
  title: string;
  description: string;
  url?: string;
  type: "link" | "video" | "image" | "document" | "audio";
};

export type BriefBuyerInfo = {
  id: string;
  displayName: string;
  trustScore: number;
  rankLevel: number;
  rating: number | null;
  totalBriefs: number | null;
};

export type BriefDetail = {
  id: string;
  title: string;
  objective: string;
  platform: string;
  assetTypes: string[];
  acceptance: BriefAcceptanceSection[];
  payoutVnd: number;
  deadlineAt: string;
  status: string;
  licenseTerms: string;
  buyer: BriefBuyerInfo;
  tags: string[];
  examples: BriefExample[];
  saved: boolean;
  applyStatus: "idle" | "claimed" | "submitted" | "approved" | "released";
  paymentTimeline: string;
  createdAt: string;
};

export type BriefDetailResult = {
  brief: BriefDetail | null;
  fromCache: boolean;
  error?: string;
};
