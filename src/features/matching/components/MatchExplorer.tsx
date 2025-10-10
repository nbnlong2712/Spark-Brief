"use client";

import { useMemo, useState, useTransition } from "react";
import { useMutation } from "@tanstack/react-query";
import { MatchCard } from "./MatchCard";
import type { CreatorProfile, MatchWithBrief } from "../types";

type MatchExplorerProps = {
  creator: CreatorProfile;
  matches: MatchWithBrief[];
  fallbackUsed: boolean;
  error?: string;
};

type FeedbackIntent = "positive" | "saved" | "negative" | "not_interested";

const feedbackLabel: Record<FeedbackIntent, string> = {
  positive: "Marked as interested",
  saved: "Saved for later",
  negative: "Marked as negative",
  not_interested: "Marked as not interested",
};

export const MatchExplorer = ({
  creator,
  matches,
  fallbackUsed,
  error,
}: MatchExplorerProps) => {
  const [platformFilter, setPlatformFilter] = useState("all");
  const [minConfidence, setMinConfidence] = useState(0.45);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [banner, setBanner] = useState<string | null>(null);
  const [isTransitioning, startTransition] = useTransition();

  const platforms = useMemo(() => {
    const values = new Set<string>();
    matches.forEach((match) => {
      if (match.brief.platform) {
        values.add(match.brief.platform.toLowerCase());
      }
    });
    return ["all", ...Array.from(values)];
  }, [matches]);

  const visibleMatches = useMemo(() => {
    return matches
      .filter((match) => match.score >= minConfidence)
      .filter((match) =>
        platformFilter === "all"
          ? true
          : match.brief.platform.toLowerCase() === platformFilter
      )
      .filter((match) => !dismissed.has(match.briefId));
  }, [matches, minConfidence, platformFilter, dismissed]);

  const mutation = useMutation({
    mutationFn: async ({
      briefId,
      feedback,
      reason,
    }: {
      briefId: string;
      feedback: FeedbackIntent;
      reason?: string;
    }) => {
      const response = await fetch("/api/matches/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorId: creator.id,
          briefId,
          feedback,
          reason,
        }),
      });
      return response.json();
    },
  });

  const handleFeedback = (briefId: string, feedback: FeedbackIntent) => {
    mutation.mutate(
      { briefId, feedback },
      {
        onSuccess: (result: { fromMock?: boolean; error?: string }) => {
          startTransition(() => {
            if (feedback === "not_interested") {
              setDismissed((prev) => {
                const next = new Set(prev);
                next.add(briefId);
                return next;
              });
            }
            if (result?.error) {
              setBanner(`Saved locally: ${result.error}`);
            } else {
              setBanner(feedbackLabel[feedback]);
            }
          });
        },
        onError: () => {
          startTransition(() => {
            setBanner("Unable to reach feedback service, retry later.");
          });
        },
      }
    );
  };

  const resetFilters = () => {
    setPlatformFilter("all");
    setMinConfidence(0.65);
    setDismissed(new Set());
  };

  return (
    <div className="relative flex w-full flex-col gap-12">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-900/80 via-slate-950/70 to-cyan-950/80" />
      <div className="match-veil absolute inset-0 -z-10" aria-hidden />

      <header className="space-y-6">
        <div className="inline-flex items-center gap-3 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-slate-200/80 shadow-lg shadow-slate-900/40">
          Creator Recommendations
        </div>
        <div className="space-y-4 text-white">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Smart matchmaking for {creator.displayName}
          </h2>
          <p className="max-w-3xl text-base text-slate-200/85 md:text-lg">
            We scan live briefs, your skills, and recent performance to surface the 5-10 opportunities with the highest confidence score. Provide feedback to keep the engine sharp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-200/75">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/20 px-3 py-1 text-emerald-200">
            {visibleMatches.length} matches above {Math.round(minConfidence * 100)}%
          </span>
          {fallbackUsed && (
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3 py-1 text-amber-100">
              Using mock data until Supabase is connected
            </span>
          )}
          {error && (
            <span className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-3 py-1 text-rose-100">
              {error}
            </span>
          )}
          {banner && (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-white">
              {banner}
            </span>
          )}
        </div>
      </header>

      <section className="grid gap-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-inner shadow-slate-950/50 backdrop-blur">
        <div className="grid gap-4 md:grid-cols-[max-content,1fr] md:items-center">
          <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300/70">
            Minimum confidence
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={0.4}
              max={0.95}
              step={0.05}
              value={minConfidence}
              onChange={(event) => setMinConfidence(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-sky-400"
            />
            <span className="w-16 text-right text-sm font-semibold text-white">
              {Math.round(minConfidence * 100)}%
            </span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[max-content,1fr] md:items-center">
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300/70">
            Platform focus
          </span>
          <div className="flex flex-wrap gap-3">
            {platforms.map((platform) => {
              const isActive = platformFilter === platform;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setPlatformFilter(platform)}
                  className={
                    isActive
                      ? "rounded-full bg-sky-400/90 px-4 py-2 text-sm font-semibold text-slate-900 shadow shadow-sky-500/40"
                      : "rounded-full border border-white/20 px-4 py-2 text-sm text-slate-200 transition hover:border-sky-400/60 hover:text-white"
                  }
                >
                  {platform === "all" ? "All platforms" : platform}
                </button>
              );
            })}
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto rounded-full border border-white/15 px-4 py-2 text-sm text-slate-200 hover:border-white/40 hover:text-white"
            >
              Reset filters
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {visibleMatches.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-slate-900/60 p-10 text-center text-slate-200/75">
            No matches at this confidence. Try lowering the threshold or changing filters.
          </div>
        ) : (
          visibleMatches.map((match) => (
            <MatchCard
              key={match.briefId}
              match={match}
              disabled={mutation.isPending || isTransitioning}
              onFeedback={(intent) => handleFeedback(match.briefId, intent)}
            />
          ))
        )}
      </section>
    </div>
  );
};
