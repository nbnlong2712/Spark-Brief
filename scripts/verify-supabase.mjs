import { readFileSync, existsSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const loadEnvFile = (path) => {
  if (!existsSync(path)) return;
  const lines = readFileSync(path, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    if (!key) continue;
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith(`"`) && value.endsWith(`"`)) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.substring(1, value.length - 1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
};

loadEnvFile(".env.local");
loadEnvFile(".env");
loadEnvFile(".env.example");

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const TABLES_TO_CHECK = ["profiles", "briefs", "brief_claims", "submissions", "trend_insights"];

let hasMissing = false;
let hasErrors = false;

for (const table of TABLES_TO_CHECK) {
  try {
    const { data, error } = await supabase.from(table).select("*").limit(5);

    if (error) {
      const code = error.code;
      if (code === "42P01" || error.message.includes("schema cache")) {
        console.error(`❌ Table missing: ${table}`);
        hasMissing = true;
        continue;
      }
      console.error(`⚠️ Error querying ${table}: ${error.message}`);
      hasErrors = true;
      continue;
    }

    if (!data || data.length === 0) {
      console.warn(`ℹ️ Table ${table} exists but returned no rows.`);
    } else {
      console.log(`✅ Table ${table} returned ${data.length} row(s). Sample:`);
      console.log(JSON.stringify(data[0], null, 2));
    }
  } catch (error) {
    console.error(`⚠️ Unexpected error querying ${table}:`, error);
    hasErrors = true;
  }
}

if (hasMissing) {
  process.exit(2);
}

if (hasErrors) {
  process.exit(1);
}

console.log("All configured tables responded successfully.");
process.exit(0);

