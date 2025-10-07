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
