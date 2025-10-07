"use client";

import { useCallback } from "react";
import clsx from "clsx";
import { SparklesIcon } from "@heroicons/react/24/outline";
import type { BriefFilterState } from "../briefs.types";
import {
  BRIEF_TYPE_OPTIONS,
  RATING_FILTER_OPTIONS,
  SORT_DIRECTION_OPTIONS,
  SORT_KEY_OPTIONS,
} from "../lib/briefFilterOptions";

const parseNumber = (value: string) => {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

type BriefFiltersPanelProps = {
  filters: BriefFilterState;
  onChange: (update: Partial<BriefFilterState>) => void;
  onReset: () => void;
};

export const BriefFiltersPanel = ({
  filters,
  onChange,
  onReset,
}: BriefFiltersPanelProps) => {
  const ratingSelectValue = filters.buyerRatingMin
    ? String(filters.buyerRatingMin)
    : "";

  const handleTypeToggle = useCallback(
    (type: string) => {
      const hasType = filters.types.includes(type);
      const nextTypes = hasType
        ? filters.types.filter((item) => item !== type)
        : [...filters.types, type];
      onChange({ types: nextTypes });
    },
    [filters.types, onChange]
  );

  return (
    <aside className="filter-panel sticky top-24 flex w-full flex-col gap-6 px-6 py-7 text-slate-100 lg:max-w-sm">
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-slate-100 shadow-lg shadow-blue-500/40">
            <SparklesIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold tracking-wide text-white">
              Creative Filters
            </h2>
            <p className="text-xs text-slate-300">
              Tune the feed to match your craft.
            </p>
          </div>
        </div>
        <button
          type="button"
          className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-100 transition hover:border-white/40 hover:bg-white/10"
          onClick={onReset}
          aria-label="Reset all filters"
        >
          Reset
        </button>
      </div>

      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
          Brief type
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {BRIEF_TYPE_OPTIONS.map((type) => (
            <button
              key={type}
              type="button"
              className={clsx(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300",
                filters.types.includes(type)
                  ? "border-transparent bg-gradient-to-r from-sky-400 via-indigo-400 to-fuchsia-400 text-slate-900 shadow-lg shadow-sky-500/40"
                  : "border-white/30 text-slate-100 hover:border-sky-300 hover:bg-white/10"
              )}
              onClick={() => handleTypeToggle(type)}
              aria-pressed={filters.types.includes(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="payoutMin"
            className="text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            Min payout (₫)
          </label>
          <input
            id="payoutMin"
            type="number"
            inputMode="numeric"
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-300 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            value={filters.payoutMin ?? ""}
            onChange={(event) =>
              onChange({
                payoutMin: parseNumber(event.target.value),
              })
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="payoutMax"
            className="text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            Max payout (₫)
          </label>
          <input
            id="payoutMax"
            type="number"
            inputMode="numeric"
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-300 focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            value={filters.payoutMax ?? ""}
            onChange={(event) =>
              onChange({
                payoutMax: parseNumber(event.target.value),
              })
            }
          />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="deadlineFrom"
            className="text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            Deadline from
          </label>
          <input
            id="deadlineFrom"
            type="date"
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            value={filters.deadlineFrom ?? ""}
            onChange={(event) =>
              onChange({ deadlineFrom: event.target.value || undefined })
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="deadlineTo"
            className="text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            Deadline to
          </label>
          <input
            id="deadlineTo"
            type="date"
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            value={filters.deadlineTo ?? ""}
            onChange={(event) =>
              onChange({ deadlineTo: event.target.value || undefined })
            }
          />
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <label
          htmlFor="buyerRating"
          className="text-xs font-semibold uppercase tracking-wide text-slate-300"
        >
          Minimum buyer rating
        </label>
        <select
          id="buyerRating"
          className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
          value={ratingSelectValue}
          onChange={(event) =>
            onChange({
              buyerRatingMin: parseNumber(event.target.value),
            })
          }
        >
          <option value="">All ratings</option>
          {RATING_FILTER_OPTIONS.map((rating) => (
            <option key={rating} value={rating}>
              {rating.toFixed(1)} &amp; above
            </option>
          ))}
        </select>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="sortBy"
            className="text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            Sort by
          </label>
          <select
            id="sortBy"
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            value={filters.sortBy}
            onChange={(event) =>
              onChange({
                sortBy: event.target.value as typeof filters.sortBy,
              })
            }
          >
            {SORT_KEY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="sortDirection"
            className="text-xs font-semibold uppercase tracking-wide text-slate-300"
          >
            Direction
          </label>
          <select
            id="sortDirection"
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
            value={filters.sortDirection}
            onChange={(event) =>
              onChange({
                sortDirection: event.target.value as typeof filters.sortDirection,
              })
            }
          >
            {SORT_DIRECTION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>
    </aside>
  );
};
