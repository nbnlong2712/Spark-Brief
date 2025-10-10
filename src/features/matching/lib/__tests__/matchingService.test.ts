import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => {
  return {
    getSupabaseServerClient: vi.fn(() => {
      throw new Error("Supabase not configured");
    }),
  };
});

describe("fetchMatchesForCreator", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("returns mock matches when Supabase is unavailable", async () => {
    const { fetchMatchesForCreator, DEFAULT_MATCHMAKING_CREATOR_ID } = await import("../matchingService");
    const result = await fetchMatchesForCreator(DEFAULT_MATCHMAKING_CREATOR_ID);
    expect(result.fromMock).toBe(true);
    expect(result.matches.length).toBeGreaterThan(0);
  });
});
