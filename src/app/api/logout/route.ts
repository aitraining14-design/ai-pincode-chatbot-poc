import { NextResponse } from 'next/server';

export const runtime = 'edge';

const COOKIE_NAME = 'iiit_auth';

export async function POST(req: Request) {
  const response = NextResponse.json({ success: true });
  // Expire the session cookie immediately.
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
