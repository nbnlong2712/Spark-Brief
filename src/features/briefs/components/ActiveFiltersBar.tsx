"use client";

import { useMemo } from "react";
import { XMarkIcon } from "@heroicons/react/24/solid";
import type { BriefFilterState } from "../briefs.types";

type FilterChip = {
  id: string;
  label: string;
  onRemove: () => void;
};

type ActiveFiltersBarProps = {
  filters: BriefFilterState;
  onChange: (update: Partial<BriefFilterState>) => void;
};

const formatPayoutRange = (min?: number, max?: number) => {
  const format = (value: number) => `${value.toLocaleString()}₫`;

  if (typeof min === "number" && typeof max === "number") {
    return `${format(min)} → ${format(max)}`;
  }

  if (typeof min === "number") {
    return `≥ ${format(min)}`;
  }

  if (typeof max === "number") {
    return `≤ ${format(max)}`;
  }

  return null;
};

const formatDeadlineRange = (from?: string, to?: string) => {
  if (from && to) {
    return `${from} → ${to}`;
  }

  if (from) {
    return `From ${from}`;
  }

  if (to) {
    return `Until ${to}`;
  }

  return null;
};

export const ActiveFiltersBar = ({
  filters,
  onChange,
}: ActiveFiltersBarProps) => {
  const chips = useMemo<FilterChip[]>(() => {
    const items: FilterChip[] = [];

    if (filters.types.length > 0) {
      filters.types.forEach((type) => {
        items.push({
          id: `type-${type}`,
          label: `Type: ${type}`,
          onRemove: () =>
            onChange({
              types: filters.types.filter((item) => item !== type),
            }),
        });
      });
    }

    const payoutRange = formatPayoutRange(filters.payoutMin, filters.payoutMax);
    if (payoutRange) {
      items.push({
        id: "payout",
        label: `Payout ${payoutRange}`,
        onRemove: () =>
          onChange({
            payoutMin: undefined,
            payoutMax: undefined,
          }),
      });
    }

    const deadlineRange = formatDeadlineRange(
      filters.deadlineFrom,
      filters.deadlineTo
    );
    if (deadlineRange) {
      items.push({
        id: "deadline",
        label: `Deadline ${deadlineRange}`,
        onRemove: () =>
          onChange({
            deadlineFrom: undefined,
            deadlineTo: undefined,
          }),
      });
    }

    if (filters.buyerRatingMin) {
      items.push({
        id: "rating",
        label: `Buyer rating ≥ ${filters.buyerRatingMin.toFixed(1)}`,
        onRemove: () =>
          onChange({
            buyerRatingMin: undefined,
          }),
      });
    }

    return items;
  }, [filters, onChange]);

  if (chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 rounded-2xl border border-white/20 bg-white/15 p-4 text-xs font-semibold text-white shadow-inner shadow-sky-500/20 backdrop-blur">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-gradient-to-r from-white/90 to-white/70 px-4 py-1.5 text-xs font-semibold text-slate-900 shadow-lg shadow-sky-500/30 transition hover:-translate-y-0.5"
          onClick={chip.onRemove}
        >
          {chip.label}
          <XMarkIcon aria-hidden className="h-3.5 w-3.5 text-slate-600" />
          <span className="sr-only">Remove {chip.label} filter</span>
        </button>
      ))}
    </div>
  );
};
