import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL_ =
  (import.meta.env.VITE_SUPABASE_URL as string) ||
  (import.meta.env.VITE_PUBLIC_SUPABASE_URL as string) || '';

const KEY_ =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string) ||
  (import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY as string) ||
  (import.meta.env.VITE_SUPABASE_KEY as string) || '';

export const SUPABASE_CONFIGURED = Boolean(URL_ && KEY_);

const g = globalThis as unknown as { __phSupabase?: SupabaseClient };

export const supabase: SupabaseClient =
  g.__phSupabase ??
  (g.__phSupabase = createClient(
    URL_ || 'https://placeholder.supabase.co',
    KEY_ || 'placeholder-anon-key',
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'ph-auth',
      },
    }
  ));
export const FALLBACK_IMAGE = "https://placehold.co/600x400/e2e8f0/475569?text=No+Image+Available";
export default supabase;
