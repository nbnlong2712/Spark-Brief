"use client";

import { useMemo, useCallback } from "react";
import { useBriefFilters } from "../hooks/useBriefFilters";
import { useBriefsQuery } from "../hooks/useBriefsQuery";
import type { BriefFilterState } from "../briefs.types";
import { BriefFiltersPanel } from "./BriefFiltersPanel";
import { BriefCard } from "./BriefCard";
import { BriefCardSkeleton } from "./BriefCardSkeleton";
import { ActiveFiltersBar } from "./ActiveFiltersBar";

const SkeletonGrid = () => (
  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }, (_, index) => (
      <BriefCardSkeleton key={`brief-skeleton-${index}`} />
    ))}
  </div>
);

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-500/40 bg-white/15 p-12 text-center text-slate-100 shadow-xl shadow-sky-500/20 backdrop-blur">
    <h3 className="text-xl font-semibold tracking-tight">
      No briefs match your filters
    </h3>
    <p className="mt-3 max-w-md text-sm text-slate-200/80">
      Try remixing your filter stack or reset everything to see the full wave of opportunities.
    </p>
  </div>
);

type UpdateHandler = (update: Partial<BriefFilterState>) => void;

export const BriefsExplorer = () => {
  const { filters, updateFilters, resetFilters } = useBriefFilters();

  const handleFilterChange = useCallback<UpdateHandler>(
    (update) => {
      updateFilters(update);
    },
    [updateFilters]
  );

  const handleReset = useCallback(() => {
    resetFilters();
  }, [resetFilters]);

  const query = useBriefsQuery(filters);

  const briefs = useMemo(
    () => query.data?.pages.flatMap((page) => page.briefs) ?? [],
    [query.data]
  );

  return (
    <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-24 pt-10 text-slate-100 lg:flex-row lg:items-start lg:gap-12">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="creative-strata blur-[120px]" aria-hidden />
        <div className="creative-wave" aria-hidden />
      </div>
      <BriefFiltersPanel
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      <section className="relative flex w-full flex-col gap-8 overflow-hidden rounded-3xl border border-white/15 bg-white/10 px-6 py-8 text-slate-100 shadow-[0_45px_80px_-50px_rgba(56,189,248,0.65)] backdrop-blur-2xl md:px-8 lg:px-10">
        <div
          className="pointer-events-none absolute -right-28 top-0 h-64 w-64 rounded-full bg-sky-400/30 blur-3xl transition group-hover:scale-110"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/20 blur-[120px]"
          aria-hidden
        />

        <header className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-200 shadow-inner shadow-sky-500/25">
              Live Feed
            </span>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
                Browse Briefs
              </h1>
              <p className="mt-2 text-sm text-slate-200/80 md:text-base">
                Layer filters, chase payouts, and queue the perfect creative flow.
              </p>
            </div>
          </div>
          {query.data?.pages[0]?.total !== undefined && (
            <span className="rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-200">
              {query.data.pages[0].total.toLocaleString()} briefs live
            </span>
          )}
        </header>

        <ActiveFiltersBar filters={filters} onChange={handleFilterChange} />

        {query.isPending ? (
          <SkeletonGrid />
        ) : query.isError ? (
          <div className="rounded-3xl border border-rose-500/35 bg-rose-500/15 p-8 text-sm text-rose-100 shadow-inner shadow-rose-500/25">
            <p className="text-base font-semibold">We lost the signal.</p>
            <p className="mt-2 text-sm text-rose-100/80">
              Refresh your network and spark the feed again.
            </p>
            <button
              type="button"
              className="mt-5 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-rose-400 via-orange-400 to-amber-300 px-5 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-rose-500/40 transition hover:scale-[1.02]"
              onClick={() => query.refetch()}
            >
              Retry
            </button>
          </div>
        ) : briefs.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {briefs.map((brief) => (
                <BriefCard key={brief.id} brief={brief} />
              ))}
            </div>

            <div className="flex flex-col items-center justify-center gap-4">
              {query.hasNextPage && (
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-fuchsia-400 px-6 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-sky-500/50 transition hover:-translate-y-0.5 hover:shadow-[0_25px_45px_-20px_rgba(59,130,246,0.65)]"
                  onClick={() => query.fetchNextPage()}
                  disabled={query.isFetchingNextPage}
                >
                  {query.isFetchingNextPage ? "Loading…" : "Load more"}
                </button>
              )}

              {query.isFetchingNextPage && (
                <div className="text-xs uppercase tracking-[0.35em] text-slate-200/80">
                  Fetching more briefs…
                </div>
              )}

              {!query.hasNextPage && (
                <p className="text-xs uppercase tracking-[0.3em] text-slate-200/70">
                  You&apos;re all caught up
                </p>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
