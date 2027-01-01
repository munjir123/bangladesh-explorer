import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['bn', 'en'],
  defaultLocale: 'bn',
  // Every URL names its language (/bn/map, /en/map), which keeps links and SEO unambiguous.
  localePrefix: 'always',
  // Many browsers in Bangladesh are set to English. Without this they would be
  // sent to /en, and Bangla would not really be the default.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
