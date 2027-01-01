import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CheatSheetView } from '@/components/travel/CheatSheetView';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { correctionUrl, pageMetadata } from '@/lib/site';
import { CHEAT_SHEETS, EMERGENCY_NUMBERS } from '@/lib/travel';

type Props = { params: { locale: Locale; slug: string } };

export function generateStaticParams() {
  return CHEAT_SHEETS.map(({ slug }) => ({ slug }));
}

const findSheet = (slug: string) => CHEAT_SHEETS.find((sheet) => sheet.slug === slug);

export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const sheet = findSheet(slug);
  if (!sheet) return {};
  const t = await getTranslations({ locale, namespace: 'Travel' });
  const name = sheet.name[locale];
  return pageMetadata(locale, `/travel/${slug}`, {
    title: t('sheetTitle', { name }),
    description: t('sheetDescription', { name, start: sheet.start.name[locale] }),
  });
}

export default async function CheatSheetPage({ params: { locale, slug } }: Props) {
  setRequestLocale(locale);
  const sheet = findSheet(slug);
  if (!sheet) notFound();
  const t = await getTranslations('Travel');
  const file = `/cheat-sheets/${slug}-${locale}`;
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
        <div className="mt-2 flex flex-wrap gap-3">
          <a href={`${file}.pdf`} download className="btn-primary">
            {t('downloadPdf')}
          </a>
          <a href={`${file}.jpg`} download className="btn-quiet">
            {t('downloadJpg')}
          </a>
        </div>
        <p className="mt-2 text-sm text-muted">{t('otherLanguage')}</p>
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
