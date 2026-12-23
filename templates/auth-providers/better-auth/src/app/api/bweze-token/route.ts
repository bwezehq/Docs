import jwt from 'jsonwebtoken';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}.`);
  }
  return value;
}

// Reads the Better Auth session from its cookie and returns a one-hour HS256
// JWT signed with the backend's JWT secret, which the backend accepts as the
// user's token. Only the claims the backend needs: no email or other personal
// data. Row-level security reads the user id with public.requesting_user_id().
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: 'not signed in' }, { status: 401 });
  }
  const token = jwt.sign(
    { sub: session.user.id, role: 'authenticated', aud: 'bweze-api' },
    requireEnv('BWEZE_JWT_SECRET'),
    { algorithm: 'HS256', expiresIn: '1h' },
  );
  // Tokens are per session and short-lived: never cache them.
  return NextResponse.json({ token }, { headers: { 'Cache-Control': 'no-store' } });
}
