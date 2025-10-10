import clsx from "clsx";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import type { TrendCategory } from "../types";

export type TrendCardSize = "sm" | "md" | "lg";
export type TrendVariant = TrendCategory | "video" | "image" | "text";

export type TrendCardProps = {
  variant: TrendVariant;
  title: string;
  description: string;
  imageUrl?: string;
  score?: number;
  categories?: string[];
  platforms?: string[];
  tags?: string[];
  contentType?: string;
  publishedAt?: string;
  href?: string;
  size?: TrendCardSize;
  className?: string;
};

type TrendCardSkeletonProps = {
  size?: TrendCardSize;
  className?: string;
};

type ThemeConfig = {
  badgeClass: string;
  scoreClass: string;
  scoreText: string;
  tagClass: string;
  fallbackImage: string;
};

const VARIANT_THEME: Record<TrendVariant | "default", ThemeConfig> = {
  video: {
    badgeClass: "border-sky-300/50 bg-sky-500/20 text-sky-100",
    scoreClass: "bg-sky-900/60",
    scoreText: "text-sky-100",
    tagClass: "border-sky-300/25 text-sky-200",
    fallbackImage:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1200&q=70",
  },
  image: {
    badgeClass: "border-rose-300/50 bg-rose-500/20 text-rose-100",
    scoreClass: "bg-rose-900/60",
    scoreText: "text-rose-100",
    tagClass: "border-rose-300/20 text-rose-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1200&q=70",
  },
  text: {
    badgeClass: "border-emerald-300/50 bg-emerald-500/20 text-emerald-100",
    scoreClass: "bg-emerald-900/60",
    scoreText: "text-emerald-100",
    tagClass: "border-emerald-300/20 text-emerald-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=1200&q=70",
  },
  audio: {
    badgeClass: "border-indigo-300/40 bg-indigo-500/20 text-indigo-100",
    scoreClass: "bg-indigo-900/60",
    scoreText: "text-indigo-100",
    tagClass: "border-indigo-300/20 text-indigo-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=70",
  },
  live: {
    badgeClass: "border-orange-300/40 bg-orange-500/20 text-orange-100",
    scoreClass: "bg-orange-900/60",
    scoreText: "text-orange-100",
    tagClass: "border-orange-300/20 text-orange-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=70",
  },
  "ai-tool": {
    badgeClass: "border-purple-300/40 bg-purple-500/20 text-purple-100",
    scoreClass: "bg-purple-900/60",
    scoreText: "text-purple-100",
    tagClass: "border-purple-300/20 text-purple-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1581091870627-3c54c02c6a43?auto=format&fit=crop&w=1200&q=70",
  },
  ugc: {
    badgeClass: "border-pink-300/45 bg-pink-500/20 text-pink-100",
    scoreClass: "bg-pink-900/60",
    scoreText: "text-pink-100",
    tagClass: "border-pink-300/20 text-pink-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=70",
  },
  general: {
    badgeClass: "border-slate-300/40 bg-slate-600/25 text-slate-100",
    scoreClass: "bg-slate-900/60",
    scoreText: "text-slate-100",
    tagClass: "border-slate-300/25 text-slate-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1517816428104-797678c7cf0c?auto=format&fit=crop&w=1200&q=70",
  },
  default: {
    badgeClass: "border-slate-300/40 bg-slate-600/25 text-slate-100",
    scoreClass: "bg-slate-900/60",
    scoreText: "text-slate-100",
    tagClass: "border-slate-300/25 text-slate-100",
    fallbackImage:
      "https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=1200&q=70",
  },
};

const SIZE_PRESET: Record<TrendCardSize, { container: string; title: string; description: string }> = {
  sm: {
    container: "gap-5 p-4",
    title: "text-base",
    description: "text-sm",
  },
  md: {
    container: "gap-6 p-5 md:p-6",
    title: "text-lg md:text-xl",
    description: "text-sm md:text-base",
  },
  lg: {
    container: "gap-6 p-6 md:p-7",
    title: "text-xl md:text-[1.375rem]",
    description: "text-base md:text-[1.05rem]",
  },
};

const SCORE_FORMATTER = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const glyphForVariant: Record<TrendVariant | "default", string> = {
  video: "VID",
  image: "IMG",
  text: "TXT",
  audio: "AUD",
  live: "LIVE",
  "ai-tool": "AI",
  ugc: "UGC",
  general: "GEN",
  default: "TRN",
};

const getFormattedDate = (publishedAt?: string) => {
  if (!publishedAt) return "\u2014";
  const date = new Date(publishedAt);
  if (Number.isNaN(date.getTime())) return "\u2014";
  return DATE_FORMATTER.format(date);
};

const clampText = (lines: number) =>
  clsx("text-balance", {
    "line-clamp-2": lines === 2,
    "line-clamp-3": lines === 3,
    "line-clamp-4": lines === 4,
  });

const TrendCardBase = ({
  variant,
  title,
  description,
  imageUrl,
  score,
  categories = [],
  platforms = [],
  tags = [],
  contentType,
  publishedAt,
  href,
  size = "md",
  className,
}: TrendCardProps) => {
  const reduceMotion = useReducedMotion();
  const theme = VARIANT_THEME[variant] ?? VARIANT_THEME.default;
  const glyph = glyphForVariant[variant] ?? glyphForVariant.default;
  const displayImage = imageUrl ?? theme.fallbackImage;
  const sizePreset = SIZE_PRESET[size] ?? SIZE_PRESET.md;

  const infoChips = useMemo(() => {
    const combined = [...platforms, ...categories].filter(Boolean);
    return Array.from(new Set(combined));
  }, [categories, platforms]);

  const maxTags = size === "sm" ? 2 : size === "lg" ? 4 : 3;
  const visibleTags = tags.slice(0, maxTags);
  const overflowCount = Math.max(tags.length - visibleTags.length, 0);

  const cardVariants = {
    initial: { opacity: 0, y: 16, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    },
    hover: reduceMotion
      ? { y: -4 }
      : { y: -8, rotateX: 2, rotateY: -2, transition: { type: "spring", stiffness: 180, damping: 16 } },
    tap: { scale: 0.985 },
  };

  const imageVariants =
    reduceMotion === true
      ? undefined
      : {
          hover: { scale: 1.05, y: -6 },
          tap: { scale: 1.02 },
        };

  return (
    <motion.article
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
      whileTap="tap"
      style={!reduceMotion ? { transformStyle: "preserve-3d", transformPerspective: 1100 } : undefined}
      className={clsx(
        "trend-card relative isolate flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md",
        "shadow-[0_24px_50px_-30px_rgba(15,23,42,0.85)] transition-shadow",
        sizePreset.container,
        className,
      )}
    >
      <motion.div
        className="relative overflow-hidden rounded-xl shadow-[0_18px_35px_-28px_rgba(8,19,37,0.9)]"
        variants={imageVariants}
      >
        <div className="relative aspect-[16/9]">
          <Image
            src={displayImage}
            alt={title}
            fill
            loading="lazy"
            decoding="async"
            sizes="(max-width: 768px) 92vw, (max-width: 1280px) 420px, 480px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-black/20 to-black/45" />
        </div>
        <span
          className={clsx(
            "absolute left-3 top-3 rounded-full border px-2 py-[3px] text-[0.625rem] font-semibold uppercase tracking-[0.32em]",
            theme.badgeClass,
          )}
        >
          {glyph}
        </span>
        <ScoreChip score={score} theme={theme} />
      </motion.div>

      <div className="flex flex-wrap items-center gap-2">
        {infoChips.map((chip) => (
          <span
            key={chip}
            className={clsx(
              "rounded-full border px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.28em]",
              theme.tagClass,
            )}
          >
            {chip}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className={clsx("font-semibold text-white", sizePreset.title, clampText(2))}>{title}</h3>
        <p className={clsx("text-slate-200/80 leading-relaxed", sizePreset.description, clampText(3))}>
          {description}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-[0.7rem] uppercase tracking-[0.28em] text-slate-300/75">
        <div className="flex flex-col gap-1">
          <dt className="text-slate-400/70">Content</dt>
          <dd className="text-[0.75rem] text-slate-100/90">{contentType ?? "\u2014"}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-slate-400/70">Published</dt>
          <dd className="text-[0.75rem] text-slate-100/90">{getFormattedDate(publishedAt)}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-3">
        {href ? (
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-[0.75rem] font-semibold uppercase tracking-[0.32em] text-white transition hover:border-white/30 hover:text-sky-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            aria-label={`View source for ${title}`}
          >
            View source
            <span aria-hidden className="inline-flex h-4 w-4 items-center justify-center text-[0.6rem]">
              {"\u2197"}
            </span>
          </Link>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 text-[0.65rem] uppercase tracking-[0.28em] text-slate-300/85">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className={clsx(
                "rounded-full border px-2.5 py-1 transition-colors hover:border-white/30 hover:text-white",
                theme.tagClass,
              )}
            >
              {tag}
            </span>
          ))}
          {overflowCount > 0 ? (
            <span
              title={tags.slice(visibleTags.length).join(", ")}
              className={clsx(
                "rounded-full border px-2.5 py-1 text-[0.65rem] font-medium",
                theme.tagClass,
              )}
            >
              +{overflowCount}
            </span>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
};

const TrendCardSkeleton = ({ size = "md", className }: TrendCardSkeletonProps) => {
  const sizePreset = SIZE_PRESET[size] ?? SIZE_PRESET.md;
  return (
    <div
      className={clsx(
        "trend-card relative isolate flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-md",
        "animate-pulse",
        sizePreset.container,
        className,
      )}
    >
      <div className="aspect-[16/9] w-full rounded-xl bg-white/5" />
      <div className="h-4 w-32 rounded-full bg-white/5" />
      <div className="space-y-3">
        <div className="h-5 rounded bg-white/10" />
        <div className="h-4 rounded bg-white/5" />
        <div className="h-4 w-3/4 rounded bg-white/5" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="h-3 w-16 rounded bg-white/5" />
          <div className="h-4 w-20 rounded bg-white/10" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-16 rounded bg-white/5" />
          <div className="h-4 w-20 rounded bg-white/10" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-8 w-28 rounded-full bg-white/10" />
        <div className="h-3 w-24 rounded bg-white/5" />
      </div>
    </div>
  );
};

const ScoreChip = ({ score, theme }: { score?: number; theme: ThemeConfig }) => {
  if (score === undefined || Number.isNaN(score)) {
    return null;
  }
  const displayValue = SCORE_FORMATTER.format(score);

  return (
    <span
      className={clsx(
        "absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.3em]",
        theme.scoreClass,
        theme.scoreText,
        "border border-white/15 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
      )}
      aria-label={`Relevance score ${displayValue}`}
      title={`Relevance score ${displayValue}`}
    >
      Score
      <span className="font-bold tracking-normal text-white/95">{displayValue}</span>
    </span>
  );
};

export const TrendCard = Object.assign(TrendCardBase, {
  Skeleton: TrendCardSkeleton,
});
