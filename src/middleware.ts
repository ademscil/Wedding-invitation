import { NextResponse, type NextRequest, type NextFetchEvent } from 'next/server';
import { withAuth, type NextRequestWithAuth } from 'next-auth/middleware';

/**
 * Global Edge & Route Middleware for WedInvite SaaS
 *
 * Security Mitigations:
 * - Anti-Node2Shell (CVE-2026-111497): Blocks Brotli-encoded inbound request bodies
 *   preventing native Brotli decoder out-of-bounds write / RCE on Node.js runtimes.
 * - Role-based route guard for /dashboard and /admin routes.
 */

const PROTECTED_PREFIXES = ['/dashboard', '/admin'];

const requireAuth = withAuth(
  function middleware(req: NextRequestWithAuth) {
    const pathname = req.nextUrl.pathname;
    const role = req.nextauth.token?.role;

    if ((pathname === '/admin' || pathname.startsWith('/admin/')) && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => token != null,
    },
  }
);

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function middleware(req: NextRequest, event: NextFetchEvent) {
  // 1. Anti-Node2Shell (CVE-2026-111497) Defense-in-depth gatekeeper
  const contentEncoding = req.headers.get('content-encoding');
  if (
    contentEncoding &&
    (contentEncoding.toLowerCase().includes('br') || contentEncoding.toLowerCase().includes('brotli'))
  ) {
    return new NextResponse(
      JSON.stringify({
        success: false,
        error:
          'Brotli request body compression is disabled due to security advisory CVE-2026-111497 (Node2Shell). Please send uncompressed or gzip payloads.',
      }),
      {
        status: 415,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // 2. Auth guard
  if (isProtected(req.nextUrl.pathname)) {
    return requireAuth(req as NextRequestWithAuth, event);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*', '/dashboard/:path*', '/admin/:path*'],
};
