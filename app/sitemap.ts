import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getDistrictPages } from '@/lib/data';
import { SITE_URL, TRAILING_SLASH } from '@/lib/site';
import { CHEAT_SHEETS } from '@/lib/travel';

export const dynamic = 'force-static';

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
      routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}${TRAILING_SLASH}`]),
    );
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
