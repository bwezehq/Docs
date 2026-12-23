import { NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred } from 'fumadocs-core/negotiation';
import { docsContentRoute } from '@/lib/shared';

// Pages live at the root beside a few route handlers; these paths are never
// pages. /api/... is the API reference, except the search endpoint.
const NOT_A_PAGE = /^\/(?:_next\/|api\/search$|og\/|llms[.-]|errors\/)/;

/** A page's markdown, served by app/llms.mdx: `/deploy/git` → `/llms.mdx/docs/deploy/git/content.md`. */
function markdownPath(path: string) {
  const slugs = path.replace(/^\/+|\/+$/g, '');
  return `${docsContentRoute}${slugs ? `/${slugs}` : ''}/content.md`;
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (NOT_A_PAGE.test(pathname)) return NextResponse.next();

  // Every page as markdown: /deploy/git.md, and /index.md for the index.
  if (pathname.endsWith('.md')) {
    const path = pathname.slice(0, -'.md'.length);
    return NextResponse.rewrite(new URL(markdownPath(path === '/index' ? '/' : path), request.nextUrl));
  }

  // Agents that ask for markdown get it at the page's own URL.
  if (isMarkdownPreferred(request) && !/\.[a-z0-9]+$/i.test(pathname)) {
    return NextResponse.rewrite(new URL(markdownPath(pathname), request.nextUrl));
  }

  return NextResponse.next();
}
