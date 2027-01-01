import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CheatSheetView } from '@/components/travel/CheatSheetView';
import { DownloadButtons } from '@/components/travel/DownloadButtons';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { BASE_PATH, correctionUrl, pageMetadata } from '@/lib/site';
import { CHEAT_SHEETS, EMERGENCY_NUMBERS } from '@/lib/travel';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return CHEAT_SHEETS.map(({ slug }) => ({ slug }));
}

const findSheet = (slug: string) => CHEAT_SHEETS.find((sheet) => sheet.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const sheet = findSheet(slug);
  if (!sheet) return {};
  const t = await getTranslations({ locale, namespace: 'Travel' });
  const name = sheet.name[locale];
  return pageMetadata(locale, `/travel/${slug}`, {
    title: t('sheetTitle', { name }),
    description: t('sheetDescription', { name, start: sheet.start.name[locale] }),
  });
}

export default async function CheatSheetPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const sheet = findSheet(slug);
  if (!sheet) notFound();
  const t = await getTranslations('Travel');
  const sources = [
    ...sheet.sources.map((source) => ({ ...source, lang: 'en' })),
    ...EMERGENCY_NUMBERS.map(({ label, source }) => ({
      title: t('emergencySource', { name: label[locale] }),
      url: source,
      lang: locale,
    })),
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
      <div className="mb-6 print:hidden">
        <Link href="/travel" className="inline-flex min-h-11 items-center font-semibold text-leaf">
          <span aria-hidden>←&nbsp;</span>
          {t('back')}
        </Link>
        <DownloadButtons file={`${BASE_PATH}/cheat-sheets/${slug}-${locale}`} />
      </div>

      <CheatSheetView sheet={sheet} locale={locale} />

      <section className="mt-8 print:hidden">
        <h2 className="font-semibold">{t('sources')}</h2>
        <ul className="mt-1">
          {sources.map(({ title, url, lang }) => (
            <li key={title}>
              <a
                href={url}
                lang={lang}
                className="inline-flex min-h-9 items-center text-muted underline underline-offset-4 hover:text-leaf"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={correctionUrl(`${sheet.name.en} cheat-sheet`)}
          className="mt-3 inline-flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4"
        >
          {t('correction')}
        </a>
      </section>
    </div>
  );
}
