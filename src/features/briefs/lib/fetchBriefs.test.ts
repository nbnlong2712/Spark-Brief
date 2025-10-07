import { describe, expect, it } from "vitest";
import type { BriefQueryParams } from "../briefs.types";
import { fetchBriefs } from "./fetchBriefs";

type BriefRecord = {
  id: string;
  title: string;
  brief_type: string;
  platform: string;
  payout_vnd: number;
  deadline_at: string;
  status: string;
  created_by: string;
  buyer_display_name: string;
  buyer_rating?: number | null;
};

type RatingRecord = {
  buyer_id: string;
  avg_rating: number;
};

const sampleBriefs: BriefRecord[] = [
  {
    id: "brief-1",
    title: "Video Launch",
    brief_type: "Video",
    platform: "video",
    payout_vnd: 8_000_000,
    deadline_at: "2025-11-10T00:00:00.000Z",
    status: "open",
    created_by: "buyer-1",
    buyer_display_name: "Luma Media",
  },
  {
    id: "brief-2",
    title: "Social Carousel",
    brief_type: "Image",
    platform: "image",
    payout_vnd: 4_000_000,
    deadline_at: "2025-10-01T00:00:00.000Z",
    status: "open",
    created_by: "buyer-2",
    buyer_display_name: "Bright Studio",
  },
  {
    id: "brief-3",
    title: "Podcast Intro",
    brief_type: "Audio",
    platform: "audio",
    payout_vnd: 6_000_000,
    deadline_at: "2025-09-15T00:00:00.000Z",
    status: "open",
    created_by: "buyer-3",
    buyer_display_name: "SoundForge",
  },
  {
    id: "brief-4",
    title: "Video Teaser",
    brief_type: "Video",
    platform: "video",
    payout_vnd: 9_500_000,
    deadline_at: "2025-08-30T00:00:00.000Z",
    status: "open",
    created_by: "buyer-2",
    buyer_display_name: "Bright Studio",
    buyer_rating: 4.2,
  },
];

const sampleRatings: RatingRecord[] = [
  { buyer_id: "buyer-1", avg_rating: 4.8 },
  { buyer_id: "buyer-2", avg_rating: 4.4 },
  { buyer_id: "buyer-3", avg_rating: 3.9 },
];

const cloneBriefs = (records: BriefRecord[]) =>
  records.map((brief) => ({ ...brief }));

class MockBriefQuery {
  private records: BriefRecord[];
  private orderBy: { column: keyof BriefRecord; ascending: boolean } | null =
    null;

  constructor(records: BriefRecord[]) {
    this.records = records;
  }

  select() {
    return this;
  }

  neq(column: keyof BriefRecord, value: unknown) {
    this.records = this.records.filter(
      (record) => record[column] !== value
    );
    return this;
  }

  in(column: keyof BriefRecord, values: string[]) {
    this.records = this.records.filter((record) =>
      values.includes(String(record[column] ?? ""))
    );
    return this;
  }

  gte(column: keyof BriefRecord, value: string | number) {
    this.records = this.records.filter((record) => {
      const current = record[column];
      if (typeof current === "number" && typeof value === "number") {
        return current >= value;
      }
      if (typeof current === "string" && typeof value === "string") {
        return current >= value;
      }
      return true;
    });
    return this;
  }

  lte(column: keyof BriefRecord, value: string | number) {
    this.records = this.records.filter((record) => {
      const current = record[column];
      if (typeof current === "number" && typeof value === "number") {
        return current <= value;
      }
      if (typeof current === "string" && typeof value === "string") {
        return current <= value;
      }
      return true;
    });
    return this;
  }

  order(column: keyof BriefRecord, options: { ascending: boolean }) {
    this.orderBy = { column, ascending: options.ascending };
    return this;
  }

  private applyOrder(records: BriefRecord[]) {
    if (!this.orderBy) {
      return records;
    }

    const { column, ascending } = this.orderBy;
    return [...records].sort((a, b) => {
      const aValue = a[column];
      const bValue = b[column];

      if (typeof aValue === "number" && typeof bValue === "number") {
        return ascending ? aValue - bValue : bValue - aValue;
      }
      if (typeof aValue === "string" && typeof bValue === "string") {
        return ascending
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      return 0;
    });
  }

  async range(from: number, to: number) {
    const ordered = this.applyOrder(this.records);
    const sliced = ordered.slice(from, to + 1);
    return {
      data: sliced,
      error: null,
      count: ordered.length,
    };
  }

  async limit(limitCount: number) {
    const ordered = this.applyOrder(this.records);
    const limited = ordered.slice(0, limitCount);
    return {
      data: limited,
      error: null,
      count: ordered.length,
    };
  }
}

class MockRatingQuery {
  private records: RatingRecord[];

  constructor(records: RatingRecord[]) {
    this.records = records;
  }

  select() {
    return this;
  }

  not() {
    return this;
  }

  in(_column: string, values: string[]) {
    this.records = this.records.filter((record) =>
      values.includes(record.buyer_id)
    );
    return this;
  }

  gte(_column: string, min: number) {
    this.records = this.records.filter(
      (record) => record.avg_rating >= min
    );
    return this;
  }

  then<TResult1 = unknown, TResult2 = never>(
    onfulfilled?:
      | ((value: { data: RatingRecord[]; error: null }) => TResult1 | PromiseLike<TResult1>)
      | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
  ) {
    const result = Promise.resolve({
      data: this.records,
      error: null,
    });
    return result.then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: unknown) => TResult | PromiseLike<TResult>) | null
  ) {
    return Promise.resolve({
      data: this.records,
      error: null,
    }).catch(onrejected);
  }
}

const createMockSupabaseClient = (
  briefs: BriefRecord[],
  ratings: RatingRecord[]
) => ({
  from: (table: string) => {
    if (table === "briefs") {
      return new MockBriefQuery(cloneBriefs(briefs));
    }

    if (table === "ratings") {
      return new MockRatingQuery([...ratings]);
    }

    throw new Error(`Unknown table: ${table}`);
  },
});

const baseParams: Omit<BriefQueryParams, "types" | "payoutMin" | "payoutMax" | "deadlineFrom" | "deadlineTo" | "buyerRatingMin" | "sortBy" | "sortDirection"> = {
  page: 0,
  pageSize: 20,
};

describe("fetchBriefs", () => {
  it("filters by brief type and buyer rating minimum", async () => {
    const client = createMockSupabaseClient(sampleBriefs, sampleRatings);

    const result = await fetchBriefs(client as never, {
      ...baseParams,
      types: ["Video"],
      payoutMin: undefined,
      payoutMax: undefined,
      deadlineFrom: undefined,
      deadlineTo: undefined,
      buyerRatingMin: 4.5,
      sortBy: "payout_vnd",
      sortDirection: "desc",
    });

    expect(result.briefs).toHaveLength(1);
    expect(result.briefs[0].id).toBe("brief-1");
    expect(result.hasMore).toBe(false);
  });

  it("sorts by buyer rating when requested", async () => {
    const client = createMockSupabaseClient(sampleBriefs, sampleRatings);

    const result = await fetchBriefs(client as never, {
      ...baseParams,
      types: [],
      payoutMin: undefined,
      payoutMax: undefined,
      deadlineFrom: undefined,
      deadlineTo: undefined,
      buyerRatingMin: undefined,
      sortBy: "buyer_rating",
      sortDirection: "desc",
    });

    expect(result.briefs.map((brief) => brief.id)).toEqual([
      "brief-1",
      "brief-4",
      "brief-2",
      "brief-3",
    ]);
  });

  it("applies payout and deadline ranges together", async () => {
    const client = createMockSupabaseClient(sampleBriefs, sampleRatings);

    const result = await fetchBriefs(client as never, {
      ...baseParams,
      types: [],
      payoutMin: 5_000_000,
      payoutMax: 9_000_000,
      deadlineFrom: "2025-09-01",
      deadlineTo: "2025-11-30",
      buyerRatingMin: undefined,
      sortBy: "deadline_at",
      sortDirection: "asc",
    });

    expect(result.briefs.map((brief) => brief.id)).toEqual([
      "brief-3",
      "brief-1",
    ]);
    expect(result.total).toBe(2);
  });
});
