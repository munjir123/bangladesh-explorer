'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { Link } from '@/i18n/navigation';
import { formatNumber, localName } from '@/lib/format';
import { useQuizStore } from '@/lib/stores/quiz-store';
import { Silhouette } from './Silhouette';

export interface QuizPlace {
  id: string;
  name_bn: string;
  name_en: string;
  /** SVG path of the outline, drawn in a SILHOUETTE_SIZE square. */
  path: string;
}

export function QuizGame({ places }: { places: QuizPlace[] }) {
  const t = useTranslations('Quiz');
  const locale = useLocale();
  const { rounds, roundIndex, pickedId, score, start, pick, next } = useQuizStore();
  const placeById = useMemo(() => new Map(places.map((place) => [place.id, place])), [places]);
  const number = (value: number) => formatNumber(value, locale);
  const restart = () => start(places.map((place) => place.id));

  // Rounds are random, so they are created in the browser rather than during server rendering.
  useEffect(() => {
    if (useQuizStore.getState().rounds.length === 0) start(places.map((place) => place.id));
  }, [places, start]);

  if (rounds.length === 0) return <div className="min-h-[32rem]" aria-busy />;

  const round = rounds[roundIndex];
  const answer = round && placeById.get(round.answerId);

  if (!round || !answer) {
    return (
      <div className="stitch mt-8 border-y-2 py-16 text-center">
        <h2 className="font-display text-3xl leading-snug" role="status">
          {t('resultTitle', { score: number(score), total: number(rounds.length) })}
        </h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary" onClick={restart}>
            {t('again')}
          </button>
          <Link href="/map" className="btn-quiet">
            {t('study')}
          </Link>
        </div>
      </div>
    );
  }

  const isLastRound = roundIndex === rounds.length - 1;
  const choiceStyle = (id: string) => {
    if (!pickedId) return 'border-line bg-surface hover:border-leaf';
    if (id === round.answerId) return 'border-leaf bg-leaf text-on-leaf';
    if (id === pickedId) return 'border-alta bg-surface text-alta line-through';
    return 'border-line bg-surface text-muted';
  };

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-10">
      <Silhouette path={answer.path} label={t('silhouette')} />
      <div>
        <div className="flex justify-between gap-4 text-muted">
          <p>{t('round', { current: number(roundIndex + 1), total: number(rounds.length) })}</p>
          <p className="font-semibold text-ink">{t('score', { score: number(score) })}</p>
        </div>
        <h2 className="mt-4 font-display text-2xl leading-snug">{t('question')}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {round.choiceIds.map((id) => {
            const place = placeById.get(id);
            return (
              place && (
                <button
                  key={id}
                  type="button"
                  // aria-disabled keeps keyboard focus in place after answering.
                  aria-disabled={Boolean(pickedId)}
                  onClick={() => pick(id)}
                  className={`min-h-14 rounded-md border-2 px-3 py-2 text-lg font-semibold transition-colors ${choiceStyle(id)}`}
                >
                  {localName(place, locale)}
                </button>
              )
            );
          })}
        </div>
        <div className="mt-5 min-h-24">
          <p role="status" className="text-lg">
            {pickedId &&
              t(pickedId === round.answerId ? 'correct' : 'wrong', {
                name: localName(answer, locale),
              })}
          </p>
          {pickedId && (
            <button type="button" className="btn-primary mt-3" onClick={next}>
              {t(isLastRound ? 'finish' : 'next')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
