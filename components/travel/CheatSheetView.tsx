import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { formatDate, formatNumber, formatPhone } from '@/lib/format';
import { EMERGENCY_NUMBERS } from '@/lib/travel';
import { GITHUB_URL } from '@/lib/site';
import type { CheatSheet } from '@/lib/types';
import { CountryOutline, RouteMap } from './RouteMap';

const headingClass = 'font-display text-2xl print:text-2xl';

/**
 * The sheet itself. On screen it is part of the page; in print, and therefore in the PDF and
 * JPG downloads, it fills exactly one A4 page. After a design change run `npm run cheat-sheets`.
 */
export async function CheatSheetView({ sheet, locale }: { sheet: CheatSheet; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'Travel' });
  const range = (low: number, high: number) =>
    `৳${formatNumber(low, locale)}${high > low ? `–${formatNumber(high, locale)}` : ''}`;

  return (
    <article className="rounded-lg border border-line bg-surface p-5 sm:p-8 print:rounded-none print:border-0 print:p-0 print:text-[13.5px] print:leading-snug">
      <header className="grid items-center gap-6 sm:grid-cols-[1fr_12rem] print:grid-cols-[1fr_11rem]">
        <div>
          <p className="font-semibold text-leaf">{t('kicker')}</p>
          <h1 className="mt-1 font-display text-4xl leading-snug sm:text-5xl sm:leading-snug print:text-5xl print:leading-snug">
            {sheet.name[locale]}
          </h1>
          <p className="mt-2 text-lg text-muted print:text-lg">{sheet.summary[locale]}</p>
          <p className="mt-4 text-lg print:text-lg">
            <span className="font-semibold">{t('journey')}: </span>
            {sheet.journey[locale]}
          </p>
          {sheet.alert && (
            <p className="mt-4 rounded-md border-2 border-alta px-4 py-2 font-semibold text-alta">
              {sheet.alert[locale]}
            </p>
          )}
        </div>
        <div className="mx-auto h-64 w-48 print:h-56 print:w-44">
          <CountryOutline />
          <RouteMap
            sheet={sheet}
            locale={locale}
            label={t('routeLabel', {
              start: sheet.start.name[locale],
              end: sheet.end.name[locale],
            })}
          />
        </div>
      </header>

      <div className="stitch mt-6 grid gap-8 border-t-2 pt-6 md:grid-cols-2 print:mt-4 print:grid-cols-2 print:gap-7 print:pt-4">
        <section>
          <h2 className={headingClass}>{t('steps')}</h2>
          <ol className="mt-3 space-y-3 print:space-y-2.5">
            {sheet.steps.map((step, index) => (
              <li key={step.en} className="flex gap-3">
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-leaf font-semibold text-on-leaf"
                >
                  {formatNumber(index + 1, locale)}
                </span>
                <span className="min-w-0 break-words">{step[locale]}</span>
              </li>
            ))}
          </ol>
          <h2 className={`mt-7 print:mt-5 ${headingClass}`}>{t('tips')}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-alta print:space-y-1.5">
            {sheet.tips.map((tip) => (
              <li key={tip.en}>{tip[locale]}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={headingClass}>{t('fares')}</h2>
          <table className="mt-2 w-full">
            <tbody className="divide-y divide-line">
              {sheet.fares.map(({ item, low, high, note }) => (
                <tr key={item.en}>
                  <th scope="row" className="py-2 pr-3 text-left font-normal print:py-1.5">
                    {item[locale]}
                    {note && (
                      <span className="block text-sm text-muted print:text-[12.5px]">
                        {note[locale]}
                      </span>
                    )}
                  </th>
                  <td className="whitespace-nowrap py-2 text-right font-semibold tabular-nums print:py-1.5">
                    {range(low, high)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted print:text-[12.5px]">{t('faresNote')}</p>
        </section>
      </div>

      <section className="stitch mt-7 border-t-2 pt-6 print:mt-5 print:pt-4">
        <h2 className={headingClass}>{t('emergency')}</h2>
        <ul className="mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 print:gap-x-5">
          {EMERGENCY_NUMBERS.map(({ number, label }) => (
            <li key={number}>
              <a
                href={`tel:${number}`}
                className="inline-flex min-h-11 items-center text-2xl font-semibold tabular-nums text-alta print:min-h-0 print:text-2xl"
              >
                {formatPhone(number, locale)}
              </a>
              <span className="block leading-snug">{label[locale]}</span>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-7 border-t border-line pt-4 text-sm text-muted print:mt-5 print:pt-3 print:text-[12.5px]">
        <p className="font-semibold text-ink">
          {t('collected', { date: formatDate(sheet.collected, locale) })}
        </p>
        <p className="mt-1 hidden print:block">
          {t('license')} · {GITHUB_URL.replace('https://', '')}
        </p>
      </footer>
    </article>
  );
}
