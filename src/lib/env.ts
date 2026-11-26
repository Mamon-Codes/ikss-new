import { z } from 'zod';

// IMPORTANT: Only NEXT_PUBLIC_* Supabase variables are required at runtime.
// The service-role key MUST NEVER be referenced from any client or server
// bundle; it is intentionally absent from this schema so that a misuse
// would cause a TypeScript / import-time error rather than a silent bypass
// of RLS. All server-side Supabase work uses the anon key + the user's
// authenticated session, which is enforced by Row Level Security.
const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

export const env = envSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});
