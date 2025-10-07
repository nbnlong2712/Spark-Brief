import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Brief,
  BriefQueryParams,
  BriefsResponse,
} from "../briefs.types";

type SupabaseInstance = SupabaseClient<
  Record<string, unknown>,
  "public",
  Record<string, unknown>
>;

type BriefRecord = {
  id: string;
  title?: string | null;
  brief_type?: string | null;
  platform?: string | null;
  payout_vnd?: number | null;
  deadline_at?: string | null;
  status?: string | null;
  created_by?: string | null;
  buyer_display_name?: string | null;
  buyer_rating?: number | null;
};

type RatingAggregate = {
  buyer_id: string | null;
  avg_rating: number | null;
};

const MAX_RATING_SORT_ROWS = 500;

const toBrief = (
  record: BriefRecord,
  ratingByBuyerId: Map<string, number | null>
): Brief => {
  const buyerId = record.created_by ?? null;
  const ratingFromAggregate =
    buyerId !== null ? ratingByBuyerId.get(buyerId) ?? null : null;

  return {
    id: record.id,
    title: record.title ?? "Untitled Brief",
    briefType: record.brief_type ?? record.platform ?? "unknown",
    payoutVnd: record.payout_vnd ?? 0,
    deadlineAt: record.deadline_at ?? new Date().toISOString(),
    buyerRating: ratingFromAggregate ?? record.buyer_rating ?? null,
    buyerDisplayName: record.buyer_display_name ?? null,
    status: record.status ?? "unknown",
    buyerId,
  };
};

const normalizeDate = (date: string, endOfDay: boolean) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  if (endOfDay) {
    parsed.setHours(23, 59, 59, 999);
  } else {
    parsed.setHours(0, 0, 0, 0);
  }

  return parsed.toISOString();
};

const aggregateRatingsForBuyers = async (
  client: SupabaseInstance,
  buyerIds: string[]
) => {
  if (buyerIds.length === 0) {
    return new Map<string, number | null>();
  }

  const { data, error } = await client
    .from("ratings")
    .select("buyer_id, avg_rating:avg(stars)")
    .in("buyer_id", buyerIds);

  if (error) {
    throw new Error(`Failed to collect buyer ratings: ${error.message}`);
  }

  const result = new Map<string, number | null>();

  (data as RatingAggregate[]).forEach((row) => {
    if (!row.buyer_id) {
      return;
    }

    result.set(row.buyer_id, row.avg_rating ?? null);
  });

  return result;
};

const aggregateRatingsWithMin = async (
  client: SupabaseInstance,
  minimum?: number
) => {
  const query = client
    .from("ratings")
    .select("buyer_id, avg_rating:avg(stars)")
    .not("buyer_id", "is", null);

  if (typeof minimum === "number") {
    query.gte("avg_rating", minimum);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to evaluate rating filter: ${error.message}`);
  }

  const result = new Map<string, number>();

  (data as RatingAggregate[]).forEach((row) => {
    if (!row.buyer_id || row.avg_rating === null) {
      return;
    }

    result.set(row.buyer_id, row.avg_rating);
  });

  return result;
};

const extractBuyerIds = (records: BriefRecord[]) =>
  Array.from(
    new Set(
      records
        .map((record) => record.created_by)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    )
  );

export const fetchBriefs = async (
  client: SupabaseInstance,
  params: BriefQueryParams
): Promise<BriefsResponse> => {
  const {
    page,
    pageSize,
    types,
    payoutMin,
    payoutMax,
    deadlineFrom,
    deadlineTo,
    buyerRatingMin,
    sortBy,
    sortDirection,
  } = params;

  const shouldSortByRating = sortBy === "buyer_rating";
  const ratingPrefilterRequired = typeof buyerRatingMin === "number";

  let ratingPrefilter: Map<string, number> | null = null;

  if (shouldSortByRating || ratingPrefilterRequired) {
    ratingPrefilter = await aggregateRatingsWithMin(client, buyerRatingMin);

    if (ratingPrefilterRequired && ratingPrefilter.size === 0) {
      return {
        briefs: [],
        total: 0,
        hasMore: false,
        nextPage: null,
      };
    }
  }

  let query = client
    .from("briefs")
    .select(
      `
        id,
        title,
        brief_type,
        platform,
        payout_vnd,
        deadline_at,
        status,
        created_by,
        buyer_display_name,
        buyer_rating
      `,
      { count: "exact" }
    )
    .neq("status", "archived");

  if (types.length > 0) {
    query = query.in("brief_type", types);
  }

  if (typeof payoutMin === "number") {
    query = query.gte("payout_vnd", payoutMin);
  }

  if (typeof payoutMax === "number") {
    query = query.lte("payout_vnd", payoutMax);
  }

  if (deadlineFrom) {
    const normalized = normalizeDate(deadlineFrom, false);
    if (normalized) {
      query = query.gte("deadline_at", normalized);
    }
  }

  if (deadlineTo) {
    const normalized = normalizeDate(deadlineTo, true);
    if (normalized) {
      query = query.lte("deadline_at", normalized);
    }
  }

  if (ratingPrefilter && ratingPrefilter.size > 0) {
    query = query.in("created_by", Array.from(ratingPrefilter.keys()));
  }

  if (!shouldSortByRating) {
    query = query.order(sortBy, {
      ascending: sortDirection === "asc",
    });
  }

  let data: BriefRecord[] = [];
  let totalCount = 0;

  if (shouldSortByRating) {
    const limit = Math.min(
      MAX_RATING_SORT_ROWS,
      (page + 1) * pageSize
    );

    const { data: records, error, count } = await query.limit(limit);

    if (error) {
      throw new Error(`Failed to fetch briefs: ${error.message}`);
    }

    data = (records as BriefRecord[]) ?? [];
    totalCount = count ?? data.length;
  } else {
    const from = page * pageSize;
    const to = from + pageSize - 1;

    const { data: records, error, count } = await query.range(from, to);

    if (error) {
      throw new Error(`Failed to fetch briefs: ${error.message}`);
    }

    data = (records as BriefRecord[]) ?? [];
    totalCount = count ?? data.length;
  }

  const buyerIds = extractBuyerIds(data);
  const ratingMap =
    ratingPrefilter ??
    (await aggregateRatingsForBuyers(client, buyerIds));

  const briefs = data.map((record) => toBrief(record, ratingMap));

  let orderedBriefs = briefs;

  if (shouldSortByRating) {
    orderedBriefs = briefs
      .map((brief, index) => ({
        brief,
        index,
        rating:
          (brief.buyerId ? ratingMap.get(brief.buyerId) : null) ??
          brief.buyerRating ??
          0,
      }))
      .sort((a, b) => {
        if (a.rating === b.rating) {
          return sortDirection === "asc"
            ? a.index - b.index
            : b.index - a.index;
        }

        return sortDirection === "asc"
          ? a.rating - b.rating
          : b.rating - a.rating;
      })
      .map((entry) => entry.brief);
  }

  const filteredBriefs =
    ratingPrefilter && ratingPrefilterRequired
      ? orderedBriefs.filter((brief) => {
          if (!brief.buyerId) {
            return false;
          }
          const rating =
            ratingMap.get(brief.buyerId) ?? brief.buyerRating ?? 0;
          return rating >= (buyerRatingMin ?? 0);
        })
      : orderedBriefs;

  const total = shouldSortByRating
    ? Math.min(totalCount, filteredBriefs.length)
    : totalCount;

  const start = shouldSortByRating ? page * pageSize : 0;
  const end = shouldSortByRating ? start + pageSize : filteredBriefs.length;
  const pageItems = shouldSortByRating
    ? filteredBriefs.slice(start, end)
    : filteredBriefs;

  const hasMore =
    total > (page + 1) * pageSize ||
    (shouldSortByRating && filteredBriefs.length > end);

  return {
    briefs: pageItems,
    total,
    hasMore,
    nextPage: hasMore ? page + 1 : null,
  };
};
