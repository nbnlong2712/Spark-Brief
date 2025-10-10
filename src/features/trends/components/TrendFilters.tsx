"use client";

import { useMemo } from "react";
import type { TrendRecord } from "../types";

type FilterState = {
  category: string;
  industry: string;
};

type Props = {
  trends: TrendRecord[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
};

export const TrendFilters = ({ trends, filters, onChange }: Props) => {
  const categories = useMemo(() => {
    const set = new Set<string>(["all"]);
    trends.forEach((trend) => set.add(trend.category));
    return Array.from(set);
  }, [trends]);

  const industries = useMemo(() => {
    const set = new Set<string>(["all"]);
    trends.forEach((trend) => set.add(trend.industry));
    return Array.from(set);
  }, [trends]);

  return (
    <aside className="trend-filter-shell">
      <div className="trend-filter-glow" aria-hidden />
      <div className="trend-filter-grid" aria-hidden />
      <div className="relative z-10 space-y-6 text-sm text-slate-50">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold tracking-wide">Filters</h2>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-300/80">
            Drift through by focus or industry pulse
          </p>
        </div>

        <label className="trend-filter-field">
          <span className="trend-filter-label">Category</span>
          <div className="trend-filter-select">
            <select
              value={filters.category}
              onChange={(event) => onChange({ ...filters, category: event.target.value })}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "all" ? "All categories" : category}
                </option>
              ))}
            </select>
            <span aria-hidden className="trend-filter-select-glow" />
          </div>
        </label>

        <label className="trend-filter-field">
          <span className="trend-filter-label">Industry</span>
          <div className="trend-filter-select">
            <select
              value={filters.industry}
              onChange={(event) => onChange({ ...filters, industry: event.target.value })}
            >
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry === "all" ? "All industries" : industry}
                </option>
              ))}
            </select>
            <span aria-hidden className="trend-filter-select-glow" />
          </div>
        </label>

        <button
          type="button"
          onClick={() => onChange({ category: "all", industry: "all" })}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-slate-200 transition hover:border-white/20 hover:text-white"
        >
          Reset filters
        </button>
      </div>
    </aside>
  );
};
