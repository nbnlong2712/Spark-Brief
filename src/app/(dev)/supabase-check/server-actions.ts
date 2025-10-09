import "server-only";

import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export const TABLES_TO_CHECK = ["profiles", "briefs", "brief_claims", "submissions"] as const;

export type TableCheckStatus = "ok" | "missing" | "error";

export type TableCheck = {
  name: string;
  status: TableCheckStatus;
  rows?: Record<string, unknown>[];
  error?: string;
};

const inspectTable = async (table: string) => {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.from(table).select("*").limit(5);

  if (error) {
    const code = "code" in error ? error.code : undefined;
    if (code === "42P01" || error.message.includes("schema cache")) {
      return {
        name: table,
        status: "missing" as const,
        error: "Table not found in this Supabase project.",
      };
    }

    return {
      name: table,
      status: "error" as const,
      error: error.message,
    };
  }

  return {
    name: table,
    status: "ok" as const,
    rows: data ?? [],
  };
};

export const fetchTableChecks = async (): Promise<TableCheck[]> => {
  const results: TableCheck[] = [];

  for (const table of TABLES_TO_CHECK) {
    try {
      results.push(await inspectTable(table));
    } catch (error) {
      results.push({
        name: table,
        status: "error",
        error: error instanceof Error ? error.message : "Unexpected error",
      });
    }
  }

  return results;
};

export const refreshTableChecks = async (): Promise<TableCheck[]> => {
  "use server";
  return fetchTableChecks();
};
