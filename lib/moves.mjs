// Every docs address that moved when the docs were split by product
// (2026-12-22): old path -> new path. next.config.mjs answers each old
// address, its .md copy and its older /docs/... form with a 301 straight to the
// new one. tests/redirects.test.mjs checks them all. Never delete a line: old
// addresses live on in search results, emails, npm READMEs and error messages.
export const moves = {
  // The SMS tutorial that lived here is /sms/quickstart now.
  '/quickstart': '/deploy/quickstart',

  '/templates': '/deploy/templates',
  '/services': '/deploy/services',
  '/jobs': '/deploy/jobs',
  '/functions': '/deploy/functions',
  '/datastores': '/deploy/datastores',
  '/environment': '/deploy/environment',
  '/networking': '/deploy/networking',
  '/projects': '/deploy/projects',
  '/blueprints': '/deploy/blueprints',
  '/backends': '/deploy/backends',
  '/bweze-auth': '/deploy/bweze-auth',
  '/preview-databases': '/deploy/preview-databases',
  '/queues': '/deploy/queues',
  '/migrate-supabase': '/deploy/migrate-supabase',
  '/frameworks/nextjs': '/deploy/frameworks/nextjs',
  '/frameworks/react': '/deploy/frameworks/react',
  '/frameworks/vue': '/deploy/frameworks/vue',
  '/frameworks/nuxt': '/deploy/frameworks/nuxt',
  '/frameworks/svelte': '/deploy/frameworks/svelte',

  '/messaging': '/sms/messaging',
  '/messaging-contacts': '/sms/contacts',
  '/messaging-bulk': '/sms/bulk',
  '/messaging-campaigns': '/sms/campaigns',
  '/messaging-webhooks': '/sms/webhooks',
  '/verify': '/sms/verify',
  '/conversations': '/sms/conversations',
  '/voice-ai': '/sms/voice-ai',
  '/ussd': '/sms/ussd',
  '/sender-ids': '/sms/sender-ids',
  '/inbound-numbers': '/sms/inbound-numbers',
  '/migrate-pindo': '/sms/migrate-pindo',

  '/dns': '/domains/dns',
  '/registrar': '/domains/registrar',

  '/workspaces': '/account/workspaces',
  '/api-tokens': '/account/api-tokens',
  '/sign-in-with-bweze': '/account/sign-in-with-bweze',
  '/billing': '/account/billing',
  '/pricing': '/account/pricing',

  '/errors': '/api/errors',

  // BWEZE does not offer self-hosting.
  '/self-hosting': '/deploy/backends',
};

/**
 * Pages whose address stayed but whose sections moved to other pages. A server
 * never sees the #fragment, so components/moved-anchors.tsx sends a reader who
 * arrives on an old anchor to its new page.
 */
export const movedAnchors = {
  '/deploy': {
    'deploy-a-repo': '/deploy/git#deploy-a-repo',
    'pick-the-repo': '/deploy/git#pick-the-repo',
    'choose-how-it-builds': '/deploy/git#choose-how-it-builds',
    'configure-the-service': '/deploy/git#configure-the-service',
    deploy: '/deploy/git#deploy',
    'private-repos': '/deploy/git#private-repos',
    'every-push-ships': '/deploy/git#every-push-ships',
    'how-a-deploy-runs': '/deploy/git#how-a-deploy-runs',
    'roll-back': '/deploy/git#roll-back',
    logs: '/deploy/git#logs',
    'redeploy-and-remove': '/deploy/git#redeploy-and-remove',
    'pull-request-previews': '/deploy/git#pull-request-previews',
    'turn-previews-on': '/deploy/git#turn-previews-on',
    'what-a-preview-gets': '/deploy/git#what-a-preview-gets',
    'when-a-preview-goes-away': '/deploy/git#when-a-preview-goes-away',
  },
  // /quickstart was the SMS tutorial: its 301 goes to Deploy's and keeps the #section.
  '/deploy/quickstart': {
    'get-a-token-and-some-balance': '/sms/quickstart#get-a-token-and-some-balance',
    'set-up-the-project': '/sms/quickstart#set-up-the-project',
    'issue-and-check-codes': '/sms/quickstart#issue-and-check-codes',
    'send-it-over-bweze': '/sms/quickstart#send-it-over-bweze',
    'try-it': '/sms/quickstart#try-it',
  },
  '/domains/registrar': {
    'going-live---operational-prerequisites': '/domains/registrar#what-happens-today',
  },
  '/domains': {
    'search-availability--price---get-v1domainssearch': '/domains/register#search-availability--price---get-v1domainssearch',
    prices: '/domains/register#prices',
    'buy-a-domain---post-v1projectsidregister-domain':
      '/domains/register#buy-a-domain---post-v1projectsidregister-domain',
    'your-registrations---get-v1registrations': '/domains/register#your-registrations---get-v1registrations',
    'renew-a-domain---post-v1registrationsidrenew': '/domains/register#renew-a-domain---post-v1registrationsidrenew',
    'whois-privacy': '/domains/register#whois-privacy',
    'check-a-rw-domain---get-v1domainsrwname': '/domains/register#check-a-rw-domain---get-v1domainsrwname',
    'transfer-a-domain-in---post-v1registrationstransfers':
      '/domains/transfer#transfer-a-domain-in---post-v1registrationstransfers',
    'connect-a-domain-you-own---post-v1projectsiddomains':
      '/domains/connect#connect-a-domain-you-own---post-v1projectsiddomains',
    'add-the-records-at-your-dns-provider': '/domains/connect#add-the-records-at-your-dns-provider',
    'verify-the-domain': '/domains/connect#verify-the-domain',
    'detach-a-domain': '/domains/connect#detach-a-domain',
    'errors-when-connecting': '/domains/connect#errors-when-connecting',
  },
};

/** The rules for next.config.mjs. 301, not Next's default 308 for `permanent`. */
export function docsRedirects() {
  const rules = [];
  for (const [from, to] of Object.entries(moves)) {
    for (const prefix of ['', '/docs']) {
      rules.push({ source: `${prefix}${from}`, destination: to, statusCode: 301 });
      rules.push({ source: `${prefix}${from}.md`, destination: `${to}.md`, statusCode: 301 });
    }
  }
  // Pages used to live under /docs; they are at the root now.
  rules.push(
    { source: '/docs', destination: '/', statusCode: 301 },
    { source: '/docs.md', destination: '/index.md', statusCode: 301 },
    { source: '/docs/:path+', destination: '/:path+', statusCode: 301 },
  );
  return rules;
}
