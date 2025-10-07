import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type SupabaseServerInstance = SupabaseClient<unknown, "public", unknown>;

let serverClient: SupabaseServerInstance | null = null;

const resolveServiceKey = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (serviceRoleKey) {
    return serviceRoleKey;
  }

  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (anonKey) {
    return anonKey;
  }

  throw new Error(
    "Supabase credentials are missing. Set SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY."
  );
};

export const getSupabaseServerClient = (): SupabaseServerInstance => {
  if (serverClient) {
    return serverClient;
  }

  const supabaseUrl =
    process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    throw new Error("Supabase URL is not configured.");
  }

  const serviceKey = resolveServiceKey();

  serverClient = createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
    },
  });

  return serverClient;
};
