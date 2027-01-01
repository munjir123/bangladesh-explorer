'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { formatNumber, localName } from '@/lib/format';
import type { QuizMode } from '@/lib/quiz';
import { useQuizStore } from '@/lib/stores/quiz-store';
import type { Place } from '@/lib/types';
import { Silhouette } from './Silhouette';

export interface QuizPlace extends Place {
  /** SVG path of the outline; see toSilhouette() in lib/geo.ts. */
  path: string;
  /** Where to read more about the place once the round is answered. */
  href: string;
  /** If given, it can be revealed as a hint. */
  divisionName?: string;
}

export function QuizGame({ mode, places }: { mode: QuizMode; places: QuizPlace[] }) {
  const t = useTranslations('Quiz');
  const locale = useLocale();
  const {
    mode: activeMode,
    rounds,
    roundIndex,
    pickedId,
    score,
    start,
    pick,
    next,
  } = useQuizStore();
  const placeById = useMemo(() => new Map(places.map((place) => [place.id, place])), [places]);
  const [hintRound, setHintRound] = useState<number | null>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const movesFocus = useRef(false);
  const number = (value: number) => formatNumber(value, locale);

  const restart = () => {
    setHintRound(null);
    start(
      mode,
      places.map((place) => place.id),
    );
  };
  const goToNext = () => {
    movesFocus.current = true;
    next();
  };

  // The button that was just pressed disappears, so give keyboard users a new starting point.
  useEffect(() => {
    if (movesFocus.current) questionRef.current?.focus({ preventScroll: true });
    movesFocus.current = false;
  }, [roundIndex]);

  // Rounds are random, so they are created in the browser rather than during server rendering.
  // An unfinished game survives visits to other pages, but not switching to the other quiz.
  useEffect(() => {
    if (useQuizStore.getState().mode !== mode) {
      start(
        mode,
        places.map((place) => place.id),
      );
    }
  }, [mode, places, start]);

  if (activeMode !== mode) return <div className="min-h-[32rem]" aria-busy />;

  const round = rounds[roundIndex];
  const answer = round && placeById.get(round.answerId);

  if (!round || !answer) {
    return (
      <div className="stitch mt-8 border-y-2 py-16 text-center">
        <h2
          ref={questionRef}
          tabIndex={-1}
          className="font-display text-3xl leading-snug outline-none"
        >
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
  const answerName = localName(answer, locale);
  const isHintShown = hintRound === roundIndex;
  const choiceStyle = (id: string) => {
    if (!pickedId) return 'border-line bg-surface hover:border-leaf';
    if (id === round.answerId) return 'border-leaf bg-leaf text-on-leaf';
    if (id === pickedId) return 'border-alta bg-surface text-alta line-through';
    return 'border-line bg-surface text-muted';
  };

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-10">
      <Silhouette path={answer.path} label={t(`${mode}.silhouette`)} />
      <div>
        <div className="flex justify-between gap-4 text-muted">
          <p>{t('round', { current: number(roundIndex + 1), total: number(rounds.length) })}</p>
          <p className="font-semibold text-ink">{t('score', { score: number(score) })}</p>
        </div>
        <h2
          ref={questionRef}
          tabIndex={-1}
          className="mt-4 font-display text-2xl leading-snug outline-none"
        >
          {t(`${mode}.question`)}
        </h2>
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
        <div className="mt-5 min-h-28">
          <p role="status" className="text-lg">
            {pickedId && t(pickedId === round.answerId ? 'correct' : 'wrong', { name: answerName })}
            {!pickedId &&
              isHintShown &&
              answer.divisionName &&
              t('hintText', { division: answer.divisionName })}
          </p>
          {!pickedId && !isHintShown && answer.divisionName && (
            <button
              type="button"
              onClick={() => setHintRound(roundIndex)}
              className="min-h-11 font-semibold text-leaf underline underline-offset-4"
            >
              {t('hint')}
            </button>
          )}
          {pickedId && (
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" className="btn-primary" onClick={goToNext}>
                {t(isLastRound ? 'finish' : 'next')}
              </button>
              <Link
                href={answer.href}
                className="inline-flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4"
              >
                {t('learn', { name: answerName })}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
