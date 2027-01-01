import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { divisionColor } from '@/lib/division-colors';
import { formatNumber, localName } from '@/lib/format';
import { correctionUrl } from '@/lib/site';
import type { DivisionSummary } from '@/lib/types';

interface Props {
  division: DivisionSummary;
  onClose: () => void;
}

export function DivisionPanel({ division, onClose }: Props) {
  const t = useTranslations('Map');
  const locale = useLocale();
  const otherLocale = locale === 'bn' ? 'en' : 'bn';
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The list this panel replaces is gone, so move focus (and screen readers) here.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [division.id]);

  // REPLACE: figures come from data/division-stats.json; see the note in that file.
  const facts = [
    [t('population'), formatNumber(division.stats.population, locale)],
    [t('area'), t('areaValue', { value: formatNumber(division.stats.area_km2, locale) })],
    [t('districtCount'), formatNumber(division.districts.length, locale)],
  ] as const;

  return (
    <>
      <button type="button" onClick={onClose} className="min-h-11 font-semibold text-leaf">
        <span aria-hidden>← </span>
        {t('close')}
      </button>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 border-l-8 pl-3 font-display text-3xl leading-snug outline-none"
        style={{ borderColor: divisionColor(division.id) }}
      >
        {localName(division, locale)}
        <span lang={otherLocale} className="block font-sans text-base text-muted">
          {localName(division, otherLocale)}
        </span>
      </h2>

      <dl className="mt-5 divide-y divide-line border-y border-line">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-muted">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm text-muted">{t('statsNote')}</p>

      <h3 className="mt-6 font-semibold">{t('districts')}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {division.districts.map((district) => (
          <li key={district.id} className="rounded bg-paper px-2.5 py-1">
            {localName(district, locale)}
          </li>
        ))}
      </ul>

      {/* TODO(roadmap): this panel is the place for "ask about this place" (AI), 3D terrain with
          its AR and WebXR/VR views, the compare tool, and community photos. */}
      <a
        href={correctionUrl(division.name_en)}
        className="mt-6 inline-flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4"
      >
        {t('correction')}
      </a>
    </>
  );
}
