import Link from "next/link";
import { BriefsExplorer } from "@/features/briefs/components/BriefsExplorer";

const navLinks = [
  { href: "/(creator)/briefs", label: "Browse Briefs" },
  { href: "#features", label: "Why SparkBrief" },
  { href: "#discover", label: "Discover" },
];

const featureHighlights = [
  {
    title: "Laser-Focused Filters",
    description:
      "Layer brief type, payout range, deadlines, and buyer reputation to surface work that fits your flow.",
  },
  {
    title: "Instant Sorting",
    description:
      "Reorder by payout, urgency, or trust signal with a tap—no page reloads, just silky client transitions.",
  },
  {
    title: "Saved Context",
    description:
      "Your active filters persist as you explore, so you never lose track of the perfect opportunity list.",
  },
];

const stats = [
  { label: "Creators matched", value: "18k+" },
  { label: "Average payout", value: "₫9.2M" },
  { label: "Buyer satisfaction", value: "4.8★" },
];

const HomePage = () => {
  return (
    <main className="relative min-h-screen bg-slate-950 text-slate-100">
      <section className="relative overflow-hidden hero-gradient">
        <div className="absolute inset-0">
          <div className="hero-aurora absolute inset-0" />
          <div className="hero-starry-layer absolute inset-0" />
          <div className="absolute -left-20 top-32 h-64 w-64 animate-float rounded-full bg-sky-500/40 blur-3xl" />
          <div className="absolute -right-24 bottom-24 h-72 w-72 animate-pulse-glow rounded-full bg-purple-500/40 blur-3xl" />
        </div>

        <div className="relative mx-auto flex min-h-[640px] max-w-6xl flex-col gap-16 px-6 pb-24 pt-10 md:px-10 lg:px-16">
          <header className="flex items-center justify-between gap-6">
            <Link href="/" className="group inline-flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-bold text-slate-100 shadow-lg ring-1 ring-white/20 transition group-hover:scale-105">
                SB
              </span>
              <span className="text-lg font-semibold tracking-wide text-white">
                SparkBrief
              </span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-medium text-slate-200 md:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/(creator)/briefs"
                className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-sky-500/35 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/45"
              >
                Start exploring
              </Link>
            </nav>
          </header>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium text-slate-200 shadow shadow-sky-500/20 ring-1 ring-white/20 backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Brief Discovery Suite · Story F-DISC-01
              </p>
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-[58px] lg:leading-[1.05]">
                <span className="block">Find the</span>
                <span className="mt-4 inline-flex items-center justify-center rounded-full px-6 py-3 text-[42px] font-bold text-slate-900 shadow-2xl gradient-pill md:text-[48px]">
                  perfect brief
                </span>
                <span className="mt-4 block">before anyone else.</span>
              </h1>
              <p className="max-w-2xl text-base text-slate-200/85 md:text-lg lg:text-xl">
                SparkBrief curates buyer-vetted opportunities with rich filters,
                lightning-fast sorting, and persistent state so you can stay in
                the creative zone—not in spreadsheets.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="#discover"
                  className="inline-flex items-center justify-center rounded-full bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-sky-500/30 transition hover:-translate-y-0.5 hover:bg-sky-300 hover:shadow-xl hover:shadow-sky-500/40"
                >
                  Discover briefs
                </Link>
                <Link
                  href="/(creator)/briefs"
                  className="inline-flex items-center justify-center rounded-full border border-white/50 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Creator dashboard
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="glass-panel relative overflow-hidden rounded-3xl p-6 shadow-2xl ring-1 ring-white/15">
                <div className="absolute -right-10 -top-10 h-40 w-40 animate-pulse-glow rounded-full bg-sky-400/30 blur-2xl" />
                <div className="flex flex-col gap-4">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center shadow-sm backdrop-blur"
                    >
                      <p className="text-sm uppercase tracking-wide text-slate-200/80">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-white">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="relative z-10 mx-auto -mt-16 max-w-6xl rounded-3xl border border-slate-200/10 bg-slate-900/70 px-6 py-16 shadow-2xl shadow-sky-500/10 ring-1 ring-white/10 backdrop-blur md:px-10 lg:px-16"
      >
        <h2 className="text-center text-3xl font-bold text-white md:text-4xl">
          Built for creators who refuse to guess
        </h2>
        <p className="mt-4 text-center text-base text-slate-300 md:text-lg">
          Everything in SparkBrief Story 1.01 is tuned to help you filter the
          noise, compare payouts, and stay synced with buyers in real time.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featureHighlights.map((feature) => (
            <div
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 shadow-lg transition hover:-translate-y-1 hover:border-sky-300/60 hover:bg-white/10"
            >
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-sky-400/15 blur-3xl transition group-hover:bg-sky-400/25" />
              <h3 className="text-xl font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm text-slate-200/80">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="discover"
        className="relative z-0 mt-20 overflow-hidden bg-slate-900/40 pb-16 pt-16 text-slate-100"
      >
        <div className="discover-glow absolute inset-0" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-200/20 via-transparent to-slate-900/70" />
        <div className="relative pb-4">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold sm:text-4xl">
                Live briefs, refreshed in real time
              </h2>
              <p className="mt-4 text-lg font-medium text-slate-100/90">
                Filter, sort, and stack opportunities without leaving the home
                hub. Your selections sync across the app.
              </p>
            </div>
          </div>
          <BriefsExplorer />
        </div>
      </section>

      <footer className="bg-slate-950/80 py-10 text-sm text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} SparkBrief. Crafted for creators.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/(creator)/briefs" className="transition hover:text-white">
              Creator briefs
            </Link>
            <Link href="#features" className="transition hover:text-white">
              Features
            </Link>
            <Link href="#discover" className="transition hover:text-white">
              Discover
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default HomePage;
