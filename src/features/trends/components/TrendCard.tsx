"use client";

import { useMemo } from "react";
import type { TrendRecord } from "../types";

const categoryAccent: Record<string, string> = {
  video: "from-sky-500/25 via-purple-500/25 to-fuchsia-500/25",
  image: "from-amber-400/25 via-rose-500/25 to-fuchsia-500/25",
  text: "from-emerald-400/25 via-cyan-400/25 to-sky-500/25",
  audio: "from-indigo-400/25 via-purple-400/25 to-slate-500/25",
  live: "from-orange-400/25 via-amber-400/25 to-red-500/25",
  "ai-tool": "from-purple-400/25 via-sky-500/25 to-emerald-400/25",
  general: "from-slate-600/25 via-slate-700/25 to-slate-800/25",
  ugc: "from-pink-400/25 via-fuchsia-500/25 to-sky-500/25",
};

const categoryIcon: Record<string, string> = {
  video: "??",
  image: "???",
  text: "??",
  audio: "??",
  live: "??",
  "ai-tool": "??",
  general: "?",
  ugc: "??",
};

type Props = {
  trend: TrendRecord;
};

export const TrendCard = ({ trend }: Props) => {
  const accent = useMemo(() => categoryAccent[trend.category] ?? categoryAccent.general, [trend]);
  const icon = categoryIcon[trend.category] ?? categoryIcon.general;

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/85 p-6 shadow-xl shadow-black/40 transition hover:-translate-y-1">
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent} opacity-0 transition group-hover:opacity-90`}
      />
      <div className="relative flex flex-col gap-4">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/90 shadow-inner shadow-black/60">
              <div className={`absolute inset-0 bg-gradient-to-br ${accent}`} />
              <span className="relative z-10 text-lg">{icon}</span>
            </div>
            <span className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
              {trend.category}
            </span>
          </div>
          <span className="text-xs font-semibold text-slate-300">
            Score {trend.score.toFixed(2)}
          </span>
        </header>
        <div>
          <h3 className="text-lg font-semibold text-white">{trend.title}</h3>
          <p className="mt-2 text-sm text-slate-200/85">{trend.summary}</p>
        </div>
        <dl className="grid grid-cols-2 gap-2 text-[11px] uppercase tracking-[0.2em] text-slate-400">
          <div>
            <dt className="text-slate-500">Platform</dt>
            <dd className="text-slate-200">{trend.platform}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Industry</dt>
            <dd className="text-slate-200">{trend.industry}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Type</dt>
            <dd className="text-slate-200">{trend.contentType}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Published</dt>
            <dd className="text-slate-200">{new Date(trend.publishedAt).toLocaleDateString()}</dd>
          </div>
        </dl>
        <footer className="flex items-center justify-between text-xs text-slate-200/90">
          <a
            href={trend.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sky-300 hover:text-sky-200"
          >
            View source ?
          </a>
          <div className="flex flex-wrap gap-1">
            {trend.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </footer>
      </div>
    </article>
  );
};
