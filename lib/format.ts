import type { Locale } from '@/i18n/routing';

export function localName(unit: { name_bn: string; name_en: string }, locale: Locale): string {
  return locale === 'bn' ? unit.name_bn : unit.name_en;
}

/** Formats with Bangla digits and lakh/crore grouping in Bangla: ৪,৪২,১৫,১০৭ */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en').format(value);
}

/** Phone numbers keep their leading zero; an 11-digit mobile number is split for reading. */
export function formatPhone(number: string, locale: Locale): string {
  const spaced = number.length === 11 ? `${number.slice(0, 5)}-${number.slice(5)}` : number;
  return locale === 'bn' ? spaced.replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[Number(digit)]!) : spaced;
}

/** Turns "2027-01-01" into "1 January 2027" or "১ জানুয়ারি, ২০২৭". */
export function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(isoDate));
}
