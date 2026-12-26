# How BWEZE's docs are written

docs.bweze.com follows the [Google developer documentation style
guide](https://developers.google.com/style) for words and
[Diátaxis](https://diataxis.fr) for structure. This page holds only what is
specific to BWEZE, and wins where it disagrees with either. Docs are in
English.

A new page starts from [`page-template.mdx`](page-template.mdx).
[Vale](https://vale.sh) checks the rules a machine can check (`.vale.ini`), here
and on every pull request.

## Before anything else

- **Write only what the code does today.** Read the code or run the command
  first. When something is missing, say so plainly where the reader would look
  for it.
- **Write for the reader, not for us.** How BWEZE runs its own servers and which
  tools its team uses don't help anyone build, so leave them out.
- **Money**: amounts are in RWF, as a unit. Being billed in RWF is not a
  selling point, so don't write it as one.
- BWEZE does not offer self-hosting. Don't describe or suggest it.

## Where a page goes

Each tab is a folder with `"root": true` in its `meta.json`: Get started,
Deploy, SMS, Domains, Account & billing, API reference, CLI reference. The
three products use the same order, so a reader who knows one knows the others:

| Section | Answers | Written as |
| --- | --- | --- |
| Overview (`index`) | What is this, and is it for me? | What it does, what it does not, where to start |
| Quickstart | Can I see it work? | One path from nothing to a result, with no choices |
| Guides | How do I do this one thing? | Steps toward a goal the reader already has |
| Concepts | How does it work, and why? | Explanation, with no steps |
| Reference | What exactly does this field do? | Tables and facts, complete and dry |
| Migrate and troubleshoot | How do I move here? What went wrong? | From what they have, or what they see |

A page does one of these jobs. If a guide grows a long explanation, move it to
a concept page and link it.

**Addresses don't change.** When a page has to move, add its old address to
`lib/moves.mjs` and to the list in `tests/redirects.test.mjs`. When a section
moves to another page, or a heading is reworded, keep its old anchor with
`<span id="old-anchor" />` or add it to `movedAnchors`.

## Names

| Write | For | Not |
| --- | --- | --- |
| BWEZE | The company, and all products together | Bweze, bweze |
| BWEZE Deploy, then Deploy | App hosting and backends | BWEZE Platform, hosting |
| BWEZE SMS, then SMS | Messages, Verify, USSD, voice | |
| BWEZE Domains, then Domains | Registration, transfer, DNS | |
| the BWEZE dashboard, then the dashboard | The app where people manage everything | the console, the platform, the portal |
| the CLI, `bweze` | The command-line tool | |
| Deploy wallet, SMS wallet, Domains wallet | The prepaid balance of each product | account, credits |
| API token | A `bw_sk_...` or `bw_pk_...` token | API key, except a third party's own term |

Some labels in the dashboard still use an older name (**Platform billing**).
Write the label as it is on the screen, and the product's name everywhere
else.

## Words

- Talk to the reader: "you", present tense, active voice. "We" is BWEZE, for
  something BWEZE does ("we let accounts in from the waitlist").
- Put the goal before the action: "To roll back, choose **Redeploy**."
- Headings and titles are in sentence case. A guide's title starts with a verb.
- Leave out *simply*, *just*, *easily* and *please*.
- Use a hyphen with spaces, a comma or a new sentence. No em dashes.
- Expand an abbreviation the first time a page uses it, or link the
  [glossary](https://docs.bweze.com/glossary).
- Mark interface labels in bold, exactly as they are written, with a chevron
  between levels: **Manage workspace › API tokens**.
- Mark code, commands, file names, fields, codes and values in backticks.

## Links

- Link inside the docs by address: `[Billing](/account/billing#top-up)`. The
  build fails on a page or a section that does not exist.
- Link the dashboard as `[Deployments](dashboard:/dashboard/deploy)` and the
  Deploy site as `deploy-site:/`. Both addresses will change; they live in
  `lib/shared.ts` and nowhere else.
- The link text says where it goes. Never "here".

## Code

- Every example runs as it is, after the reader replaces what is in capitals
  (`PROJECT_ID`, `bw_sk_...`).
- Install and run commands go in an ` ```npm ` block: readers get tabs for npm,
  pnpm, yarn and bun.
- Tell the language of every block, and give a file its name with
  `title="server.mjs"`.
- Read secrets from the environment. Never put a real token, phone number or
  address in an example: use `+250788123456`, `203.0.113.10` and
  `mycompany.rw`.
- Say what a command prints or changes when the reader needs it to go on. Say
  it before the command when it spends money or deletes something.

## The API and CLI references

The endpoint pages come from `openapi.json`, a copy of what the API publishes at
[api.bweze.com/v1/openapi.json](https://api.bweze.com/v1/openapi.json). Never edit
the copy: `pnpm openapi:pull` renews it. A new endpoint needs a row in the
tables of `content/docs/api/index.mdx` (a test compares them). An error code
needs a row in `content/docs/api/errors.mdx`, with `<code id="the_code">`. A
renamed operation moves its page: add the old address to `lib/moves.mjs`.

An operation's summary is its page title: a verb and an object ("Renew a
domain"). Its description starts with the permission ("Needs `dns:update`.")
and says when it spends money.
