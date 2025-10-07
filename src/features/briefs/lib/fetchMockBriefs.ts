import type {
  Brief,
  BriefQueryParams,
  BriefsResponse,
} from "../briefs.types";
import { mockBriefs } from "@/data/briefs";

const sortValueMap: Record<string, keyof Brief> = {
  payout_vnd: "payoutVnd",
  deadline_at: "deadlineAt",
  buyer_rating: "buyerRating",
};

const toBriefsResponse = (
  briefs: Brief[],
  page: number,
  pageSize: number
): BriefsResponse => {
  const start = page * pageSize;
  const end = start + pageSize;

  const pageItems = briefs.slice(start, end);
  const hasMore = briefs.length > end;

  return {
    briefs: pageItems,
    total: briefs.length,
    hasMore,
    nextPage: hasMore ? page + 1 : null,
  };
};

const compareByKey = (
  a: Brief,
  b: Brief,
  key: keyof Brief,
  ascending: boolean
) => {
  const aValue = a[key];
  const bValue = b[key];

  if (typeof aValue === "number" && typeof bValue === "number") {
    return ascending ? aValue - bValue : bValue - aValue;
  }

  if (typeof aValue === "string" && typeof bValue === "string") {
    return ascending
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue);
  }

  return 0;
};

const normalizeDateBounds = (date: string | undefined, endOfDay = false) => {
  if (!date) {
    return undefined;
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  if (endOfDay) {
    parsed.setHours(23, 59, 59, 999);
  } else {
    parsed.setHours(0, 0, 0, 0);
  }

  return parsed.toISOString();
};

export const fetchMockBriefs = ({
  page,
  pageSize,
  types,
  payoutMin,
  payoutMax,
  deadlineFrom,
  deadlineTo,
  buyerRatingMin,
  sortBy,
  sortDirection,
}: BriefQueryParams): BriefsResponse => {
  const lowerDeadline = normalizeDateBounds(deadlineFrom);
  const upperDeadline = normalizeDateBounds(deadlineTo, true);

  let results = mockBriefs.filter((brief) => brief.status !== "archived");

  if (types.length > 0) {
    results = results.filter((brief) => types.includes(brief.briefType));
  }

  if (typeof payoutMin === "number") {
    results = results.filter((brief) => brief.payoutVnd >= payoutMin);
  }

  if (typeof payoutMax === "number") {
    results = results.filter((brief) => brief.payoutVnd <= payoutMax);
  }

  if (lowerDeadline) {
    results = results.filter(
      (brief) => brief.deadlineAt >= lowerDeadline
    );
  }

  if (upperDeadline) {
    results = results.filter(
      (brief) => brief.deadlineAt <= upperDeadline
    );
  }

  if (typeof buyerRatingMin === "number") {
    results = results.filter(
      (brief) => (brief.buyerRating ?? 0) >= buyerRatingMin
    );
  }

  const key = sortValueMap[sortBy];

  if (key) {
    const ascending = sortDirection === "asc";
    results = [...results].sort((a, b) => compareByKey(a, b, key, ascending));
  }

  return toBriefsResponse(results, page, pageSize);
};
