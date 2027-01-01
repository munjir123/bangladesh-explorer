import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getDistrictPages } from '@/lib/data';
import { SITE_URL } from '@/lib/site';
import { CHEAT_SHEETS } from '@/lib/travel';

/** Lists every page in both languages for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    '/map',
    '/explore',
    '/quiz',
    '/quiz/districts',
    '/blog',
    '/travel',
    ...CHEAT_SHEETS.map(({ slug }) => `/travel/${slug}`),
    ...getDistrictPages().map(({ district }) => `/explore/${district.slug}`),
  ];
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]),
    );
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
