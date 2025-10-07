import type { BriefSortKey, SortDirection } from "../briefs.types";

export const BRIEF_TYPE_OPTIONS = ["Video", "Image", "Text", "Audio"];

export const SORT_KEY_OPTIONS: { value: BriefSortKey; label: string }[] = [
  { value: "payout_vnd", label: "Payout" },
  { value: "deadline_at", label: "Deadline" },
  { value: "buyer_rating", label: "Buyer Rating" },
];

export const SORT_DIRECTION_OPTIONS: {
  value: SortDirection;
  label: string;
}[] = [
  { value: "desc", label: "High to Low" },
  { value: "asc", label: "Low to High" },
];

export const RATING_FILTER_OPTIONS = [5, 4.5, 4, 3.5, 3];
