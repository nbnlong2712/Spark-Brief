import type { BriefFilterState } from "../briefs.types";

export const buildBriefSearchParams = (filters: BriefFilterState): URLSearchParams => {
  const params = new URLSearchParams();

  filters.types.forEach((type) => {
    params.append("type", type);
  });

  if (filters.payoutMin !== undefined) {
    params.set("payoutMin", String(filters.payoutMin));
  }

  if (filters.payoutMax !== undefined) {
    params.set("payoutMax", String(filters.payoutMax));
  }

  if (filters.deadlineFrom) {
    params.set("deadlineFrom", filters.deadlineFrom);
  }

  if (filters.deadlineTo) {
    params.set("deadlineTo", filters.deadlineTo);
  }

  if (filters.buyerRatingMin !== undefined) {
    params.set("buyerRatingMin", String(filters.buyerRatingMin));
  }

  params.set("sortBy", filters.sortBy);
  params.set("sortDirection", filters.sortDirection);

  return params;
};
