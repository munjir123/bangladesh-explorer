import { useLocale, useTranslations } from 'next-intl';
import { divisionColor } from '@/lib/division-colors';
import { localName } from '@/lib/format';
import type { DivisionSummary } from '@/lib/types';

interface Props {
  divisions: DivisionSummary[];
  onSelect: (id: string) => void;
}

export function DivisionList({ divisions, onSelect }: Props) {
  const t = useTranslations('Map');
  const locale = useLocale();
  const otherLocale = locale === 'bn' ? 'en' : 'bn';

  return (
    <>
      <h2 className="font-display text-2xl">{t('divisions')}</h2>
      <p className="mt-1 text-muted">{t('hint')}</p>
      <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-1">
        {divisions.map((division) => (
          <li key={division.id}>
            <button
              type="button"
              onClick={() => onSelect(division.id)}
              className="flex min-h-12 w-full items-center gap-3 rounded-md border border-line px-3 py-2 text-left transition-colors hover:border-leaf hover:bg-paper"
            >
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-sm"
                style={{ backgroundColor: divisionColor(division.id) }}
              />
              <span className="font-semibold">{localName(division, locale)}</span>
              <span lang={otherLocale} className="ml-auto hidden text-sm text-muted sm:inline">
                {localName(division, otherLocale)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
