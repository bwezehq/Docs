import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';
import { docsRedirects } from './lib/moves.mjs';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Named, so that a lockfile in a folder above never makes Next guess another root.
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  // Every address a page has ever had: lib/moves.mjs.
  async redirects() {
    return docsRedirects();
  },
};

export default withMDX(config);
