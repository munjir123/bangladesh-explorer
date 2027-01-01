import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { QuizPage } from '@/components/quiz/QuizPage';
import type { Locale } from '@/i18n/routing';
import { getBoundaries } from '@/lib/data';
import { toSilhouette } from '@/lib/geo';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Quiz.divisions' });
  return pageMetadata(locale, '/quiz', { title: t('title'), description: t('description') });
}

// TODO(roadmap): more modes (map puzzle, farthest district, daily challenge) can become
// sibling routes that reuse lib/quiz.ts, as ./districts does.
export default async function DivisionQuizPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { features } = await getBoundaries('divisions.geojson');
  const places = features.map(({ properties: { id, name_bn, name_en }, geometry }) => ({
    id,
    name_bn,
    name_en,
    path: toSilhouette(geometry),
    href: `/map?division=${id}`,
  }));
  return <QuizPage mode="divisions" places={places} />;
}
