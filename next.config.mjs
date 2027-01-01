import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // This app serves its few pictures as they are, so the /_next/image endpoint stays off.
  images: { unoptimized: true },
  // Keeps `next dev` from adding an AGENTS.md file to the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default withNextIntl(nextConfig);
