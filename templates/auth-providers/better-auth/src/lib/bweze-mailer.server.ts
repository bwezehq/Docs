import { createClient } from '@bweze/platform';
import jwt from 'jsonwebtoken';

// Better Auth's email callbacks run on the server with no signed-in user, so
// this mints a short-lived service JWT (same secret as the bridge) for
// client.emails.send().
export function serverMailer() {
  const token = jwt.sign(
    { sub: 'better-auth-service', role: 'authenticated', aud: 'bweze-api' },
    process.env.BWEZE_JWT_SECRET!,
    { algorithm: 'HS256', expiresIn: '5m' },
  );
  return createClient({ baseUrl: process.env.NEXT_PUBLIC_BWEZE_URL!, accessToken: token });
}
