import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({ client: "admin" })),
}));

const loadAdminModule = async () => {
  const mod = await import("../admin");
  return { getSupabaseAdminClient: mod.getSupabaseAdminClient };
};

describe("getSupabaseAdminClient", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  it("uses the service role key when available", async () => {
    const { getSupabaseAdminClient } = await loadAdminModule();
    const client = getSupabaseAdminClient();
    expect(client).toBeDefined();
    const { createClient } = await import("@supabase/supabase-js");
    expect(createClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "service-role",
      expect.anything()
    );
  });

  it("falls back to anon key when service role missing", async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    const { getSupabaseAdminClient } = await loadAdminModule();
    const client = getSupabaseAdminClient();
    expect(client).toBeDefined();
    const { createClient } = await import("@supabase/supabase-js");
    expect(createClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "anon-key",
      expect.anything()
    );
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });
});
