'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

/** Opens the current page in the other language. */
export function LanguageSwitcher() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const otherLocale = useLocale() === 'bn' ? 'en' : 'bn';

  return (
    <Link
      href={pathname}
      locale={otherLocale}
      lang={otherLocale}
      className="flex min-h-11 items-center rounded px-3 font-semibold text-leaf"
    >
      {t('switchLanguage')}
    </Link>
  );
}
