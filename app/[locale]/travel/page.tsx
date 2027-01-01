import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CountryOutline, RouteMap } from '@/components/travel/RouteMap';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/site';
import { CHEAT_SHEETS } from '@/lib/travel';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Travel' });
  return pageMetadata(locale, '/travel', { title: t('title'), description: t('description') });
}

export default async function TravelPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Travel');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl leading-snug">{t('title')}</h1>
      <p className="mt-2 max-w-prose text-lg text-muted">{t('description')}</p>
      <CountryOutline />
      <ul className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
        {CHEAT_SHEETS.map((sheet) => (
          <li key={sheet.slug} className="stitch flex flex-col border-t-2 pt-6">
            <div className="h-64">
              <RouteMap
                sheet={sheet}
                locale={locale}
                label={t('routeLabel', {
                  start: sheet.start.name[locale],
                  end: sheet.end.name[locale],
                })}
              />
            </div>
            <h2 className="mt-4 font-display text-2xl">{sheet.name[locale]}</h2>
            <p className="mb-4 mt-1 text-muted">{sheet.summary[locale]}</p>
            <Link
              href={`/travel/${sheet.slug}`}
              aria-label={`${t('open')}: ${sheet.name[locale]}`}
              className="btn-primary mt-auto self-start"
            >
              {t('open')}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
