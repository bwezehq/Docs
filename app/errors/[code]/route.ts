// The API's error envelope links to docs.bweze.com/errors/<code>. Every code is
// a row on /api/errors with the code as its id, so send the reader to that row.
// A relative Location keeps the host whatever a proxy in front calls it.
export async function GET(_req: Request, { params }: RouteContext<'/errors/[code]'>) {
  const { code } = await params;
  const anchor = /^[a-z0-9_]{1,64}$/.test(code) ? `#${code}` : '';
  return new Response(null, { status: 301, headers: { Location: `/api/errors${anchor}` } });
}
