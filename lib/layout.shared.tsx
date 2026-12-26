import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { DocsLockup } from '@/components/logo';
import { links, repoUrl } from './shared';

// Light or dark follows the OS, as on the sites: no switch.
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <DocsLockup />,
      url: '/',
    },
    themeSwitch: { enabled: false },
    githubUrl: repoUrl,
    links: [
      { text: 'Changelog', url: '/changelog' },
      { text: 'bweze.com', url: links.site, external: true, secondary: true, on: 'menu' },
      {
        type: 'button',
        text: 'Open dashboard',
        url: links.dashboard,
        external: true,
        secondary: false,
      },
    ],
  };
}
