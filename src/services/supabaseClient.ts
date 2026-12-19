import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function isOpaquePublishableKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    if (
      isOpaquePublishableKey(supabaseKey) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

export function getSupabaseConfig(): {
  url: string | null;
  key: string | null;
  configured: boolean;
  missing: string[];
} {
  const url =
    (typeof import.meta !== "undefined" ? import.meta.env["VITE_SUPABASE_URL"] : undefined) ||
    (typeof process !== "undefined" ? process.env["SUPABASE_URL"] : undefined) ||
    null;
  const key =
    (typeof import.meta !== "undefined"
      ? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_ANON_KEY"]
      : undefined) ||
    (typeof process !== "undefined"
      ? process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_ANON_KEY"]
      : undefined) ||
    null;

  const missing: string[] = [];
  if (!url) missing.push("VITE_SUPABASE_URL");
  if (!key) missing.push("VITE_SUPABASE_PUBLISHABLE_KEY");

  return {
    url: typeof url === "string" && url.trim() ? url.trim() : null,
    key: typeof key === "string" && key.trim() ? key.trim() : null,
    configured: missing.length === 0,
    missing,
  };
}

let cachedClient: SupabaseClient<Database> | null = null;

export function getOrbitSupabase(): SupabaseClient<Database> | null {
  if (cachedClient) return cachedClient;
  const cfg = getSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.key) return null;

  cachedClient = createClient<Database>(cfg.url, cfg.key, {
    global: { fetch: createSupabaseFetch(cfg.key) },
    auth: {
      storage: typeof window !== "undefined" ? window.localStorage : undefined,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });
  return cachedClient;
}
