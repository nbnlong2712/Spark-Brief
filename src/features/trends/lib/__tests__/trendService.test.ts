import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/supabase/server", () => {
  return {
    getSupabaseServerClient: vi.fn(() => ({
      from: vi.fn(() => ({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({
          data: null,
          error: { message: "Table missing" },
        }),
      })),
    })),
  };
});

describe("trendService getCachedTrends", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("falls back to mock data when Supabase errors", async () => {
    const { getCachedTrends } = await import("../trendService");
    const result = await getCachedTrends("2025-10-06");
    expect(result.trends.length).toBeGreaterThan(0);
    expect(result.error).toBeDefined();
  });
});
