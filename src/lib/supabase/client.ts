import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  const { url, anonKey } = getSupabasePublicEnv();
  return createBrowserClient<Database>(
    url,
    anonKey,
  ) as unknown as SupabaseClient<Database>;
}
