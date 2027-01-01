import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { GITHUB_URL } from '@/lib/site';

const linkClass = 'inline-flex min-h-11 items-center hover:text-leaf';

export function Footer() {
  const t = useTranslations();
  return (
    <footer className="stitch border-t-2 bg-surface print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <nav aria-label={t('Footer.label')}>
            <ul className="flex flex-wrap gap-x-6">
              <li>
                <Link href="/map" className={linkClass}>
                  {t('Nav.map')}
                </Link>
              </li>
              <li>
                <Link href="/quiz" className={linkClass}>
                  {t('Nav.quiz')}
                </Link>
              </li>
              <li>
                <a href={`${GITHUB_URL}/blob/main/CONTRIBUTING.md`} className={linkClass}>
                  {t('Footer.contribute')}
                </a>
              </li>
              <li>
                <a href={`${GITHUB_URL}/issues/new/choose`} className={linkClass}>
                  {t('Footer.report')}
                </a>
              </li>
              <li>
                <a href={`${GITHUB_URL}/tree/main/data`} className={linkClass}>
                  {t('Footer.data')}
                </a>
              </li>
            </ul>
          </nav>
          <a href={GITHUB_URL} className="btn-quiet gap-2">
            <svg aria-hidden viewBox="0 0 16 16" className="size-5 fill-current">
              <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.94-2.7-.94-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
            </svg>
            {t('Footer.badge')}
          </a>
        </div>
        <p className="mt-4 text-sm">{t('Footer.offline')}</p>
        <p className="mt-2 text-sm text-muted">{t('Footer.credit')}</p>
      </div>
    </footer>
  );
}
