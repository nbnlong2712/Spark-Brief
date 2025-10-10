"use client";

import clsx from "clsx";
import Link from "next/link";

type SiteFooterProps = {
  className?: string;
};

export const SiteFooter = ({ className }: SiteFooterProps) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={clsx("bg-slate-950 py-10 text-sm text-slate-400", className)}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between">
        <p>Copyright {currentYear} SparkBrief. Crafted for creators.</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/briefs" className="transition hover:text-white">
            Creator briefs
          </Link>
          <Link href="/#features" className="transition hover:text-white">
            Features
          </Link>
          <Link href="/#discover" className="transition hover:text-white">
            Discover
          </Link>
        </div>
      </div>
    </footer>
  );
};

export const footerOffsetClass = "pt-16";

export const SITE_FOOTER_TOP_MARGIN = "mt-12";
