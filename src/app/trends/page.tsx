import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TrendExplorer } from "@/features/trends/components/TrendExplorer";
import { getCachedTrends, listAvailableTrendDates } from "@/features/trends/lib/trendService";
import { SiteHeader } from "@/components/SiteHeader";
import Link from "next/link";

type PageProps = {
  searchParams?: {
    date?: string;
  };
};

const TrendsContent = async ({ date }: { date: string }) => {
  const [availableDates, result] = await Promise.all([
    listAvailableTrendDates(),
    getCachedTrends(date),
  ]);

  const dates = availableDates.length > 0 ? availableDates : [date];
  if (!dates.includes(date) && dates.length > 0) {
    redirect(`/trends?date=${dates[0]}`);
  }

  return (
    <TrendExplorer
      trends={result.trends}
      availableDates={dates}
      currentDate={date}
      fallbackUsed={Boolean(result.error)}
      error={result.error}
    />
  );
};

const TrendsPage = async ({ searchParams }: PageProps) => {
  const today = new Date().toISOString().slice(0, 10);
  const requested = searchParams?.date ?? today;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden hero-gradient pb-32 pt-10">
        <div className="absolute inset-0">
          <div className="hero-aurora absolute inset-0" />
          <div className="hero-starry-layer absolute inset-0" />
          <div className="absolute -left-20 top-12 h-64 w-64 animate-float rounded-full bg-fuchsia-500/30 blur-3xl" />
          <div className="absolute -right-24 bottom-16 h-72 w-72 animate-pulse-glow rounded-full bg-amber-400/30 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-b from-transparent via-slate-950/60 to-slate-950" />
        </div>

        <div className="relative mx-auto flex w-full max-w-[90vw] flex-col gap-14 px-6 md:px-10 lg:px-16 xl:max-w-[1400px]">
          <SiteHeader />
          <div className="max-w-3xl space-y-5 text-white">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-slate-900/80 shadow shadow-sky-500/25 ring-1 ring-white/40 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Story F-DISC-02
            </p>
            <h1 className="text-4xl font-bold md:text-5xl">Daily AI Trend Analyzer</h1>
            <p className="text-base text-slate-100/85 md:text-lg">
              Explore 10+ creator-ready trends every day. Each insight comes with links, context, and credibility so you can dream up the next viral drop without leaving SparkBrief.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-200/80">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 uppercase tracking-[0.3em]">
                curated by spark ai
              </span>
              <Link
                href="/(creator)/briefs"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Browse briefs
              </Link>
            </div>
          </div>
        </div>

        <div className="relative mx-auto mt-6 w-full max-w-[calc(100vw-3rem)] px-4 sm:px-6 md:px-8 lg:px-10 xl:max-w-[1520px]">
          <Suspense
            fallback={
              <div className="rounded-[32px] border border-white/10 bg-white/10 px-6 py-8 text-sm text-slate-200 shadow-xl shadow-slate-900/40 backdrop-blur">
                Loading trends...
              </div>
            }
          >
            {/* @ts-expect-error Async Server Component */}
            <TrendsContent date={requested} />
          </Suspense>
        </div>
      </section>
    </main>
  );
};

export default TrendsPage;
