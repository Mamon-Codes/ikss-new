import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Deactivated-account guard — applies to any authenticated route
  // under /dashboard or /admin. Authenticated but inactive users are
  // signed out (cookie cleared) and bounced to /login with a notice.
  const isProtectedArea =
    pathname.startsWith('/dashboard') || pathname.startsWith('/admin');

  if (isProtectedArea) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirectTo', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Look up role + active status for this user
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_active')
      .eq('id', user.id)
      .single();

    const isDeactivated = profile ? profile.is_active === false : true;

    if (isDeactivated) {
      // Sign the user out and redirect to login with a notice
      await supabase.auth.signOut();
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('deactivated', '1');
      const redirectRes = NextResponse.redirect(loginUrl);
      // Clear auth cookies as well so the deactivated session cannot
      // be reused by the next request.
      redirectRes.cookies.delete('sb-access-token');
      redirectRes.cookies.delete('sb-refresh-token');
      return redirectRes;
    }

    // Admin-only area check
    if (pathname.startsWith('/admin') && profile?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Redirect authenticated user from /login to /dashboard
  if (pathname === '/login' && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return response;
}
