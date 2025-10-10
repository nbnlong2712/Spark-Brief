"use client";

const LoadingBriefDetails = () => {
  return (
    <main className="min-h-screen bg-slate-950 pb-20 text-slate-100">
      <div className="mx-auto w-full max-w-[1100px] px-6 py-10 md:px-10 lg:px-16">
        <div className="animate-pulse space-y-6">
          <div className="h-12 w-52 rounded-full bg-slate-800/80" />
          <div className="h-10 w-3/4 rounded-full bg-slate-800/70" />
          <div className="h-24 rounded-3xl bg-slate-900/70" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-32 rounded-3xl bg-slate-900/70" />
            <div className="h-32 rounded-3xl bg-slate-900/70" />
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoadingBriefDetails;
