import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { divisionColor } from '@/lib/division-colors';
import { formatNumber, localName } from '@/lib/format';
import { correctionUrl } from '@/lib/site';
import type { DistrictSummary, DivisionSummary } from '@/lib/types';
import { FactList } from './FactList';
import { PanelHeader } from './PanelHeader';

interface Props {
  district: DistrictSummary;
  division: DivisionSummary;
  onClose: () => void;
}

export function DistrictPanel({ district, division, onClose }: Props) {
  const t = useTranslations('Map');
  const locale = useLocale();
  const divisionName = localName(division, locale);

  return (
    <>
      <PanelHeader
        place={district}
        color={divisionColor(division.id)}
        backLabel={t('backTo', { name: divisionName })}
        onBack={onClose}
      />
      <FactList
        facts={[
          [t('division'), divisionName],
          [t('upazilaCount'), formatNumber(district.upazilas.length, locale)],
        ]}
      />
      <h3 className="mt-6 font-semibold">{t('upazilas')}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {district.upazilas.map((upazila) => (
          <li key={upazila.id} className="rounded bg-paper px-2.5 py-1">
            {localName(upazila, locale)}
          </li>
        ))}
      </ul>
      <Link href={`/explore/${district.slug}`} className="btn-primary mt-6">
        {t('districtPage')}
      </Link>
      <a
        href={correctionUrl(district.name_en)}
        className="mt-3 flex min-h-11 items-center font-semibold text-leaf underline underline-offset-4"
      >
        {t('correction')}
      </a>
    </>
  );
}
