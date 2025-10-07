import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { fetchBriefs } from "@/features/briefs/lib/fetchBriefs";
import { parseBriefFilters } from "@/features/briefs/lib/parseBriefFilters";
import { DEFAULT_BRIEF_FILTERS } from "@/features/briefs/lib/defaultBriefFilters";
import { fetchMockBriefs } from "@/features/briefs/lib/fetchMockBriefs";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

const coercePage = (value: string | null) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

const coercePageSize = (value: string | null) => {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_PAGE_SIZE;
  }

  return Math.min(parsed, MAX_PAGE_SIZE);
};

const isSupabaseConfigured = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );

export const GET = async (request: NextRequest) => {
  const searchParams = request.nextUrl.searchParams;

  const filters = {
    ...DEFAULT_BRIEF_FILTERS,
    ...parseBriefFilters(searchParams),
  };

  const page = coercePage(searchParams.get("page"));
  const pageSize = coercePageSize(searchParams.get("pageSize"));

  const getFallback = () =>
    fetchMockBriefs({
      ...filters,
      page,
      pageSize,
    });

  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(getFallback());
    }

    const supabase = getSupabaseServerClient();
    const result = await fetchBriefs(supabase, {
      ...filters,
      page,
      pageSize,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[briefs] fetch failed, responding with mock data", error);
    return NextResponse.json(getFallback());
  }
};
