# Working on BWEZE's docs

The source of docs.bweze.com. `README.md` says where things are, `STYLE.md` how
pages are written: read `STYLE.md` before you write or change a page.

This repository is public. Nothing goes in a page, a comment, a commit message
or an issue that BWEZE has not already said in public.

## Before you write

- Write only what the product does today. Try the command or the request; do not
  describe it from memory.
- Pages are MDX. In prose, `{`, `}` and `<` need backticks.
- `Steps`, `Tabs`, cards and lucide icons work without an import
  (`components/mdx.tsx`).
- Link other pages by address (`/account/billing#top-up`), the dashboard as
  `dashboard:/...` and the Deploy site as `deploy-site:/...`.

## Checks

| Command | What it proves |
| --- | --- |
| `pnpm typecheck` | Frontmatter, `meta.json` and the code |
| `pnpm test` | Every page is in a sidebar, old addresses redirect, the API tables match `openapi.json`, the templates pack the same way twice |
| `pnpm build` | The site builds and no internal link or `#section` is broken |
| `vale content STYLE.md` | The writing rules a machine can check (`vale sync` once first) |

## Rules

- A page that moves or goes away: add its old address to `lib/moves.mjs` and to
  `tests/redirects.test.mjs`. Never delete a line there.
- `openapi.json` is a copy. Never edit it: `pnpm openapi:pull` takes what
  api.bweze.com publishes. A new endpoint also needs a row in
  `content/docs/api/index.mdx`, a new error code one in
  `content/docs/api/errors.mdx`.
- `public/schemas/bweze.json` is a copy too, of the schema `bweze.json` files are
  checked against.
- Templates (`templates/`) ship without a lockfile, and no file is over 200 KB.
- The framework guides in `content/docs/deploy/frameworks` are also served to
  agents by every BWEZE backend: say so in the pull request when you change one.
