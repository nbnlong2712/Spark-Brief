const getRequiredEnv = (name: string) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Supabase env var ${name} is missing`);
  }
  return value;
};

export const getSupabaseUrl = () => {
  return (
    process.env.SUPABASE_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    getRequiredEnv("SUPABASE_URL")
  );
};

export const getSupabaseAnonKey = () =>
  getRequiredEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

export const getSupabaseServiceRoleKey = () =>
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? getSupabaseAnonKey();

export { getRequiredEnv };
