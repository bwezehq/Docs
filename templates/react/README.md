# React starter for BWEZE

A React app (Vite, React Router, Tailwind CSS) with sign-in already wired to a
BWEZE backend through [`@bweze/platform`](https://www.npmjs.com/package/@bweze/platform).

- Email and password sign-up, sign-in, email verification and password reset
- Google and GitHub sign-in when your backend has them turned on
- A shared auth context, a protected route that shows the signed-in user
- A todo list on the protected page, stored in your backend's Postgres, with
  setup steps to hand to your coding agent

## Start

```bash
npx bweze create --template react
```

The CLI creates a backend, downloads this template, writes `.env.local` with
the backend's URL and anon key, installs dependencies and installs the BWEZE
agent skills. Then:

```bash
npm run dev   # http://localhost:5173
```

## Run it yourself

1. Copy `.env.example` to `.env.local` and set `VITE_BWEZE_URL` and
   `VITE_BWEZE_ANON_KEY` from your backend's page in BWEZE Platform
   (https://platform.bweze.com).
2. `npm install`, then `npm run dev`.
3. Link the folder so the CLI and your agent act on that backend:
   `npx bweze link --project-id <your-project-id>`.

The todo list needs a `todos` table. The protected page shows the prompt to
give your coding agent, or create it with `npx bweze db query`.

## Sign-in redirects

Google and GitHub sign-in and emailed links come back to `/auth/callback`.
Add `http://localhost:5173/auth/callback` (and your deployed URL) to your
backend's allowed redirect URLs, under Authentication settings.

## Deploy

Push the folder to a GitHub repository and deploy it from BWEZE Platform
(https://docs.bweze.com/deploy). Set `VITE_BWEZE_URL` and
`VITE_BWEZE_ANON_KEY` on the service: Vite reads them at build time.
