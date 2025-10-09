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
    <aside className="relative min-w-[240px] rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950/95 p-6 shadow-2xl shadow-black/40">
      <div className="pointer-events-none absolute -top-24 right-0 h-40 w-40 rounded-full bg-purple-500/20 blur-2xl" />
      <div className="pointer-events-none absolute bottom-[-60px] left-6 h-32 w-32 rounded-full bg-sky-500/20 blur-2xl" />
      <div className="relative z-10 space-y-5 text-sm text-slate-200">
        <h2 className="text-lg font-semibold text-white">Filters</h2>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Category
          </span>
          <select
            value={filters.category}
            onChange={(event) => onChange({ ...filters, category: event.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 shadow-inner shadow-black/40 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400/40"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "all" ? "All categories" : category}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Industry
          </span>
          <select
            value={filters.industry}
            onChange={(event) => onChange({ ...filters, industry: event.target.value })}
            className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 shadow-inner shadow-black/40 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          >
            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry === "all" ? "All industries" : industry}
              </option>
            ))}
          </select>
        </label>
      </div>
    </aside>
  );
};
