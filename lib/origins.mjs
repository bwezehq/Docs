// docs.bweze.com opens on the docs of the product you came from: a visitor who
// follows a link from sms.bweze.com to the docs' front page lands on /sms.
// Browsers say which site a link was on (the Referer header), so no link needs
// a parameter. The dashboard serves every product from one host, so its links
// name the page they want.
export const productHomes = {
  'https://deploy.bweze.com': '/deploy',
  'https://sms.bweze.com': '/sms',
  'https://domains.bweze.com': '/domains',
};

/** The rules for next.config.mjs. 307: the same address answers each visitor differently. */
export function originRedirects() {
  return Object.entries(productHomes).map(([origin, home]) => ({
    source: '/',
    has: [{ type: 'header', key: 'referer', value: `${origin.replaceAll('.', '\\.')}(?:/.*)?` }],
    // A reload repeats the Referer of the first visit. Browsers mark it with
    // Cache-Control, so a reader who went on to the front page stays there.
    missing: [{ type: 'header', key: 'cache-control' }],
    destination: home,
    statusCode: 307,
  }));
}
