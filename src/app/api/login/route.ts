import { NextResponse } from 'next/server';
import { SignJWT } from 'jose';

export const runtime = 'edge';

const COOKIE_NAME = 'iiit_auth';
const SESSION_SECONDS = 60 * 60 * 8; // 8 hours

export async function POST(req: Request) {
  const authPassword = process.env.AUTH_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!authPassword || !jwtSecret) {
    console.error('AUTH_PASSWORD or JWT_SECRET is not configured');
    return NextResponse.json(
      { error: 'Server is not configured for authentication.' },
      { status: 500 }
    );
  }

  let password = '';
  try {
    ({ password } = await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (password !== authPassword) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  // Issue a signed, server-side JWT. The cookie never contains the password.
  const token = await new SignJWT({ role: 'member' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(new TextEncoder().encode(jwtSecret));

  const response = NextResponse.json({ success: true });
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  return response;
}
