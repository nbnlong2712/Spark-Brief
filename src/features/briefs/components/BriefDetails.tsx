"use client";

import { useMemo, useState, useTransition } from "react";
import clsx from "clsx";
import { BookmarkIcon, BookmarkSlashIcon, PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { formatCurrency } from "../lib/formatCurrency";
import { formatDate } from "../lib/formatDate";
import type { BriefDetail } from "../briefs.types";

type BriefDetailsProps = {
  brief: BriefDetail;
  creatorId: string;
  fallbackUsed: boolean;
  error?: string;
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-3xl border border-white/10 bg-slate-900/50 p-6 shadow-lg shadow-slate-950/40 backdrop-blur">
    <h2 className="text-lg font-semibold text-white">{title}</h2>
    <div className="mt-4 space-y-4 text-sm text-slate-200">{children}</div>
  </section>
);

const AcceptanceList = ({ sections }: { sections: BriefDetail["acceptance"] }) => {
  if (!sections.length) {
    return (
      <p className="text-sm text-slate-300/80">
        Acceptance criteria will be provided by the buyer after you express interest.
      </p>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {sections.map((section) => (
        <div key={section.title}>
          <h3 className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">
            {section.title}
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            {section.items.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

const ExamplesList = ({ brief }: { brief: BriefDetail }) => {
  if (!brief.examples.length) {
    return (
      <p className="text-sm text-slate-300/80">
        No reference examples provided yet. You can request inspiration from the buyer after applying.
      </p>
    );
  }

  return (
    <ul className="space-y-4 text-sm text-slate-200">
      {brief.examples.map((example) => (
        <li key={example.id} className="rounded-2xl border border-white/5 bg-white/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-white">{example.title}</p>
              {example.description && (
                <p className="mt-1 text-sm text-slate-300/80">{example.description}</p>
              )}
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300/80">
              {example.type}
            </span>
          </div>
          {example.url && (
            <a
              href={example.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center text-sm font-semibold text-cyan-300 underline decoration-cyan-500/60 underline-offset-4 transition hover:text-cyan-200"
            >
              Open reference
            </a>
          )}
        </li>
      ))}
    </ul>
  );
};

const buyerRatingLabel = (rating: number | null) => {
  if (!rating) {
    return "No ratings yet";
  }
  return `${rating.toFixed(1)} / 5.0`;
};

export const BriefDetails = ({ brief, creatorId, fallbackUsed, error }: BriefDetailsProps) => {
  const [saved, setSaved] = useState(brief.saved);
  const [applicationStatus, setApplicationStatus] = useState(brief.applyStatus);
  const [banner, setBanner] = useState<string | null>(error ?? null);
  const [isSaving, startSaving] = useTransition();
  const [isApplying, startApplying] = useTransition();

  const metaList = useMemo(
    () => [
      { label: "Payout", value: formatCurrency(brief.payoutVnd) },
      { label: "Deadline", value: formatDate(brief.deadlineAt) },
      { label: "Platform", value: brief.platform.toUpperCase() },
      { label: "Status", value: brief.status },
    ],
    [brief]
  );

  const handleToggleSave = (next: boolean) => {
    startSaving(() => {
      fetch(`/api/briefs/${brief.id}/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          creatorId,
          saved: next,
        }),
      })
        .then(async (response) => {
          const result = await response.json().catch(() => ({}));
          if (!response.ok && !result?.ok) {
            throw new Error(result?.error ?? "Unable to save brief.");
          }
          setSaved(result.saved ?? next);
          setBanner(result.message ?? (result.fromMock ? "Saved locally." : "Brief saved for later."));
        })
        .catch((requestError: unknown) => {
          setBanner(
            requestError instanceof Error
              ? requestError.message
              : "Unable to update saved status right now."
          );
        });
    });
  };

  const handleApply = () => {
    if (applicationStatus !== "idle") {
      setBanner("You have already expressed interest in this brief.");
      return;
    }

    startApplying(() => {
      fetch(`/api/briefs/${brief.id}/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          creatorId,
        }),
      })
        .then(async (response) => {
          const result = await response.json().catch(() => ({}));
          if (!response.ok && !result?.ok) {
            throw new Error(result?.error ?? "Unable to submit interest.");
          }
          const nextStatus = (result.status as BriefDetail["applyStatus"]) ?? "claimed";
          setApplicationStatus(nextStatus);
          setBanner(
            result.message ?? "Interest submitted! The buyer will review and follow up by email."
          );
        })
        .catch((requestError: unknown) => {
          setBanner(
            requestError instanceof Error
              ? requestError.message
              : "Unable to submit interest right now."
          );
        });
    });
  };

  return (
    <div className="relative flex flex-col gap-10 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 opacity-90" />
      <div className="absolute inset-0 -z-10 blur-3xl">
        <div className="creator-veil" aria-hidden />
      </div>

      <header className="rounded-3xl border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-slate-950/60 backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-200/80">
              Brief Detail
              {fallbackUsed && (
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-100">
                  Mock data
                </span>
              )}
            </div>
            <h1 className="text-3xl font-semibold text-white md:text-4xl">{brief.title}</h1>
            <p className="max-w-3xl text-base text-slate-200/80 md:text-lg">{brief.objective}</p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleToggleSave(!saved)}
              disabled={isSaving}
              className={clsx(
                "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition",
                saved
                  ? "bg-emerald-400/90 text-emerald-950 shadow shadow-emerald-500/40 hover:bg-emerald-300"
                  : "border border-white/20 bg-white/5 text-white hover:border-cyan-300/50 hover:text-cyan-200"
              )}
            >
              {saved ? (
                <>
                  <BookmarkSlashIcon className="h-4 w-4" />
                  Remove from saved
                </>
              ) : (
                <>
                  <BookmarkIcon className="h-4 w-4" />
                  Save for later
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={isApplying || applicationStatus !== "idle"}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-cyan-950 shadow shadow-cyan-500/40 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/45 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <PaperAirplaneIcon className="h-4 w-4" />
              {applicationStatus === "idle" ? "Submit interest" : "Application sent"}
            </button>
          </div>
        </div>

        <dl className="mt-8 grid gap-4 md:grid-cols-4">
          {metaList.map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/5 bg-white/5 p-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-300/70">
                {item.label}
              </dt>
              <dd className="mt-2 text-lg font-semibold text-white">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 rounded-2xl border border-white/5 bg-white/5 p-5 text-sm text-slate-200">
          <h2 className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-300/70">
            Licensing Terms
          </h2>
          <p className="mt-2 leading-relaxed">{brief.licenseTerms}</p>
          <p className="mt-3 text-xs text-slate-400/90">
            Payment timeline: {brief.paymentTimeline}
          </p>
        </div>
      </header>

      {banner && (
        <div className="rounded-3xl border border-white/10 bg-amber-500/20 px-6 py-4 text-sm text-amber-100 shadow shadow-amber-500/30">
          {banner}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-8">
          <Section title="Requirements & Acceptance">
            <AcceptanceList sections={brief.acceptance} />
          </Section>
          <Section title="References & Examples">
            <ExamplesList brief={brief} />
          </Section>
          <Section title="Assets & Categories">
            <div className="flex flex-wrap gap-3 text-sm">
              {brief.assetTypes.map((asset) => (
                <span
                  key={asset}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-100"
                >
                  {asset}
                </span>
              ))}
              {brief.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </Section>
        </div>

        <aside className="flex flex-col gap-8">
          <Section title="Buyer information">
            <div className="space-y-3 text-sm text-slate-200">
              <p className="text-base font-semibold text-white">{brief.buyer.displayName}</p>
              <p className="text-sm text-slate-300/80">
                Trust score: <strong>{brief.buyer.trustScore}</strong> · Rank level{" "}
                <strong>{brief.buyer.rankLevel}</strong>
              </p>
              <p className="text-sm text-slate-300/80">
                Rating: <strong>{buyerRatingLabel(brief.buyer.rating)}</strong>
              </p>
              <p className="text-sm text-slate-300/80">
                Briefs published: <strong>{brief.buyer.totalBriefs ?? "—"}</strong>
              </p>
            </div>
          </Section>
          <Section title="Next steps">
            <ol className="list-decimal space-y-3 pl-5 text-sm text-slate-200">
              <li>Review acceptance criteria and confirm you meet delivery expectations.</li>
              <li>Save the brief if you need more time to plan or gather questions.</li>
              <li>Submit interest to open a conversation with the buyer.</li>
            </ol>
          </Section>
        </aside>
      </div>
    </div>
  );
};
