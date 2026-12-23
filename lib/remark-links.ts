import { links } from './shared';

const schemes: Record<string, string> = {
  'dashboard:': links.dashboard,
  'deploy-site:': links.deploySite,
};

interface Node {
  type: string;
  url?: string;
  children?: Node[];
}

/**
 * Turns `[the dashboard](dashboard:/)` into a link to the dashboard's address
 * in lib/shared.ts, in the page and in its markdown copy (.md, llms-full.txt).
 */
export function remarkLinks() {
  return (tree: unknown) => visit(tree as Node);
}

function visit(node: Node) {
  if ((node.type === 'link' || node.type === 'definition') && node.url) {
    for (const [scheme, base] of Object.entries(schemes)) {
      if (node.url.startsWith(scheme)) node.url = base + node.url.slice(scheme.length).replace(/^\/$/, '');
    }
  }
  node.children?.forEach(visit);
}
