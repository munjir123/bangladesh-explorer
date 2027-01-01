import type { Locale } from '@/i18n/routing';

export function localName(unit: { name_bn: string; name_en: string }, locale: Locale): string {
  return locale === 'bn' ? unit.name_bn : unit.name_en;
}

/** Formats with Bangla digits and lakh/crore grouping in Bangla: ৪,৪২,১৫,১০৭ */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en').format(value);
}
