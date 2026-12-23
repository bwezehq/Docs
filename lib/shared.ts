export const appName = 'BWEZE Docs';
export const siteUrl = 'https://docs.bweze.com';
/** The docs are the whole site: pages live at the root (/deploy/quickstart). */
export const docsRoute = '/';
export const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';

/**
 * Where the other BWEZE surfaces live, each address in this one place. Pages
 * never write the dashboard's or the Deploy site's host: they link
 * `dashboard:/path` and `deploy-site:/path`, which lib/remark-links.ts turns
 * into these addresses.
 */
export const links = {
  site: 'https://bweze.com',
  dashboard: 'https://platform.bweze.com',
  deploySite: 'https://deploy.bweze.com',
};

export const apiUrl = 'https://api.bweze.com';

/** This repository, for the links under each page. */
export const repoUrl = 'https://github.com/bwezehq/Docs';
