import { cache } from "react";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { MOCK_BRIEF_DETAILS } from "@/data/briefs";
import type {
  BriefAcceptanceSection,
  BriefDetail,
  BriefDetailResult,
  BriefExample,
} from "../briefs.types";

type SupabaseBriefRow = {
  id: string;
  title: string | null;
  objective: string | null;
  platform: string | null;
  asset_types: unknown;
  acceptance: unknown;
  payout_vnd: number | null;
  deadline_at: string | null;
  status: string | null;
  license_terms: string | null;
  created_at: string | null;
  created_by: string | null;
  buyer?: {
    id: string;
    display_name: string | null;
    trust_score: number | null;
    rank_level: number | null;
  } | null;
  brief_tags?: Array<{ tag: string | null }> | null;
  brief_examples?: Array<{
    id: string;
    title: string | null;
    description: string | null;
    example_url: string | null;
    example_type: string | null;
  }> | null;
};

const toStringArray = (value: unknown): string[] => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }
        if (typeof item === "object" && item !== null && "tag" in item) {
          const tagValue = (item as { tag?: unknown }).tag;
          return typeof tagValue === "string" ? tagValue : null;
        }
        return null;
      })
      .filter((item): item is string => Boolean(item));
  }

  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>)
      .map((item) => (typeof item === "string" ? item : null))
      .filter((item): item is string => Boolean(item));
  }

  return [];
};

const normalizeAcceptance = (value: unknown): BriefAcceptanceSection[] => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    const sections = (value as unknown[]).flatMap((item) => {
      if (!item || typeof item !== "object") {
        return [];
      }
      const title =
        typeof (item as { title?: unknown }).title === "string"
          ? ((item as { title?: string }).title as string)
          : "Requirements";
      const itemsValue = (item as { items?: unknown }).items;
      const items =
        Array.isArray(itemsValue) && itemsValue.every((entry) => typeof entry === "string")
          ? (itemsValue as string[])
          : [];
      return [
        {
          title,
          items,
        },
      ];
    });

    if (sections.length > 0) {
      return sections;
    }
  }

  if (typeof value === "object") {
    const sections: BriefAcceptanceSection[] = [];
    Object.entries(value as Record<string, unknown>).forEach(([key, items]) => {
      if (Array.isArray(items) && items.every((entry) => typeof entry === "string")) {
        sections.push({
          title: key.replace(/_/g, " ").replace(/\b\w/g, (match) => match.toUpperCase()),
          items: items as string[],
        });
      }
    });
    if (sections.length > 0) {
      return sections;
    }
  }

  return [
    {
      title: "Requirements",
      items: ["Follow buyer guidelines.", "Deliver final assets before the deadline."],
    },
  ];
};

const mapExamples = (rows?: SupabaseBriefRow["brief_examples"]): BriefExample[] => {
  if (!rows || rows.length === 0) {
    return [];
  }

  return rows
    .map((row) => ({
      id: row.id,
      title: row.title ?? "Example",
      description: row.description ?? "",
      url: row.example_url ?? undefined,
      type:
        row.example_type === "video" ||
        row.example_type === "image" ||
        row.example_type === "document"
          ? row.example_type
          : "link",
    }))
    .filter((example) => Boolean(example.id));
};

const mapSupabaseBrief = ({
  row,
  saved,
  rating,
  totalBriefs,
  claimStatus,
}: {
  row: SupabaseBriefRow;
  saved: boolean;
  rating: number | null;
  totalBriefs: number | null;
  claimStatus?: string | null;
}): BriefDetail => {
  return {
    id: row.id,
    title: row.title ?? "Untitled brief",
    objective: row.objective ?? "",
    platform: (row.platform ?? "unknown").toLowerCase(),
    assetTypes: toStringArray(row.asset_types),
    acceptance: normalizeAcceptance(row.acceptance),
    payoutVnd: row.payout_vnd ?? 0,
    deadlineAt: row.deadline_at ?? new Date().toISOString(),
    status: row.status ?? "open",
    licenseTerms:
      row.license_terms ??
      "Usage rights will be negotiated directly with the buyer after draft approval.",
    buyer: {
      id: row.buyer?.id ?? row.created_by ?? "unknown-buyer",
      displayName: row.buyer?.display_name ?? "Unknown Buyer",
      trustScore: row.buyer?.trust_score ?? 0,
      rankLevel: row.buyer?.rank_level ?? 0,
      rating,
      totalBriefs,
    },
    tags: toStringArray(row.brief_tags),
    examples: mapExamples(row.brief_examples),
    saved,
    applyStatus:
      claimStatus === "claimed" ||
      claimStatus === "submitted" ||
      claimStatus === "approved" ||
      claimStatus === "released"
        ? (claimStatus as BriefDetail["applyStatus"])
        : "idle",
    paymentTimeline: "Payment released within 7 days after final approval.",
    createdAt: row.created_at ?? new Date().toISOString(),
  };
};

const fetchFromSupabase = async (
  briefId: string,
  creatorId: string
): Promise<BriefDetailResult> => {
  let supabase;
  try {
    supabase = getSupabaseServerClient();
  } catch (error) {
    return {
      brief: null,
      fromCache: true,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  try {
    const { data, error } = await supabase
      .from("briefs")
      .select(
        `
          id,
          title,
          objective,
          platform,
          asset_types,
          acceptance,
          payout_vnd,
          deadline_at,
          status,
          license_terms,
          created_at,
          created_by,
          buyer:profiles!briefs_created_by_fkey (
            id,
            display_name,
            trust_score,
            rank_level
          ),
          brief_tags (tag),
          brief_examples (
            id,
            title,
            description,
            example_url,
            example_type
          )
        `
      )
      .eq("id", briefId)
      .maybeSingle<SupabaseBriefRow>();

    if (error) {
      throw error;
    }

    if (!data) {
      return {
        brief: null,
        fromCache: false,
      };
    }

    const buyerId = data.buyer?.id ?? data.created_by;

    const [ratingResult, totalBriefsResult, savedResult, claimResult] = await Promise.all([
      supabase
        .from("ratings")
        .select("avg:avg(stars)")
        .eq("ratee_id", buyerId)
        .maybeSingle<{ avg: number | null }>()
        .catch(() => ({ data: null })),
      supabase
        .from("briefs")
        .select("id", { count: "exact", head: true })
        .eq("created_by", buyerId)
        .catch(() => ({ count: null })),
      supabase
        .from("match_feedback")
        .select("id")
        .eq("brief_id", briefId)
        .eq("creator_id", creatorId)
        .eq("feedback", "saved")
        .maybeSingle()
        .catch(() => ({ data: null })),
      supabase
        .from("brief_claims")
        .select("status")
        .eq("brief_id", briefId)
        .eq("creator_id", creatorId)
        .order("claimed_at", { ascending: false })
        .limit(1)
        .maybeSingle<{ status: string | null }>()
        .catch(() => ({ data: null })),
    ]);

    const brief = mapSupabaseBrief({
      row: data,
      saved: Boolean(savedResult?.data),
      rating:
        ratingResult && "data" in ratingResult
          ? Number((ratingResult.data as { avg?: number }).avg ?? null)
          : null,
      totalBriefs:
        typeof totalBriefsResult?.count === "number" ? totalBriefsResult.count : null,
      claimStatus:
        claimResult && "data" in claimResult ? (claimResult.data as { status?: string }).status : null,
    });

    return {
      brief,
      fromCache: false,
    };
  } catch (error) {
    return {
      brief: null,
      fromCache: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const fetchFromMock = (briefId: string): BriefDetailResult => {
  const detail = MOCK_BRIEF_DETAILS.get(briefId);
  if (!detail) {
    return {
      brief: null,
      fromCache: true,
      error: "Brief not found in mock dataset.",
    };
  }

  return {
    brief: detail,
    fromCache: true,
  };
};

export const fetchBriefDetails = async (
  briefId: string,
  creatorId: string
): Promise<BriefDetailResult> => {
  const supabaseResult = await fetchFromSupabase(briefId, creatorId);

  if (supabaseResult.brief) {
    return supabaseResult;
  }

  const mockResult = fetchFromMock(briefId);
  if (!mockResult.brief && supabaseResult.error) {
    return {
      brief: null,
      fromCache: true,
      error: supabaseResult.error,
    };
  }

  if (mockResult.brief && supabaseResult.error) {
    return {
      ...mockResult,
      error: supabaseResult.error,
    };
  }

  return mockResult;
};

export const getBriefDetailsCached = cache(fetchBriefDetails);
