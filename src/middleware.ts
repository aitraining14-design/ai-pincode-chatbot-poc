import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const COOKIE_NAME = 'iiit_auth';

// Paths that must be reachable without a valid session.
const PUBLIC_PATHS = new Set(['/login', '/api/login', '/api/logout']);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const jwtSecret = process.env.JWT_SECRET;

  if (token && jwtSecret) {
    try {
      // Verifies the HS256 signature and expiry server-side on every request.
      await jwtVerify(token, new TextEncoder().encode(jwtSecret));
      return NextResponse.next();
    } catch {
      // Invalid or expired token — fall through to redirect.
    }
  }

  const loginUrl = new URL('/login', request.url);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|iiit-logo.png).*)'],
};
