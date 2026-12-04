// All runtime configuration comes from EXPO_PUBLIC_* environment variables (see .env.example).
// Expo inlines these at build time, so they must be read with direct `process.env.X` access.
import { ESCALATION_LIMITS, clampEscalationDelay } from './escalationPolicy';

export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured =
  /^https:\/\/.+/.test(SUPABASE_URL) &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_URL.includes('your-project-ref');

export const DEFAULT_ESCALATION_SECONDS = clampEscalationDelay(
  Number(process.env.EXPO_PUBLIC_ESCALATION_DEFAULT_SECONDS) || ESCALATION_LIMITS.DEFAULT,
);
