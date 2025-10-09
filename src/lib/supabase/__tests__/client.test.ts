import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({ client: "browser" })),
}));

const loadClientModule = async () => {
  const mod = await import("../client");
  return { getSupabaseBrowserClient: mod.getSupabaseBrowserClient };
};

describe("getSupabaseBrowserClient", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  it("throws when env vars are missing", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    await expect(async () => {
      const { getSupabaseBrowserClient } = await loadClientModule();
      getSupabaseBrowserClient();
    }).rejects.toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it("returns a singleton client", async () => {
    const { getSupabaseBrowserClient } = await loadClientModule();
    const first = getSupabaseBrowserClient();
    const second = getSupabaseBrowserClient();
    expect(first).toBe(second);
    const { createClient } = await import("@supabase/supabase-js");
    expect(createClient).toHaveBeenCalledTimes(1);
  });
});
