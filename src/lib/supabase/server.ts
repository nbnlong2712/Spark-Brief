import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "./env";

type SupabaseServerInstance = SupabaseClient<unknown, "public", unknown>;

let serverClient: SupabaseServerInstance | null = null;

export const getSupabaseServerClient = (): SupabaseServerInstance => {
  if (serverClient) {
    return serverClient;
  }

  const supabaseUrl = getSupabaseUrl();
  const serviceKey = getSupabaseServiceRoleKey();

  serverClient = createClient(supabaseUrl, serviceKey, {
    auth: {
      persistSession: false,
    },
  });

  return serverClient;
};
