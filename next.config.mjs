import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Turns off the /_next/image endpoint. This app does not use it, and Next.js 14 has
  // unpatched security advisories in it. Remove only after upgrading to Next.js 16+.
  images: { unoptimized: true },
};

export default withNextIntl(nextConfig);
