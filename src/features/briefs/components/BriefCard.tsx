"use client";

import Link from "next/link";
import clsx from "clsx";
import {
  DocumentTextIcon,
  MusicalNoteIcon,
  PhotoIcon,
  PlayCircleIcon,
  ClockIcon,
  StarIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import type { Brief } from "../briefs.types";
import { formatCurrency } from "../lib/formatCurrency";
import { formatDate } from "../lib/formatDate";
import { formatRating } from "../lib/formatRating";

const TYPE_THEME: Record<
  string,
  {
    gradient: string;
    accent: string;
    icon: typeof PlayCircleIcon;
  }
> = {
  Video: {
    gradient: "from-sky-500/80 via-indigo-500/80 to-purple-500/80",
    accent: "text-sky-200",
    icon: PlayCircleIcon,
  },
  Image: {
    gradient: "from-amber-300/80 via-rose-400/70 to-fuchsia-500/80",
    accent: "text-amber-200",
    icon: PhotoIcon,
  },
  Text: {
    gradient: "from-emerald-400/80 via-cyan-400/70 to-blue-500/80",
    accent: "text-emerald-200",
    icon: DocumentTextIcon,
  },
  Audio: {
    gradient: "from-purple-400/75 via-indigo-500/75 to-cyan-400/80",
    accent: "text-purple-200",
    icon: MusicalNoteIcon,
  },
};

type BriefCardProps = {
  brief: Brief;
};

export const BriefCard = ({ brief }: BriefCardProps) => {
  const theme = TYPE_THEME[brief.briefType] ?? TYPE_THEME.Video;
  const TypeIcon = theme.icon;

  return (
    <Link
      href={`/briefs/${brief.id}`}
      className="group relative block overflow-hidden rounded-3xl card-glow px-6 py-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_40px_80px_-50px_rgba(56,189,248,0.8)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
    >
      <div
        aria-hidden
        className={clsx(
          "pointer-events-none absolute -right-24 top-0 h-56 w-56 rounded-full bg-gradient-to-tr blur-3xl transition duration-500 group-hover:scale-110",
          `from-sky-400/20 via-transparent to-transparent`
        )}
      />
      <div
        aria-hidden
        className={clsx(
          "pointer-events-none absolute -left-14 -top-16 h-48 w-48 rounded-full bg-gradient-to-br blur-2xl opacity-90 transition duration-500 group-hover:rotate-3",
          theme.gradient
        )}
      />
      <div className="card-sheen" aria-hidden />
      <div className="sparkle-grid opacity-40" aria-hidden />

      <header className="relative flex items-start justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow-md shadow-black/20">
          <TypeIcon className={clsx("h-4 w-4", theme.accent)} />
          {brief.briefType}
        </span>
        <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-slate-900 shadow-lg shadow-sky-500/30">
          {formatCurrency(brief.payoutVnd)}
        </span>
      </header>

      <div className="relative mt-6 space-y-5">
        <h3 className="text-xl font-semibold leading-7 text-white drop-shadow-lg">
          {brief.title}
        </h3>

        <dl className="grid grid-cols-2 gap-4 text-xs text-slate-200">
          <div className="flex flex-col gap-1">
            <dt className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-slate-300/80">
              <ClockIcon className="h-3.5 w-3.5" />
              Deadline
            </dt>
            <dd className="text-sm font-semibold text-white">
              {formatDate(brief.deadlineAt)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-slate-300/80">
              <StarIcon className="h-3.5 w-3.5" />
              Buyer Rating
            </dt>
            <dd className="text-sm font-semibold text-white">
              {formatRating(brief.buyerRating)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-slate-300/80">
              <UserCircleIcon className="h-3.5 w-3.5" />
              Buyer
            </dt>
            <dd className="text-sm font-semibold text-white">
              {brief.buyerDisplayName ?? "Unknown buyer"}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-[11px] uppercase tracking-[0.2em] text-slate-300/80">
              Status
            </dt>
            <dd className="inline-flex items-center gap-2 rounded-full bg-emerald-400/20 px-3 py-1 text-sm font-semibold text-emerald-100 shadow-inner shadow-emerald-500/30">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" aria-hidden />
              {brief.status}
            </dd>
          </div>
        </dl>
      </div>
    </Link>
  );
};
