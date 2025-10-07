import type { BriefFilterState, BriefSortKey, SortDirection } from "../briefs.types";
import { DEFAULT_BRIEF_FILTERS } from "./defaultBriefFilters";

const SORT_KEYS: BriefSortKey[] = ["payout_vnd", "deadline_at", "buyer_rating"];
const SORT_DIRECTIONS: SortDirection[] = ["asc", "desc"];

const parseNumber = (value: string | null): number | undefined => {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const parseDate = (value: string | null): string | undefined => {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
};

const coerceSortKey = (value: string | null): BriefSortKey => {
  if (value && SORT_KEYS.includes(value as BriefSortKey)) {
    return value as BriefSortKey;
  }

  return DEFAULT_BRIEF_FILTERS.sortBy;
};

const coerceSortDirection = (value: string | null): SortDirection => {
  if (value && SORT_DIRECTIONS.includes(value as SortDirection)) {
    return value as SortDirection;
  }

  return DEFAULT_BRIEF_FILTERS.sortDirection;
};

export const parseBriefFilters = (params: URLSearchParams): BriefFilterState => {
  const types = params.getAll("type").filter(Boolean);

  return {
    types,
    payoutMin: parseNumber(params.get("payoutMin")),
    payoutMax: parseNumber(params.get("payoutMax")),
    deadlineFrom: parseDate(params.get("deadlineFrom")),
    deadlineTo: parseDate(params.get("deadlineTo")),
    buyerRatingMin: parseNumber(params.get("buyerRatingMin")),
    sortBy: coerceSortKey(params.get("sortBy")),
    sortDirection: coerceSortDirection(params.get("sortDirection")),
  };
};
