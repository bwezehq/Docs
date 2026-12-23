import { betterAuth } from 'better-auth';
import { Pool } from 'pg';

// Fail at module load when a required variable is missing, naming it.
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}. Copy .env.example to .env.local and fill it in.`);
  }
  return value;
}

// Better Auth keeps its users, sessions, accounts and verifications in the
// Postgres at DATABASE_URL, in a `better_auth` schema: the REST API only
// serves `public`, so these tables are never exposed through it. The schema
// is set with a startup option rather than a `SET search_path` on connect,
// which could race the first query. `public` stays on the path for
// gen_random_uuid() and friends.
//
// With `sslmode` in the URL, node-postgres verifies the server certificate
// in full; the explicit `ssl` option below accepts self-signed certificates
// instead, so `sslmode` is taken out of the URL for it to apply.
const parsedUrl = new URL(requireEnv('DATABASE_URL'));
const hasSslmode = parsedUrl.searchParams.has('sslmode');
parsedUrl.searchParams.delete('sslmode');
const pool = new Pool({
  connectionString: parsedUrl.toString(),
  ssl: hasSslmode ? { rejectUnauthorized: false } : undefined,
  options: '-c search_path=better_auth,public',
});

export const auth = betterAuth({
  database: pool,
  emailAndPassword: { enabled: true },
  secret: requireEnv('BETTER_AUTH_SECRET'),
  baseURL: requireEnv('BETTER_AUTH_URL'),

  // Optional: send Better Auth's verification and reset emails through your
  // BWEZE backend's email service (it needs SMTP set up on the backend).
  //
  // emailAndPassword: {
  //   enabled: true,
  //   requireEmailVerification: true,
  //   sendResetPassword: async ({ user, url }) => {
  //     const c = await import('./bweze-mailer.server').then((m) => m.serverMailer());
  //     const { error } = await c.emails.send({
  //       to: user.email,
  //       subject: 'Reset your password',
  //       html: `<p>Reset: <a href="${url}">${url}</a></p>`,
  //     });
  //     if (error) throw new Error(error.message);
  //   },
  // },
  // emailVerification: {
  //   sendOnSignUp: true,
  //   sendVerificationEmail: async ({ user, url }) => {
  //     const c = await import('./bweze-mailer.server').then((m) => m.serverMailer());
  //     const { error } = await c.emails.send({
  //       to: user.email,
  //       subject: 'Verify your email',
  //       html: `<p>Verify: <a href="${url}">${url}</a></p>`,
  //     });
  //     if (error) throw new Error(error.message);
  //   },
  // },
});
