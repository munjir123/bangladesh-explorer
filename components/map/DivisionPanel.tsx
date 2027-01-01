import { useLocale, useTranslations } from 'next-intl';
import { divisionColor } from '@/lib/division-colors';
import { formatNumber, localName } from '@/lib/format';
import { correctionUrl } from '@/lib/site';
import type { DivisionSummary } from '@/lib/types';
import { FactList } from './FactList';
import { PanelHeader } from './PanelHeader';

interface Props {
  division: DivisionSummary;
  onClose: () => void;
  onSelectDistrict: (id: string) => void;
}

export function DivisionPanel({ division, onClose, onSelectDistrict }: Props) {
  const t = useTranslations('Map');
  const locale = useLocale();
  const { stats, districts } = division;

  return (
    <>
      <PanelHeader
        place={division}
        color={divisionColor(division.id)}
        backLabel={t('close')}
        onBack={onClose}
      />
      {/* REPLACE: figures come from data/division-stats.json; see the note in that file. */}
      <FactList
        facts={[
          [t('population'), formatNumber(stats.population, locale)],
          [t('area'), t('areaValue', { value: formatNumber(stats.area_km2, locale) })],
          [t('districtCount'), formatNumber(districts.length, locale)],
        ]}
      />
      <p className="mt-2 text-sm text-muted">{t('statsNote')}</p>

      <h3 className="mt-6 font-semibold">{t('districts')}</h3>
      <p className="text-muted">{t('districtHint')}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {districts.map((district) => (
          <li key={district.id}>
            <button
              type="button"
              onClick={() => onSelectDistrict(district.id)}
              className="min-h-11 rounded-md border border-line px-3 transition-colors hover:border-leaf hover:bg-paper"
            >
              {localName(district, locale)}
            </button>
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
