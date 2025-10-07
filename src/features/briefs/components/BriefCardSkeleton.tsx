"use client";

export const BriefCardSkeleton = () => (
  <div className="card-glow relative overflow-hidden rounded-3xl p-6 shadow-[0_35px_60px_-45px_rgba(59,130,246,0.5)]">
    <div className="card-sheen animate-pulse" aria-hidden />
    <div className="sparkle-grid opacity-20" aria-hidden />
    <div className="animate-pulse space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="h-6 w-28 rounded-full bg-white/30" />
        <div className="h-7 w-24 rounded-full bg-white/40" />
      </div>
      <div className="space-y-3">
        <div className="h-5 w-3/4 rounded-lg bg-white/30" />
        <div className="h-5 w-1/2 rounded-lg bg-white/20" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="h-4 rounded bg-white/20" />
        <div className="h-4 rounded bg-white/20" />
        <div className="h-4 rounded bg-white/10" />
        <div className="h-4 rounded bg-white/10" />
      </div>
    </div>
  </div>
);
