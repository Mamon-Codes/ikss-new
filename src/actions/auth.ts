'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { consume, RATE_LIMITS, getRequestIp } from '@/lib/rate-limit';

export async function signInWithGoogle() {
  const headersList = await headers();
  const ip = getRequestIp(headersList);

  // Rate limit OAuth start requests per IP. The threshold is intentionally
  // generous (30 / 5 min) so that legitimate users behind shared egress IPs
  // (university Wi-Fi, mobile carrier NAT, corporate proxies) are not blocked.
  // Per-user throttling happens via the auth cookie / session-based bucket
  // enforced in /auth/callback and downstream Server Actions.
  const rl = consume(`oauth-signin-ip:${ip}`, RATE_LIMITS.oauthSignInIp);
  if (!rl.allowed) {
    throw new Error(
      `Too many sign-in attempts from this network. Try again in ${Math.ceil(rl.retryMs / 1000)}s.`
    );
  }

  const supabase = await createClient();
  const host = headersList.get('host') || 'localhost:3000';
  const protocol = headersList.get('x-forwarded-proto') || 'http';
  const redirectUrl = `${protocol}://${host}/auth/callback`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
    },
  });

  if (error) {
    throw error;
  }

  if (data.url) {
    redirect(data.url);
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
