"use client";

import { experimental_useOptimistic as useOptimistic, useTransition } from "react";
import { refreshTableChecks, type TableCheck } from "./server-actions";

type Props = {
  initialChecks: TableCheck[];
};

const statusColor: Record<TableCheck["status"], string> = {
  ok: "text-emerald-300",
  missing: "text-amber-300",
  error: "text-rose-300",
};

export function SupabaseCheckClient({ initialChecks }: Props) {
  const [checks, setChecks] = useOptimistic(initialChecks, (_, next: TableCheck[]) => next);
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(async () => {
      const next = await refreshTableChecks();
      setChecks(next);
    });
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-12">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Supabase Connectivity Check</h1>
            <p className="mt-2 text-sm text-slate-200/80">
              Each refresh pings the Supabase project using your current environment variables and
              verifies the core tables defined in <code>architecture.md</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center justify-center rounded-full bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-sky-500/40 transition hover:-translate-y-0.5 disabled:opacity-60"
            disabled={isPending}
          >
            {isPending ? "Refreshing…" : "Refresh checks"}
          </button>
        </header>

        <div className="grid gap-4">
          {checks.map((check) => (
            <article
              key={check.name}
              className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-lg"
            >
              <header className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{check.name}</h2>
                <span className={`text-sm font-semibold uppercase ${statusColor[check.status]}`}>
                  {check.status === "ok"
                    ? "available"
                    : check.status === "missing"
                    ? "missing"
                    : "error"}
                </span>
              </header>

              {check.error ? (
                <p className="mt-3 text-xs text-rose-200/80">{check.error}</p>
              ) : (
                <div className="mt-3 text-xs text-slate-200/80">
                  {check.rows && check.rows.length > 0 ? (
                    <>
                      <p className="font-semibold">Sample rows:</p>
                      <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-slate-900/70 p-3 text-[11px]">
                        {JSON.stringify(check.rows, null, 2)}
                      </pre>
                    </>
                  ) : (
                    <p>No rows returned (table exists but may be empty).</p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
