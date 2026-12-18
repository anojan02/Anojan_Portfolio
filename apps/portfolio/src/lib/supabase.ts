import { createAppSupabaseClient } from '@anojan/shared';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const supabase = createAppSupabaseClient(supabaseUrl, supabaseKey);
export const isSupabaseConfigured = Boolean(supabase);
