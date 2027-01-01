import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HeroMap } from '@/components/map/HeroMap';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Site' });
  return pageMetadata(locale, '', { description: t('description') });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:py-14">
      <div>
        <p className="text-lg font-semibold text-leaf">{t('Site.name')}</p>
        <h1 className="mt-3 text-balance font-display text-4xl leading-[1.3] sm:text-5xl sm:leading-[1.25]">
          {t('Home.title')}
        </h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-muted">{t('Home.tagline')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/map" className="btn-primary">
            {t('Home.cta')}
          </Link>
          <Link href="/quiz" className="btn-quiet">
            {t('Home.quizCta')}
          </Link>
        </div>
      </div>
      <HeroMap locale={locale} label={t('Home.mapLabel')} />
    </section>
  );
}
