import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type SupabaseInstance = SupabaseClient<unknown, "public", unknown>;

let browserClient: SupabaseInstance | null = null;

const getEnv = (key: string) => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
};

export function getSupabaseBrowserClient(): SupabaseInstance {
  if (browserClient) {
    return browserClient;
  }

  const supabaseUrl = getEnv("NEXT_PUBLIC_SUPABASE_URL");
  const supabaseAnonKey = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  browserClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  return browserClient;
}
