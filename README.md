# BWEZE documentation

The source of [docs.bweze.com](https://docs.bweze.com): the guides, the API and
CLI references, and the starter templates that `bweze create` downloads.

Found a mistake or something missing? Choose **Edit this page** at the end of
any page, or [open an issue](https://github.com/bwezehq/Docs/issues/new/choose).
[CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## Run it

You need Node.js 22 or later and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:3001
```

## Where things are

| Path | What |
| --- | --- |
| `content/docs/<product>/` | The pages: `deploy`, `sms`, `domains`, and `account`, `api`, `cli`. `(start)` holds the ones at the root |
| `content/docs/<product>/meta.json` | The order of the sidebar and its sections |
| `openapi.json` | The API description the endpoint pages are made from, pinned from [api.bweze.com](https://api.bweze.com/v1/openapi.json) |
| `templates/` | The starter templates, served at `docs.bweze.com/templates` |
| `STYLE.md`, `page-template.mdx` | How pages are written, and a page to start from |
| `lib/moves.mjs` | Every address a page used to have, and where it went |
| `lib/origins.mjs` | Which product's docs the front page opens on, by the BWEZE site a visitor came from |
| `lib/changelog.mjs` | The [changelog](https://docs.bweze.com/changelog), read from the feed at [bweze.com/changelog/feed.json](https://bweze.com/changelog/feed.json) |
| `app/`, `components/`, `lib/` | The site: [Fumadocs](https://fumadocs.dev) on Next.js |
| `scripts/`, `tests/` | The checks: links, redirects, the sidebar, the API tables, the templates |

Agents can read every page as markdown (add `.md` to its address), or start from
[llms.txt](https://docs.bweze.com/llms.txt).

## Security

Please don't open an issue for a vulnerability. Write to
[security@bweze.com](mailto:security@bweze.com).

## Licence

- The documentation is under [CC BY 4.0](LICENSE).
- The code of the site, and the code samples in the pages, are under the
  [MIT licence](LICENSE-CODE).
- `templates/` is under the [Apache License 2.0](templates/LICENSE); see its
  [NOTICE](templates/NOTICE).

These licences give no right to the BWEZE name or logos, or to the names and
logos of the other companies the pages mention.
