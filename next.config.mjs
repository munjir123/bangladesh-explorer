import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Plain files for hosts without a server, such as GitHub Pages: set STATIC_EXPORT=1 for the build.
const isStatic = process.env.STATIC_EXPORT === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Folder the site is served from, such as /bangladesh-explorer on GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // File hosts look for /bn/map/index.html, so there every address ends with a slash.
  ...(isStatic && { output: 'export', trailingSlash: true }),
  env: { NEXT_PUBLIC_TRAILING_SLASH: isStatic ? '/' : '' },
  // This app serves its few pictures as they are, so the /_next/image endpoint stays off.
  images: { unoptimized: true },
  // Keeps `next dev` from adding an AGENTS.md file to the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default withNextIntl(nextConfig);
