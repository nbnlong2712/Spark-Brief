import { TrendCard, TrendCardProps } from "./TrendCard";
import type { TrendRecord } from "../types";

type TrendGridProps = {
  trends: TrendRecord[];
  size?: TrendCardProps["size"];
};

const coerceVariant = (category: string | undefined): TrendCardProps["variant"] => {
  if (!category) return "general";
  const normalized = category.toLowerCase();
  if (["video", "image", "text"].includes(normalized)) {
    return normalized as TrendCardProps["variant"];
  }

  if (normalized === "audio" || normalized === "live" || normalized === "ai-tool" || normalized === "ugc") {
    return normalized as TrendCardProps["variant"];
  }

  return "general";
};

export const TrendGrid = ({ trends, size = "md" }: TrendGridProps) => {
  if (trends.length === 0) {
    return (
      <p className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-sm leading-relaxed text-slate-200 shadow-inner shadow-slate-900/35">
        No trend insights for this selection yet. Choose another date or relax your filters to keep exploring.
      </p>
    );
  }

  return (
    <div className="trend-card-grid">
      {trends.map((trend) => {
        const variant = coerceVariant(trend.category);
        const categories = [trend.category].filter(Boolean);
        const platforms = [trend.platform].filter(Boolean);
        const cardTags = Array.from(new Set([...(trend.tags ?? []), trend.industry].filter(Boolean)));

        return (
          <TrendCard
            key={trend.id}
            variant={variant}
            title={trend.title}
            description={trend.summary}
            imageUrl={(trend as { imageUrl?: string }).imageUrl}
            score={trend.score}
            categories={categories}
            platforms={platforms}
            tags={cardTags}
            contentType={trend.contentType}
            publishedAt={trend.publishedAt}
            href={trend.sourceUrl}
            size={size}
          />
        );
      })}
    </div>
  );
};
