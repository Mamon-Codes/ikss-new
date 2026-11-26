import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUserRole } from '@/lib/auth';
import { consume, RATE_LIMITS, getRequestIp } from '@/lib/rate-limit';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/';

  // Per-IP bucket — generous threshold for shared egress IPs
  const ip = getRequestIp(request.headers);
  const ipBucket = consume(`auth-callback-ip:${ip}`, RATE_LIMITS.oauthSignInIp);
  if (!ipBucket.allowed) {
    return NextResponse.redirect(`${origin}/auth/error`);
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Per-user bucket — throttles repeated callback abuse from the same
      // authenticated identity.
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const userBucket = consume(
          `auth-callback-user:${user.id}`,
          RATE_LIMITS.oauthSignInUser
        );
        if (!userBucket.allowed) {
          return NextResponse.redirect(`${origin}/auth/error`);
        }
      }

      // Redirect admins to the admin dashboard, others to their intended destination
      const role = await getCurrentUserRole();
      const destination = role === 'ADMIN' ? '/admin' : next;

      const forwardedHost = request.headers.get('x-forwarded-host');
      const isLocalEnv = process.env.NODE_ENV === 'development';
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${destination}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${destination}`);
      } else {
        return NextResponse.redirect(`${origin}${destination}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/auth/error`);
}
