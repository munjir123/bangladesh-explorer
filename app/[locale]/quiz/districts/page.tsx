import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { QuizPage } from '@/components/quiz/QuizPage';
import type { Locale } from '@/i18n/routing';
import { getBoundaries, getDistrictPages } from '@/lib/data';
import { localName } from '@/lib/format';
import { toSilhouette } from '@/lib/geo';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Quiz.districts' });
  return pageMetadata(locale, '/quiz/districts', {
    title: t('title'),
    description: t('description'),
  });
}

export default async function DistrictQuizPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { features } = await getBoundaries('districts.geojson');
  const outlines = new Map(features.map(({ properties, geometry }) => [properties.id, geometry]));
  const places = getDistrictPages().flatMap(({ district, division }) => {
    const geometry = outlines.get(district.id);
    if (!geometry) return [];
    return {
      id: district.id,
      name_bn: district.name_bn,
      name_en: district.name_en,
      path: toSilhouette(geometry),
      href: `/explore/${district.slug}`,
      divisionName: localName(division, locale),
    };
  });
  return <QuizPage mode="districts" places={places} />;
}
