import { fetchTableChecks } from "./server-actions";
import { SupabaseCheckClient } from "./supabase-check-client";

export const metadata = {
  title: "Supabase Connectivity Check",
};

const SupabaseCheckPage = async () => {
  const checks = await fetchTableChecks();
  return <SupabaseCheckClient initialChecks={checks} />;
};

export default SupabaseCheckPage;
