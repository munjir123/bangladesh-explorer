import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Suspense } from 'react';
import { MapExplorer } from '@/components/map/MapExplorer';
import type { Locale } from '@/i18n/routing';
import { getDivisionSummaries } from '@/lib/data';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Map' });
  return pageMetadata(locale, '/map', { title: t('title'), description: t('description') });
}

export default async function MapPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Map');

  return (
    <>
      <h1 className="sr-only">{t('title')}</h1>
      {/* MapExplorer reads ?division= from the URL, which needs a Suspense boundary. */}
      <Suspense>
        <MapExplorer divisions={getDivisionSummaries()} />
      </Suspense>
    </>
  );
}
