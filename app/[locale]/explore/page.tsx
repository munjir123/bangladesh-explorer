import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getDivisionSummaries } from '@/lib/data';
import { divisionColor } from '@/lib/division-colors';
import { formatNumber, localName } from '@/lib/format';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Explore' });
  return pageMetadata(locale, '/explore', { title: t('title'), description: t('description') });
}

export default async function ExplorePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Explore');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl leading-snug">{t('title')}</h1>
      <p className="mt-2 text-lg text-muted">{t('description')}</p>
      <div className="mt-8 grid gap-x-12 md:grid-cols-2">
        {getDivisionSummaries().map((division) => {
          const name = localName(division, locale);
          const count = division.districts.length;
          return (
            <section key={division.id} className="stitch border-t-2 py-6">
              <div className="flex items-baseline gap-3">
                <span
                  aria-hidden
                  className="size-4 rounded-sm"
                  style={{ backgroundColor: divisionColor(division.id) }}
                />
                <h2 className="font-display text-2xl">{name}</h2>
                <p className="text-muted">
                  {t('count', { count, value: formatNumber(count, locale) })}
                </p>
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-5">
                {division.districts.map((district) => (
                  <li key={district.id}>
                    <Link
                      href={`/explore/${district.slug}`}
                      className="inline-flex min-h-9 items-center underline decoration-line decoration-2 underline-offset-4 hover:text-leaf hover:decoration-leaf"
                    >
                      {localName(district, locale)}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={{ pathname: '/map', query: { division: division.id } }}
                className="mt-2 inline-flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4"
              >
                {t('open', { name })}
              </Link>
            </section>
          );
        })}
      </div>
    </div>
  );
}
