import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_RESTAURANT_ID = 'demo-resto';
export const DEFAULT_STORAGE_BUCKET = 'restaurant-media';
export const BOOTSTRAPPED_OWNER_EMAIL = 'abhinavmail908@gmail.com';

const FALLBACK_SUPABASE_PROJECT_URL = 'https://hgglzaangddxptfkebyn.supabase.co';

const supabaseUrl = (
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  FALLBACK_SUPABASE_PROJECT_URL
).trim();

const supabaseAnonKey = (
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
  ''
).trim();

const isSecretKeyMisconfigured = supabaseAnonKey.startsWith('sb_secret_');

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseAnonKey && !isSecretKeyMisconfigured
);

export const supabaseConfigMeta = {
  projectUrl: supabaseUrl,
  projectRef: supabaseUrl.replace(/^https?:\/\//, '').split('.')[0] || 'unknown',
  storageBucket: DEFAULT_STORAGE_BUCKET,
  isConfigured: isSupabaseConfigured,
  isSecretKeyMisconfigured,
} as const;

/**
 * Reusable browser Supabase client configured strictly with the public publishable/anon key.
 * Never place sb_secret_* or service_role keys in frontend code or VITE_* variables.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
      realtime: {
        params: {
          eventsPerSecond: 5,
        },
      },
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.'
    );
  }
  return supabase;
}
