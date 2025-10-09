import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "./env";

type SupabaseAdminInstance = SupabaseClient<unknown, "public", unknown>;

let cachedAdminClient: SupabaseAdminInstance | null = null;

export const getSupabaseAdminClient = (): SupabaseAdminInstance => {
  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  cachedAdminClient = createClient(
    getSupabaseUrl(),
    getSupabaseServiceRoleKey(),
    {
      auth: {
        persistSession: false,
      },
    }
  );

  return cachedAdminClient;
};
