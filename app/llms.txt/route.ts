import { source } from '@/lib/source';
import { llms } from 'fumadocs-core/source';

export const revalidate = false;

const intro = `# BWEZE Docs

> BWEZE has three products: BWEZE Deploy (app hosting from Git and hosted Postgres backends), BWEZE SMS and BWEZE Domains, behind one workspace and one REST API (https://api.bweze.com/v1, spec at /v1/openapi.json). Every page below is also markdown: add .md to its URL. Everything in one file: https://docs.bweze.com/llms-full.txt. What changed, newest first: https://docs.bweze.com/changelog.md
`;

export function GET() {
  return new Response(llms(source).index().replace(/^# Docs\n/, intro));
}
