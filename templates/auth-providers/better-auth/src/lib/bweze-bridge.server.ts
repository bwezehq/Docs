// A BWEZE client per request, for Server Components, Route Handlers and
// Server Actions: it acts as the user signed in to Better Auth, or is null
// when nobody is.
import { createClient } from '@bweze/platform';
import jwt from 'jsonwebtoken';
import { headers } from 'next/headers';
import { auth } from './auth';

export async function createBwezeClient() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const token = jwt.sign(
    { sub: session.user.id, role: 'authenticated', aud: 'bweze-api' },
    process.env.BWEZE_JWT_SECRET!,
    { algorithm: 'HS256', expiresIn: '1h' },
  );

  return createClient({
    baseUrl: process.env.NEXT_PUBLIC_BWEZE_URL!,
    accessToken: token,
  });
}
