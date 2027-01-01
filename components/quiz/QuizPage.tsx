import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { QuizMode } from '@/lib/quiz';
import { QuizGame, type QuizPlace } from './QuizGame';

const MODES: { mode: QuizMode; href: string }[] = [
  { mode: 'divisions', href: '/quiz' },
  { mode: 'districts', href: '/quiz/districts' },
];

/** Shared layout of the outline quizzes: title, quiz switcher and game. */
export async function QuizPage({ mode, places }: { mode: QuizMode; places: QuizPlace[] }) {
  const t = await getTranslations({ locale: await getLocale(), namespace: 'Quiz' });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav aria-label={t('modeLabel')}>
        <ul className="flex gap-2">
          {MODES.map(({ mode: option, href }) => (
            <li key={option}>
              <Link
                href={href}
                aria-current={option === mode ? 'page' : undefined}
                className={option === mode ? 'btn border border-leaf text-leaf' : 'btn-quiet'}
              >
                {t(`${option}.tab`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <h1 className="mt-6 font-display text-4xl leading-snug">{t(`${mode}.title`)}</h1>
      <p className="mt-2 text-lg text-muted">{t(`${mode}.description`)}</p>
      <QuizGame mode={mode} places={places} />
    </div>
  );
}
