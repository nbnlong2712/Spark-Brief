"use client";

import { useMemo } from "react";
import clsx from "clsx";
import {
  ArrowTrendingUpIcon,
  ClockIcon,
  HandThumbDownIcon,
  HandThumbUpIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import type { MatchWithBrief } from "../types";

type FeedbackIntent = "positive" | "saved" | "negative" | "not_interested";

type MatchCardProps = {
  match: MatchWithBrief;
  disabled?: boolean;
  onFeedback: (feedback: FeedbackIntent, reason?: string) => void;
};

const formatCurrency = (value: number) => {
  if (!value) {
    return "—";
  }
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
};

const formatDate = (value: string) => {
  if (!value) {
    return "—";
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

export const MatchCard = ({ match, disabled = false, onFeedback }: MatchCardProps) => {
  const confidence = useMemo(() => Math.round(match.score * 100), [match.score]);

  const topFactors = useMemo(() => {
    const sorted = [...match.explanation.factors].sort(
      (a, b) => b.weight * b.score - a.weight * a.score
    );
    return sorted.slice(0, 4);
  }, [match.explanation.factors]);

  const meta = [
    {
      label: "Platform",
      value: match.brief.platform ? match.brief.platform.toUpperCase() : "—",
    },
    {
      label: "Payout",
      value: formatCurrency(match.brief.payoutVnd),
    },
    {
      label: "Deadline",
      value: formatDate(match.brief.deadlineAt),
    },
    {
      label: "Status",
      value: match.dismissed ? "Dismissed" : match.applied ? "Applied" : "Open",
    },
  ];

  const handlePositive = () => onFeedback("positive");
  const handleSaved = () => onFeedback("saved");
  const handleNegative = () => onFeedback("not_interested");

  return (
    <article
      className={clsx(
        "relative flex flex-col gap-6 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-lg shadow-slate-950/40 backdrop-blur-xl transition duration-300",
        "hover:border-cyan-400/40 hover:shadow-sky-500/30",
        disabled && "pointer-events-none opacity-70"
      )}
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sky-500/15 via-fuchsia-500/10 to-emerald-500/10 opacity-75" />
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-950/60 ring-1 ring-slate-500/40 shadow-inner shadow-sky-500/30">
            <span className="text-2xl font-semibold text-cyan-300">{confidence}</span>
            <span className="absolute bottom-2 text-[10px] uppercase tracking-[0.28em] text-cyan-200/70">
              CONF
            </span>
          </div>
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-200/70">
              <SparklesIcon className="h-4 w-4 text-sky-300" />
              Match #{match.rank}
            </p>
            <h3 className="text-xl font-semibold text-white drop-shadow-lg">{match.brief.title}</h3>
          </div>
        </div>
        <div className="grid gap-2 text-xs uppercase tracking-[0.25em] text-slate-200/70">
          <div className="flex items-center gap-2">
            <ArrowTrendingUpIcon className="h-4 w-4 text-emerald-300" />
            <span>{match.explanation.summary}</span>
          </div>
          <div className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4 text-slate-300/80" />
            <span>{new Date(match.generatedAt).toLocaleString()}</span>
          </div>
        </div>
      </header>

      <dl className="grid gap-3 text-sm text-slate-200 md:grid-cols-4">
        {meta.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <dt className="text-[11px] uppercase tracking-[0.3em] text-slate-300/60">{item.label}</dt>
            <dd className="text-[15px] font-semibold text-white">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 shadow-inner shadow-slate-950/40">
        <h4 className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300/60">
          Why you’re seeing this match
        </h4>
        <ul className="mt-4 space-y-3">
          {topFactors.map((factor) => (
            <li key={factor.key} className="space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-200/90">
                <span className="font-semibold text-white">{factor.label}</span>
                <span className="text-[13px] text-slate-200/70">
                  {(factor.score * 100).toFixed(0)} · weight {(factor.weight * 100).toFixed(0)}%
                </span>
              </div>
              <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-800/70">
                <div
                  className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 via-fuchsia-400 to-emerald-400"
                  style={{ width: `${Math.min(factor.score * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-300/80">{factor.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handlePositive}
          disabled={disabled}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-400/90 px-4 py-2 text-sm font-semibold text-emerald-950 shadow shadow-emerald-500/40 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-400/40 disabled:opacity-50"
        >
          <HandThumbUpIcon className="h-4 w-4" />
          Interested
        </button>
        <button
          type="button"
          onClick={handleSaved}
          disabled={disabled}
          className="inline-flex items-center gap-2 rounded-full border border-sky-400/60 px-4 py-2 text-sm font-semibold text-sky-200 shadow shadow-sky-500/30 transition hover:-translate-y-0.5 hover:bg-sky-500/20 hover:text-white disabled:opacity-50"
        >
          <SparklesIcon className="h-4 w-4" />
          Save for later
        </button>
        <button
          type="button"
          onClick={handleNegative}
          disabled={disabled}
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 shadow shadow-slate-950/40 transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <HandThumbDownIcon className="h-4 w-4" />
          Not interested
        </button>
      </footer>
    </article>
  );
};
