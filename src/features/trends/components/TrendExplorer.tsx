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

export const TrendExplorer = ({ trends, availableDates, currentDate, fallbackUsed, error }: Props) => {
  const [filters, setFilters] = useState({ category: "all", industry: "all" });
  const router = useRouter();

  const filteredTrends = useMemo(() => {
    return trends.filter((trend) => {
      const matchCategory = filters.category === "all" || trend.category === filters.category;
      const matchIndustry = filters.industry === "all" || trend.industry === filters.industry;
      return matchCategory && matchIndustry;
    });
  }, [filters, trends]);

  const handleDateChange = (value: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("date", value);
    router.push(`/trends?${params.toString()}`);
  };

  const notice = error
    ? {
      className: "trend-alert trend-alert-error",
      text: error,
    }
    : fallbackUsed
      ? {
        className: "trend-alert trend-alert-info",
        text: "Live data is taking a short break. Showing curated insights until the stream resumes automatically.",
      }
      : {
        className: "trend-alert trend-alert-success",
        text: "Streaming live. We blend realtime signals with curated highlights each morning at 07:00 ICT.",
      };

  return (
    <div className="trend-explorer-shell w-full">
      <div className="trend-aurora" aria-hidden />
      <div className="trend-constellation" aria-hidden />
      <div className="trend-liquid-light" aria-hidden />
      <div className="trend-parallax-glow" aria-hidden />

      <div className="trend-shell-content relative z-10 flex flex-col gap-14 pb-16 pt-14 
      w-full max-w-none px-4 sm:px-6 md:px-8 mx-auto override-wide">
        <header className="trend-hero-panel">
          <div className="trend-hero-ornament" aria-hidden />
          <div className="flex flex-wrap items-start justify-between gap-10">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="trend-chip">Daily Pulse</span>
                <span className="trend-chip-secondary">Creator Signals</span>
                <span className="trend-chip-tertiary">Supabase Live</span>
              </div>
              <div className="space-y-4 text-balance">
                <h2 className="text-3xl font-semibold tracking-tight text-white drop-shadow-[0_6px_25px_rgba(59,130,246,0.35)] md:text-[2.6rem]">
                  Daily AI Trend Analysis
                </h2>
                <p className="max-w-3xl text-sm text-slate-200/85 md:text-[0.95rem]">
                  Carve through today&apos;s creative intel. Each pulse mixes live Supabase insight with curated sparks,
                  heat-mapped motion, palette-shifting cards, and sashaying gradients to drop you straight into concept mode.
                </p>
              </div>
            </div>

            <div className="trend-date-selector">
              <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-slate-200/75">
                Updated daily
              </span>
              <div className="trend-date-shell">
                <select
                  value={currentDate}
                  onChange={(event) => handleDateChange(event.target.value)}
                  className="trend-date-select"
                >
                  {availableDates.map((date) => (
                    <option key={date} value={date}>
                      {new Date(date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
                <span className="trend-date-glow" aria-hidden />
              </div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-slate-300/70">
                Auto-refresh 07:00 ICT
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className={notice.className}>{notice.text}</p>
          </div>
        </header>

        <div className="trend-main-grid w-full max-w-none">
          <section className="trend-grid-panel">
            <div className="trend-grid-overlay" aria-hidden />
            <TrendGrid trends={filteredTrends} />
          </section>
          <TrendFilters trends={trends} filters={filters} onChange={(next) => setFilters(next)} />
        </div>
      </div>
    </div>
  );
};

