import { getPageImage, source } from '@/lib/source';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';

export const revalidate = false;

// The brand's symbol (components/logo.tsx), drawn on its own for the card.
const SYMBOL =
  'M59.29 34.92L206.21 119.75A10 10 0 0 0 219.36 116.87A40 40 0 0 1 263.71 101.75A5 5 0 0 1 265.78 110.07L89.78 286.07A5 5 0 0 1 82.71 278.99L96.85 264.85A120 120 0 0 0 117.93 123.63A280 280 0 0 0 53.52 43.04A5 5 0 0 1 59.29 34.92Z';

// A square mist panel on the jacaranda frame, the way the sites set a section.
export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#dc99fc', padding: 24 }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          background: '#f0f0ee',
          color: '#1c1c1c',
          padding: '64px 72px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="34" height="40" viewBox="0 0 850.32 1000">
            <path transform="translate(-204.58 -135.07) scale(3.95)" d={SYMBOL} fill="#1c1c1c" />
          </svg>
          <div style={{ fontSize: 30, letterSpacing: '-0.02em' }}>bweze</div>
          <div style={{ width: 2, height: 26, background: '#d4d4d0' }} />
          <div style={{ fontSize: 22, letterSpacing: '0.12em', color: '#6b6b67' }}>DOCS</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 76, lineHeight: 1.02, letterSpacing: '-0.035em', maxWidth: 980 }}>
            {page.data.title}
          </div>
          {page.data.description ? (
            <div style={{ fontSize: 30, lineHeight: 1.35, color: '#6b6b67', maxWidth: 960 }}>
              {page.data.description}
            </div>
          ) : null}
        </div>
        <div style={{ display: 'flex', fontSize: 22, color: '#6b6b67' }}>docs.bweze.com{page.url}</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImage(page).segments,
  }));
}
