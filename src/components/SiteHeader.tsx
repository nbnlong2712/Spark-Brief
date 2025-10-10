"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const siteNavLinks = [
  { href: "/(creator)/briefs", label: "Browse Briefs" },
  { href: "/matches", label: "Matches" },
  { href: "/trends", label: "Trends" },
  { href: "/#features", label: "Why SparkBrief" },
  { href: "/#discover", label: "Discover" },
];

const isActiveLink = (pathname: string, href: string) => {
  if (href === "/") {
    return pathname === "/";
  }
  if (href.startsWith("/#")) {
    return pathname === "/";
  }
  if (href.startsWith("/")) {
    const cleanHref = href.split("#")[0];
    return pathname.startsWith(cleanHref);
  }
  return false;
};

interface SiteHeaderProps {
  navGapClassName?: string;
}

export const SiteHeader = ({ navGapClassName = "gap-12" }: SiteHeaderProps) => {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between gap-8">
      <Link href="/" className="group inline-flex items-center gap-4 md:gap-6 lg:gap-8">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-bold text-slate-100 shadow-lg ring-1 ring-white/20 transition group-hover:scale-105">
          SB
        </span>
        <span className="text-lg font-semibold tracking-wide text-white">SparkBrief</span>
      </Link>

      <nav
        className={`hidden items-center ml-auto pl-16 md:pl-20 lg:pl-24 xl:pl-28 ${navGapClassName} text-sm font-medium text-slate-200 md:flex`}
      >
        {siteNavLinks.map((link) => {
          const active = isActiveLink(pathname ?? "", link.href);
          const className = active
            ? "text-white"
            : "text-slate-200/70 transition hover:text-white";

          return (
            <Link key={link.href} href={link.href} className={className} prefetch={false}>
              {link.label}
            </Link>
          );
        })}
        <Link
          href="/(creator)/briefs"
          className="rounded-full border border-transparent bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-sky-500/35 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/45"
        >
          Start exploring
        </Link>
      </nav>
    </header>
  );
};
