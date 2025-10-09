import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getRequiredEnv } from "./env";

type SupabaseInstance = SupabaseClient<unknown, "public", unknown>;

let browserClient: SupabaseInstance | null = null;

export function getSupabaseBrowserClient(): SupabaseInstance {
  if (browserClient) {
    return browserClient;
  }

  const supabaseUrl = getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const supabaseAnonKey = getRequiredEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  browserClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  return browserClient;
}
