import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminEmail } from '@/lib/admin';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabase/config';

// Protects every /admin route (except the login page itself) and keeps the
// Supabase session fresh. If Supabase is not configured yet, admin pages
// simply redirect to the login screen instead of crashing.
export async function middleware(request: NextRequest) {
  // Public pages are pre-rendered per language (/en/..., /hi/...) and
  // served from the CDN. Visitors keep clean URLs (/about); rewrite
  // to the variant matching their lang cookie (EN | हिंदी toggle).
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith('/admin')) {
    if (
      pathname.startsWith('/en/') ||
      pathname === '/en' ||
      pathname.startsWith('/hi/') ||
      pathname === '/hi'
    ) {
      return NextResponse.next();
    }
    const lang = request.cookies.get('lang')?.value === 'hi' ? 'hi' : 'en';
    const url = request.nextUrl.clone();
    url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }

  let response = NextResponse.next({ request });

  try {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isLoginPage = request.nextUrl.pathname === '/admin/login';
    const isPublicAdminPage = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'].includes(request.nextUrl.pathname);
    if (!user && !isPublicAdminPage) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }
    // Authenticated is NOT enough: only allowlisted admin emails enter.
    if (user && !isAdminEmail(user.email) && !isPublicAdminPage) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('error', 'not-admin');
      return NextResponse.redirect(url);
    }
    if (user && isAdminEmail(user.email) && isLoginPage) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin';
      return NextResponse.redirect(url);
    }
  } catch {
    // Auth check failed (e.g. Supabase not configured) — let the login
    // page handle it; never break the public site.
    if (!['/admin/login', '/admin/forgot-password', '/admin/reset-password'].includes(request.nextUrl.pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/((?!_next/|api/|auth/|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)',
  ],
};
