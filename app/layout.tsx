import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata, Viewport } from 'next';
import './global.css';
import { Geist, Geist_Mono } from 'next/font/google';
import { appName, siteUrl } from '@/lib/shared';

// Geist for text, Geist Mono for code (global.css maps Tailwind's font-sans/font-mono).
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appName, template: `%s | ${appName}` },
  description:
    'Guides and reference for BWEZE: deploy from Git, hosted Postgres backends, the SMS API, domains and DNS, and the prepaid wallet, from the dashboard, the CLI or the API.',
  applicationName: appName,
  openGraph: { siteName: appName, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f0f0ee' },
    { media: '(prefers-color-scheme: dark)', color: '#1c1c1c' },
  ],
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${geist.className}`} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider theme={{ defaultTheme: 'system', enableSystem: true }}>{children}</RootProvider>
      </body>
    </html>
  );
}
