import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { QuizGame, type QuizPlace } from '@/components/quiz/QuizGame';
import type { Locale } from '@/i18n/routing';
import { getBoundaries } from '@/lib/data';
import { fitProjection, toSvgPath } from '@/lib/geo';
import { SILHOUETTE_SIZE } from '@/lib/quiz';
import { pageMetadata } from '@/lib/site';

type Props = { params: { locale: Locale } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Quiz' });
  return pageMetadata(locale, '/quiz', { title: t('title'), description: t('description') });
}

// TODO(roadmap): more modes (map puzzle, farthest district, daily challenge) can become
// sibling routes that reuse lib/quiz.ts.
export default async function QuizPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const t = await getTranslations('Quiz');
  const { features } = await getBoundaries('divisions.geojson');
  const places: QuizPlace[] = features.map(({ properties, geometry }) => ({
    ...properties,
    path: toSvgPath(geometry, fitProjection([geometry], SILHOUETTE_SIZE, SILHOUETTE_SIZE, 10)),
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl leading-snug">{t('title')}</h1>
      <p className="mt-2 text-lg text-muted">{t('description')}</p>
      <QuizGame places={places} />
    </div>
  );
}
