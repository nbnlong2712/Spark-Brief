"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TrendFilters } from "./TrendFilters";
import { TrendGrid } from "./TrendGrid";
import type { TrendRecord } from "../types";

type Props = {
  trends: TrendRecord[];
  availableDates: string[];
  currentDate: string;
  fallbackUsed: boolean;
  error?: string;
};

export const TrendExplorer = ({
  trends,
  availableDates,
  currentDate,
  fallbackUsed,
  error,
}: Props) => {
  const [filters, setFilters] = useState({ category: "all", industry: "all" });
  const router = useRouter();

  const filteredTrends = useMemo(() => {
    return trends.filter((trend) => {
      const matchCategory = filters.category === "all" || trend.category === filters.category;
      const matchIndustry = filters.industry === "all" || trend.industry === filters.industry;
      return matchCategory && matchIndustry;
    });
  }, [filters, trends]);

  return (
    <div className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/70 px-6 pb-12 pt-10 shadow-[0_40px_120px_-40px_rgba(15,23,42,0.9)] backdrop-blur-xl xl:px-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-44 left-10 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-[120px]" />
        <div className="absolute -bottom-48 right-0 h-80 w-80 rounded-full bg-sky-500/25 blur-[140px]" />
        <div className="absolute top-1/2 left-1/3 h-48 w-48 -translate-y-1/2 rounded-full bg-emerald-500/20 blur-[110px]" />
      </div>

      <div className="relative z-10 flex flex-col gap-10">
        <header className="rounded-3xl border border-white/15 bg-white/10 px-6 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] shadow-slate-900/60 backdrop-blur xl:px-8 xl:py-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-slate-200/85">
                Daily pulse
              </span>
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-white md:text-3xl">Daily AI Trend Analysis</h2>
                <p className="max-w-2xl text-sm text-slate-200/80">
                  Track the freshest creator signals, rewind to earlier drops, and line up ideas before you head back to the briefs board.
                </p>
              </div>
            </div>
            <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
              Trend date
              <select
                value={currentDate}
                onChange={(event) => {
                  const params = new URLSearchParams(window.location.search);
                  params.set("date", event.target.value);
                  router.push(`/trends?${params.toString()}`);
                }}
                className="min-w-[180px] rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-100 shadow-inner shadow-black/40 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                {availableDates.map((date) => (
                  <option key={date} value={date}>
                    {new Date(date).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl border border-rose-500/45 bg-rose-500/15 px-4 py-3 text-sm text-rose-100 shadow-inner shadow-rose-900/40">
              {error}
            </p>
          ) : null}

          {fallbackUsed ? (
            <p className="mt-3 rounded-2xl border border-amber-400/45 bg-amber-400/15 px-4 py-3 text-xs text-amber-100 shadow-inner shadow-amber-900/40">
              Showing cached or mock data while live signals are unavailable.
            </p>
          ) : null}
        </header>

        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start xl:gap-10">
          <TrendFilters
            trends={trends}
            filters={filters}
            onChange={(next) => setFilters(next)}
          />
          <section className="space-y-6 rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-inner shadow-slate-900/40 backdrop-blur xl:p-8">
            <TrendGrid trends={filteredTrends} />
          </section>
        </div>
      </div>
    </div>
  );
};

