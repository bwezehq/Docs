# Next.js starter for BWEZE

A Next.js App Router app (Tailwind CSS) with sign-in already wired to a BWEZE
backend through [`@bweze/platform`](https://www.npmjs.com/package/@bweze/platform).

- Email and password sign-up, sign-in, email verification and password reset,
  run as Server Actions
- Sessions in httpOnly cookies, refreshed on the server
- Google and GitHub sign-in when your backend has them turned on
- A protected route that shows the signed-in user, and a todo list stored in
  your backend's Postgres, with setup steps to hand to your coding agent

## Start

```bash
npx bweze create --template nextjs
```

The CLI creates a backend, downloads this template, writes `.env.local` with
the backend's URL and anon key, installs dependencies and installs the BWEZE
agent skills. Then:

```bash
npm run dev   # http://localhost:3000
```

Add Better Auth instead of the backend's own sign-in with
`npx bweze create --template nextjs --auth better-auth`.

## Run it yourself

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_BWEZE_URL`,
   `NEXT_PUBLIC_BWEZE_ANON_KEY` (from your backend's page in BWEZE Platform,
   https://platform.bweze.com) and `NEXT_PUBLIC_APP_URL`.
2. `npm install`, then `npm run dev`.
3. Link the folder so the CLI and your agent act on that backend:
   `npx bweze link --project-id <your-project-id>`.

## Sign-in redirects

Google and GitHub sign-in and emailed links come back to `/auth/callback`.
Add `http://localhost:3000/auth/callback` (and your deployed URL) to your
backend's allowed redirect URLs, under Authentication settings.

## Deploy

Push the folder to a GitHub repository and deploy it from BWEZE Platform
(https://docs.bweze.com/deploy), with the three variables from `.env.example`
set on the service and `NEXT_PUBLIC_APP_URL` set to its public URL.
