import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { GITHUB_URL, pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Blog' });
  return pageMetadata(locale, '/blog', { title: t('title'), description: t('description') });
}

// TODO(roadmap: content): load MDX posts from /content/blog/{bn,en} and list them here.
export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Blog');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl leading-snug">{t('title')}</h1>
      <p className="mt-2 text-lg text-muted">{t('description')}</p>
      <div className="stitch mt-8 border-y-2 py-12">
        <h2 className="font-display text-2xl">{t('empty')}</h2>
        <p className="mt-2 max-w-prose text-muted">{t('emptyBody')}</p>
        <a href={`${GITHUB_URL}/issues/new`} className="btn-quiet mt-5">
          {t('contribute')}
        </a>
      </div>
    </div>
  );
}
