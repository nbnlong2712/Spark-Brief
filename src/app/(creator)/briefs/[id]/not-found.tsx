import Link from "next/link";

const BriefNotFound = () => {
  return (
    <main className="min-h-screen bg-slate-950 pb-20 text-slate-100">
      <div className="mx-auto flex h-full w-full max-w-[900px] flex-col items-center justify-center gap-6 px-6 py-24 text-center">
        <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-slate-300/75">
          Brief unavailable
        </span>
        <h1 className="text-3xl font-semibold text-white md:text-4xl">We couldn&apos;t find that brief</h1>
        <p className="max-w-2xl text-sm text-slate-300/80">
          The brief may have been removed or you no longer have access. Try browsing live briefs to find a
          similar opportunity.
        </p>
        <Link
          href="/(creator)/briefs"
          className="rounded-full bg-cyan-400 px-5 py-2 text-sm font-semibold text-cyan-950 shadow shadow-cyan-500/40 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/45"
        >
          Back to briefs
        </Link>
      </div>
    </main>
  );
};

export default BriefNotFound;
