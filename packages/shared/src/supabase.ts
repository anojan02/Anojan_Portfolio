import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export function createAppSupabaseClient(
  url: string | undefined,
  key: string | undefined
): SupabaseClient | null {
  if (!url || !key) {
    return null;
  }
  return createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}
