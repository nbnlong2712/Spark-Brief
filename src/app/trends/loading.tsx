import { SiteHeader } from "@/components/SiteHeader";

const TrendsLoading = () => {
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
            <div className="inline-flex h-8 w-48 items-center justify-start rounded-full bg-white/15 px-4" />
            <div className="h-10 w-72 rounded-lg bg-white/20" />
            <div className="h-5 w-full max-w-xl rounded-lg bg-white/10" />
            <div className="flex flex-wrap gap-3">
              <div className="h-9 w-40 rounded-full bg-white/10" />
              <div className="h-9 w-32 rounded-full bg-white/10" />
            </div>
          </div>

          <div className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-[0_40px_120px_-40px_rgba(15,23,42,0.6)] backdrop-blur-xl animate-pulse">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5" />
            <div className="relative z-10 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
              <div className="space-y-4 rounded-3xl border border-white/10 bg-white/10 p-6">
                <div className="h-4 w-24 rounded bg-white/20" />
                <div className="space-y-3">
                  <div className="h-11 w-full rounded-2xl bg-white/10" />
                  <div className="h-11 w-full rounded-2xl bg-white/10" />
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-24 w-full rounded-3xl border border-white/10 bg-white/10" />
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="h-48 rounded-3xl border border-white/10 bg-white/10" />
                  <div className="h-48 rounded-3xl border border-white/10 bg-white/10" />
                  <div className="h-48 rounded-3xl border border-white/10 bg-white/10" />
                  <div className="h-48 rounded-3xl border border-white/10 bg-white/10" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default TrendsLoading;
