import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RetryButton } from '@/components/offline/RetryButton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Offline' });
  return { title: t('title'), robots: { index: false } };
}

/** scripts/service-worker.js shows this in place of a page that was not saved. */
export default async function OfflinePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-4xl leading-snug">{t('Offline.title')}</h1>
      <p className="mt-3 text-lg text-muted">{t('Offline.body')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <RetryButton />
        {(['map', 'travel', 'quiz'] as const).map((key) => (
          <Link key={key} href={`/${key}`} className="btn-quiet">
            {t(`Nav.${key}`)}
          </Link>
        ))}
      </div>
    </div>
  );
}
