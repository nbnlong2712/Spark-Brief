import { TrendCard } from "./TrendCard";
import type { TrendRecord } from "../types";

type Props = {
  trends: TrendRecord[];
};

export const TrendGrid = ({ trends }: Props) => {
  if (trends.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 text-sm text-slate-200">
        No trend insights available for this day. Try selecting another date or check back later.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
      {trends.map((trend) => (
        <TrendCard key={trend.id} trend={trend} />
      ))}
    </div>
  );
};
