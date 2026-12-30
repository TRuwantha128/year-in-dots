// Fill these two in from Supabase > Project Settings > API keys. Both are safe to publish:
// the database rules in supabase/schema.sql decide who can change what.
// NEVER put a "secret" or "service_role" key here.
export const SUPABASE_URL = 'https://khllwktfzsysiowezftz.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_1z7gVk8yzQcRQftEK0DAJg_H0WvIF41'; // the publishable (or legacy "anon") key

// Sign-in buttons to show. Turn on the same ones in Supabase > Authentication > Providers.
export const PROVIDERS = [
  ['linkedin_oidc', 'LinkedIn'],
  // ['google', 'Google'],
  // ['github', 'GitHub'],
];
