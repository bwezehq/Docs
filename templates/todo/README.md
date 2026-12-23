# Todo list for BWEZE

The smallest BWEZE app: a Next.js to-do list that reads and writes a `todo`
table in your backend's Postgres with
[`@bweze/platform`](https://www.npmjs.com/package/@bweze/platform). No sign-in.

## Start

```bash
npx bweze create --template todo
```

The CLI creates a backend, downloads this template, writes `.env.local`,
creates the `todo` table from `db/init.sql` and installs
dependencies. Then `npm run dev` and open http://localhost:3000.

## Run it yourself

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_BWEZE_URL` and
   `NEXT_PUBLIC_BWEZE_ANON_KEY` from your backend's page in BWEZE Platform
   (https://platform.bweze.com).
2. Link the folder and create the table:

   ```bash
   npx bweze link --project-id <your-project-id>
   npx bweze db query --unrestricted "$(cat db/init.sql)"
   ```

3. `npm install`, then `npm run dev`.

The table has no row-level security, so anyone with the anon key can read and
change every row. Turn it on and add policies before you use this for real data.
