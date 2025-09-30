import { authMiddleware } from '@clerk/nextjs';
import { NextResponse } from 'next/server';

export default authMiddleware({
  // Routes that can be accessed while signed out
  publicRoutes: [
    '/',
    '/sign-in(.*)',
    '/sign-up(.*)',
    '/pricing',
    '/about',
    '/contact',
    '/api/webhooks(.*)',
  ],
  // Routes that can always be accessed, and have
  // no authentication information
  ignoredRoutes: [
    '/api/webhooks/stripe',
    '/api/webhooks/clerk',
    '/api/webhooks/postforme',
  ],
  // Routes that require authentication
  protectedRoutes: [
    '/dashboard(.*)',
    '/posts(.*)',
    '/accounts(.*)',
    '/settings(.*)',
    '/billing(.*)',
    '/api/posts(.*)',
    '/api/accounts(.*)',
    '/api/subscription(.*)',
  ],
  // Custom redirect logic
  beforeAuth: (auth, req) => {
    // Allow webhook routes to pass through without authentication
    if (req.nextUrl.pathname.startsWith('/api/webhooks/')) {
      return NextResponse.next();
    }
  },
  afterAuth: (auth, req) => {
    // Handle redirects after authentication
    const { userId, sessionId } = auth;
    const { pathname } = req.nextUrl;

    // If user is not signed in and trying to access a protected route
    if (!userId && !auth.isPublicRoute) {
      const signInUrl = new URL('/sign-in', req.url);
      signInUrl.searchParams.set('redirect_url', pathname);
      return NextResponse.redirect(signInUrl);
    }

    // If user is signed in and trying to access auth pages, redirect to dashboard
    if (userId && (pathname === '/sign-in' || pathname === '/sign-up')) {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    // If user is signed in and on home page, redirect to dashboard
    if (userId && pathname === '/') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
  },
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};