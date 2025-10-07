import type { BriefFilterState, BriefSortKey, SortDirection } from "../briefs.types";

const DEFAULT_SORT_KEY: BriefSortKey = "deadline_at";
const DEFAULT_SORT_DIRECTION: SortDirection = "asc";

export const DEFAULT_BRIEF_FILTERS: BriefFilterState = {
  types: [],
  sortBy: DEFAULT_SORT_KEY,
  sortDirection: DEFAULT_SORT_DIRECTION,
};
