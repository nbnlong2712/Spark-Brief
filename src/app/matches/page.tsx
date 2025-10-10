import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { MatchExplorer } from "@/features/matching/components/MatchExplorer";
import {
  DEFAULT_MATCHMAKING_CREATOR_ID,
  fetchMatchesForCreator,
} from "@/features/matching/lib/matchingService";

type PageProps = {
  searchParams?: {
    creatorId?: string;
    limit?: string;
  };
};

const MatchesContent = async ({
  creatorId,
  limit,
}: {
  creatorId: string;
  limit?: number;
}) => {
  const result = await fetchMatchesForCreator(creatorId, limit ?? 10);

  return (
    <MatchExplorer
      creator={result.creator}
      matches={result.matches}
      fallbackUsed={result.fromMock}
      error={result.error}
    />
  );
};

const MatchesPage = async ({ searchParams }: PageProps) => {
  const creatorId =
    searchParams?.creatorId ?? DEFAULT_MATCHMAKING_CREATOR_ID;
  const limit =
    searchParams?.limit && Number.isFinite(Number(searchParams.limit))
      ? Number(searchParams.limit)
      : undefined;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden pb-28 pt-10">
        <div className="absolute inset-0">
          <div className="creator-veil absolute inset-0" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-900 via-slate-900/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
          <div className="absolute -left-24 top-12 h-60 w-60 rounded-full bg-sky-500/30 blur-3xl" />
          <div className="absolute -right-20 top-32 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-3xl" />
          <div className="absolute left-1/4 top-1/3 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
        </div>

        <div className="relative mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-6 md:px-10 lg:px-16">
          <SiteHeader />
          <div className="space-y-4 text-white md:max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-slate-900/80 shadow shadow-cyan-500/30 ring-1 ring-white/40 backdrop-blur">
              Story F-DISC-03
            </p>
            <h1 className="text-4xl font-bold md:text-5xl">Personalized Matches</h1>
            <p className="text-base text-slate-100/85 md:text-lg">
              We compute a confidence score across skills, performance, payout fit, and niche alignment so you can zero in on briefs that feel built for you.
            </p>
          </div>
        </div>

        <div className="relative mx-auto mt-10 w-full max-w-[1200px] px-6 md:px-10 lg:px-16">
          <Suspense
            fallback={
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 px-6 py-10 text-center text-sm text-slate-200 shadow-lg shadow-slate-950/40 backdrop-blur">
                Loading creator matches…
              </div>
            }
          >
            {/* @ts-expect-error Async Server Component */}
            <MatchesContent creatorId={creatorId} limit={limit} />
          </Suspense>
        </div>
      </section>
    </main>
  );
};

export default MatchesPage;
