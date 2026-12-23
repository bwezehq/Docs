# Contributing

Thank you for helping. A typo, an unclear step and an example that does not run
are all worth a pull request.

## Small fixes

Choose **Edit this page** at the end of the page on
[docs.bweze.com](https://docs.bweze.com). GitHub makes the fork and the pull
request for you.

## Anything larger

1. For a new page, [open an issue](https://github.com/bwezehq/Docs/issues/new/choose)
   first, so nobody writes it twice.
2. Read [STYLE.md](STYLE.md). A new page starts from
   [page-template.mdx](page-template.mdx) and goes in the `meta.json` of its
   folder.
3. Run the checks before you open the pull request:

   ```bash
   pnpm typecheck
   pnpm test
   pnpm build        # fails on a broken link
   ```

4. Name the product first in the title: `SMS: say when a sender ID is needed`.

## What not to edit here

- **Endpoint pages** (`/api/<group>/<operation>`) are made from `openapi.json`,
  which is a copy of what the API publishes. Open an issue: we change the API's
  description, and the pages follow.
- **Addresses.** A page that moves needs its old address in `lib/moves.mjs`, so
  no link breaks.

## Help with your account

Issues here are about the documentation, and they are public: never put a
token, a phone number or a customer's data in one. For help with your account
or a project, see [bweze.com/support](https://bweze.com/support/).

## Licence

By contributing you agree that your work is published under this repository's
licences: [CC BY 4.0](LICENSE) for documentation, [MIT](LICENSE-CODE) for code
and [Apache 2.0](templates/LICENSE) for `templates/`.
