import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseServerClient: vi.fn(() => {
    throw new Error("Supabase env not configured");
  }),
}));

describe("fetchBriefDetails", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("falls back to mock dataset when Supabase is unavailable", async () => {
    const { fetchBriefDetails } = await import("../fetchBriefDetails");
    const result = await fetchBriefDetails("video-101", "creator");
    expect(result.brief?.id).toBe("video-101");
    expect(result.fromCache).toBe(true);
    expect(result.error).toBeDefined();
  });

  it("returns null when brief is missing from mock dataset", async () => {
    const { fetchBriefDetails } = await import("../fetchBriefDetails");
    const result = await fetchBriefDetails("missing-brief", "creator");
    expect(result.brief).toBeNull();
    expect(result.error).toBeDefined();
  });
});
