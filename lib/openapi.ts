import { createOpenAPI, type OpenAPIPageData } from 'fumadocs-openapi/server';
import openapiSpec from '../openapi.json';
import { apiUrl, siteUrl } from './shared';

type Json = Record<string, unknown>;

/**
 * The API reference: one page per operation at /api/<tag>/<operation>, from
 * openapi.json, a copy of what the API serves at
 * https://api.bweze.com/v1/openapi.json (`pnpm openapi:pull`). content/docs/api
 * holds the pages that are written by hand (overview, error codes) and the
 * order of the tags.
 */
export const openapi = createOpenAPI({
  input: { bweze: () => withExamples() as never },
});

/** What the request examples put in a path: MESSAGE_ID reads better than "string". */
const PLACEHOLDERS: Record<string, string> = {
  messages: 'MESSAGE_ID',
  verify: 'VERIFICATION_ID',
  registrations: 'REGISTRATION_ID',
  domains: 'DOMAIN_ID',
  projects: 'PROJECT_ID',
  services: 'SERVICE_ID',
  jobs: 'JOB_ID',
  cron: 'CRON_ID',
  firewall: 'RULE_ID',
  backends: 'BACKEND_ID',
  zones: 'mycompany.com',
  rw: 'mycompany',
};

/** The shape of every error, for the endpoint pages. /api/errors lists the codes. */
const ERROR_EXAMPLE = {
  error: { code: 'ERROR_CODE', message: 'What went wrong, in a sentence.', docs: `${siteUrl}/errors/ERROR_CODE` },
};

/**
 * A copy of the spec with an example for every path parameter, and one for each
 * body and error where Fumadocs looks for it: on the media type, not in the
 * schema.
 */
function withExamples() {
  const document = structuredClone(openapiSpec) as unknown as { paths: Record<string, Record<string, Json>> };
  for (const [path, item] of Object.entries(document.paths)) {
    for (const operation of Object.values(item)) {
      for (const parameter of (operation.parameters ?? []) as Json[]) {
        if (parameter.in !== 'path') continue;
        const segments = path.split('/');
        const before = segments[segments.indexOf(`{${parameter.name}}`) - 1];
        if (!PLACEHOLDERS[before]) throw new Error(`${path}: add a placeholder for "${before}" to lib/openapi.ts.`);
        parameter.example = PLACEHOLDERS[before];
      }
      const content = (operation.requestBody as Json | undefined)?.content as Record<string, Json> | undefined;
      for (const media of Object.values(content ?? {})) media.example ??= exampleOf(media.schema as Json);
      for (const response of Object.values(operation.responses as Record<string, Json>)) {
        if (!isError(schemaOf(response))) continue;
        (response.content as Record<string, Json>)['application/json'].example = ERROR_EXAMPLE;
      }
    }
  }
  return document;
}

function exampleOf(schema: Json): unknown {
  const { allOf, example } = resolve(schema) as { allOf?: Json[]; example?: unknown };
  if (example !== undefined) return example;
  return allOf?.map(exampleOf).find((value) => value !== undefined);
}

const kebab = (id: string) => id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const operationIds = new Map(
  Object.entries(openapiSpec.paths).flatMap(([path, item]) =>
    Object.entries(item).map(([method, op]) => [`${method} ${path}`, (op as { operationId: string }).operationId]),
  ),
);

export async function apiReferenceSource() {
  const source = await openapi.staticSource({
    per: 'operation',
    baseDir: 'api',
    groupBy: 'tag',
    meta: true,
    name: (entry) => {
      if (entry.type !== 'operation') throw new Error('The spec has only operations.');
      return kebab(operationIds.get(`${entry.item.method.toLowerCase()} ${entry.item.path}`)!);
    },
  });
  return {
    // content/docs/api/meta.json orders the tab, not the generated one.
    files: source.files
      .filter((file) => file.path !== 'api/meta.json')
      .map((file) => {
        // Shown as plain text: search results, social cards, the links under a page.
        if (file.type === 'page') file.data.description = file.data.description?.replaceAll('`', '');
        return file;
      }),
  };
}

function operationAt(path: string, method: string) {
  return (openapiSpec.paths as unknown as Record<string, Record<string, Json>>)[path][method.toLowerCase()];
}

/** Whether the page's endpoint answers without a token. */
export function needsNoToken(data: OpenAPIPageData) {
  const { operations = [] } = data.getOpenAPIPageProps();
  return operations.every(({ path, method }) => (operationAt(path, method).security as unknown[] | undefined)?.length === 0);
}

/** The page as markdown for .md, llms-full.txt and agents: the operation with its schemas filled in. */
export function operationMarkdown(data: OpenAPIPageData): string {
  const { operations = [] } = data.getOpenAPIPageProps();
  return operations
    .map(({ path, method }) => {
      const op = operationAt(path, method);
      const lines = [`\`${method.toUpperCase()} ${apiUrl}${path}\``, String(op.description ?? '')];

      const parameters = (op.parameters ?? []) as Json[];
      if (parameters.length > 0) {
        lines.push(
          '## Parameters',
          parameters
            .map((p) => {
              const schema = p.schema as Json;
              const facts = [p.in, schema.type, p.required ? 'required' : 'optional'].join(', ');
              return `- \`${p.name}\` (${facts})${p.description ? `: ${p.description}` : ''}`;
            })
            .join('\n'),
        );
      }
      const body = schemaOf(op.requestBody as Json | undefined);
      if (body) {
        const example = exampleOf(body);
        if (example) lines.push('## Example body', fence(example));
        lines.push('## Body', fence(inline(body)));
      }

      lines.push('## Responses');
      for (const [status, response] of Object.entries(op.responses as Record<string, Json>)) {
        const schema = schemaOf(response);
        lines.push(`**${status}**: ${response.description}`);
        if (schema && !isError(schema)) lines.push(fence(inline(schema)));
      }
      lines.push('Errors have the shape described at [Errors](/api#errors); every code is on [Error codes](/api/errors).');
      return lines.filter(Boolean).join('\n\n');
    })
    .join('\n\n');
}

function schemaOf(node: Json | undefined): Json | undefined {
  const content = node?.content as Record<string, { schema: Json }> | undefined;
  return content?.['application/json']?.schema;
}

function isError(schema: Json | undefined) {
  return schema?.$ref === '#/components/schemas/Error';
}

function fence(value: unknown) {
  return `\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\``;
}

/** Replaces each $ref by the schema it names, so the block reads on its own. */
function inline(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(inline);
  if (value === null || typeof value !== 'object') return value;
  const { $ref, ...rest } = value as Json;
  if ($ref) return { ...(inline(resolve(value as Json)) as Json), ...rest };
  return Object.fromEntries(Object.entries(rest).map(([key, item]) => [key, inline(item)]));
}

/** The schema a $ref names, or the schema itself. */
function resolve(schema: Json): Json {
  if (typeof schema.$ref !== 'string') return schema;
  const name = schema.$ref.split('/').at(-1) as keyof typeof openapiSpec.components.schemas;
  return openapiSpec.components.schemas[name] as unknown as Json;
}
