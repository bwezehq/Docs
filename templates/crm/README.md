# CRM for BWEZE

A Next.js sales CRM on a BWEZE backend, through
[`@bweze/platform`](https://www.npmjs.com/package/@bweze/platform). Every
record belongs to the signed-in user, enforced by row-level security.

- Leads with scoring, notes, activities, follow-ups and document uploads
- A drag-and-drop pipeline across stages
- Lead-to-client conversion, clients and projects
- Email and password, Google and GitHub sign-in
- shadcn/ui-style components and Tailwind CSS

## Start

```bash
npx bweze create --template crm
```

The CLI creates a backend, downloads this template, writes `.env.local`,
creates the schema from `db/init.sql` and installs dependencies.
Then `npm run dev`, open http://localhost:3000, sign up, and use **Seed CRM
defaults** on the dashboard for starter stages and sources.

## Run it yourself

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_BWEZE_URL` and
   `NEXT_PUBLIC_BWEZE_ANON_KEY` from your backend's page in BWEZE Platform
   (https://platform.bweze.com).
2. Link the folder and create the schema:

   ```bash
   npx bweze link --project-id <your-project-id>
   npx bweze db query --unrestricted "$(cat db/init.sql)"
   ```

3. `npm install`, then `npm run dev`.

Sign-in links and OAuth come back to `/auth/callback`: add
`http://localhost:3000/auth/callback` (and your deployed URL) to the backend's
allowed redirect URLs, under Authentication settings.

## Make it yours

- **A new lead field:** add the column in `db/init.sql`, run it
  again, then add it to `lib/queries.ts` and the lead form and detail
  components in `components/leads/`.
- **Pipeline stages:** insert or rename rows in `lead_stages`:

  ```sql
  insert into public.lead_stages (name, order_index, user_id)
  values ('Qualified', 2, auth.uid());
  ```

- **Starter data:** change the `seed_crm_defaults` function in
  `db/init.sql`, or remove the seed button.
