# Better Auth for BWEZE (overlay)

Not a template on its own: the `bweze` CLI lays this over a Next.js project
when you pass `--auth better-auth`.

```bash
# A new project: the Next.js template with Better Auth on top
npx bweze create --template nextjs --auth better-auth

# An existing Next.js project with a src/ folder, linked to a backend
npx bweze link --project-id <your-project-id> --auth better-auth
```

The CLI copies every file here except `manifest.json` and this README
(replacing files with the same path), merges `packageJsonPatch` into your
`package.json` (your existing versions win), appends `envExampleAppend` to
`.env.example`, and writes `.env.local` with your backend's URL, anon key, JWT
secret and a fresh `BETTER_AUTH_SECRET`.

## What it adds

| File | What it does |
| --- | --- |
| `src/lib/auth.ts` | The Better Auth server: email and password, tables in the Postgres at `DATABASE_URL` |
| `src/lib/auth-client.ts` | The Better Auth React client |
| `src/lib/bweze-bridge.ts` | `useBwezeClient()`: a BWEZE client for Client Components that acts as the signed-in user |
| `src/lib/bweze-bridge.server.ts` | `createBwezeClient()`: the same for Server Components, Route Handlers and Server Actions |
| `src/lib/bweze-mailer.server.ts` | Sends Better Auth's emails through the backend's email service (optional) |
| `src/app/api/auth/[...all]/route.ts` | Better Auth's routes |
| `src/app/api/bweze-token/route.ts` | Signs a one-hour HS256 JWT for the signed-in user with `BWEZE_JWT_SECRET` |
| `src/app/sign-in`, `src/app/sign-up` | Working email and password pages |
| `migrations/0001_better-auth-bootstrap.sql` | The `better_auth` schema, `pgcrypto`, and `public.requesting_user_id()` |

Better Auth user ids are text, not UUIDs, so row-level security policies read
the user with `public.requesting_user_id()` instead of `auth.uid()`:

```sql
create policy "own notes" on notes for all to authenticated
  using (user_id = public.requesting_user_id())
  with check (user_id = public.requesting_user_id());
```

## Where Better Auth's tables live

Better Auth connects to Postgres itself, at `DATABASE_URL`. That has to be a
Postgres this app can reach. A BWEZE backend's Postgres is not reachable from
outside the backend, so point `DATABASE_URL` at a Postgres you run and create
the `better_auth` schema there first. For Better Auth run inside the backend
itself, with no database of your own, use Bweze Auth instead
(https://docs.bweze.com/bweze-auth).

Then:

```bash
npm run setup   # bootstrap migration, Better Auth's tables, your migrations
npm run dev     # http://localhost:3000/sign-up
```

## Without the CLI

Copy `src/` and `migrations/` into your project, add the dependencies and
scripts from `manifest.json`'s `packageJsonPatch` to your `package.json`, and
put the variables from its `envExampleAppend` in `.env.local`.

## License

Apache-2.0 (https://www.apache.org/licenses/LICENSE-2.0). Adapted from the
InsForge templates (https://github.com/InsForge/insforge-templates),
Copyright InsForge, Apache-2.0. This README and `manifest.json` stay in the
download; the CLI copies neither into your project.
