import type { Metadata } from 'next';
import { routing, type Locale } from '@/i18n/routing';

/**
 * REPLACE: set NEXT_PUBLIC_GITHUB_URL (see .env.example) or edit this fallback
 * once your repository exists.
 */
export const GITHUB_URL =
  process.env.NEXT_PUBLIC_GITHUB_URL ?? 'https://github.com/YOUR_USERNAME/bangladesh-explorer';

/** Vercel provides its production domain automatically; set NEXT_PUBLIC_SITE_URL for your own. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

/** Opens the map-data issue template with the place already filled in. */
export function correctionUrl(placeName: string): string {
  const query = new URLSearchParams({
    template: 'map_data_correction.md',
    title: `[Map data] ${placeName}`,
  });
  return `${GITHUB_URL}/issues/new?${query}`;
}

/** Title, description, and the canonical + Bangla/English alternate links for one page. */
export function pageMetadata(
  locale: Locale,
  path: string,
  { title, description }: { title?: string; description: string },
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`])),
    },
  };
}
