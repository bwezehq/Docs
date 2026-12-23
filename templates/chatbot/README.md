# AI chatbot for BWEZE

A Next.js chat app on a BWEZE backend, through
[`@bweze/platform`](https://www.npmjs.com/package/@bweze/platform):
streaming replies, chat history in Postgres, attachments in storage, and
sign-in.

- Streaming chat with a model picker (`provider/model` ids)
- Chat history per signed-in user, with row-level security
- Image, PDF and text attachments, uploaded to the `chat-attachments` bucket
- Email and password, Google and GitHub sign-in
- shadcn/ui components and Tailwind CSS

## Start

```bash
npx bweze create --template chatbot
```

The CLI creates a backend, downloads this template, writes `.env.local`,
creates the tables and bucket from `db/init.sql` and installs
dependencies. Then `npm run dev` and open http://localhost:3000.

## Where replies come from

| `AI_PROVIDER` | What it calls |
| --- | --- |
| `bweze` (default) | The backend's AI endpoint, as the signed-in user. BWEZE backends do not run it yet |
| `openai-compatible` | An OpenAI-compatible API from this app's server, with your key in `AI_API_KEY`. `AI_BASE_URL` defaults to OpenRouter, which understands the model ids in `lib/constants.ts` |

On a BWEZE backend, set `AI_PROVIDER=openai-compatible` and `AI_API_KEY` in
`.env.local`. Keep the key on the server: it is never sent to the browser.

## Run it yourself

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_BWEZE_URL` and
   `NEXT_PUBLIC_BWEZE_ANON_KEY` from your backend's page in BWEZE Platform
   (https://platform.bweze.com), plus the AI variables above.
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

The starter prompts are in `components/chat-empty-state.tsx`, the models in
`lib/constants.ts`, and the system prompt in `lib/bweze.ts`.
