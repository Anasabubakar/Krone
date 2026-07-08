import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = ['/dashboard', '/conversation', '/identity', '/timeline', '/memory', '/settings', '/workspace', '/evidence', '/connectors', '/highlights', '/insights', '/publishing', '/security', '/diff', '/network', '/automation'];
const authRoutes = ['/auth/signin', '/auth/signup', '/auth/forgot-password'];

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const sessionToken = request.cookies.get('session_token')?.value;

  const isProtected = protectedRoutes.some((route) => path.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => path.startsWith(route));

  // Only redirect if NO session token on protected routes
  // Do NOT redirect away from auth pages if cookie exists - let the API validate it
  // Frontend api.ts handles 401 by clearing stale cookie and redirecting
  if (isProtected && !sessionToken) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'],
};
