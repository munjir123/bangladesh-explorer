'use client';

import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect } from 'react';
import { useMapStore } from '@/lib/stores/map-store';
import type { DivisionSummary } from '@/lib/types';
import { DistrictPanel } from './DistrictPanel';
import { DivisionList } from './DivisionList';
import { DivisionPanel } from './DivisionPanel';

function MapLoading() {
  const t = useTranslations('Map');
  return <p className="grid h-full place-items-center bg-river text-muted">{t('loading')}</p>;
}

// Leaflet needs `window`, so the map itself is only rendered in the browser.
const BangladeshMap = dynamic(() => import('./BangladeshMap'), { ssr: false, loading: MapLoading });

/** Finds the division and, if the id belongs to one, the district for a selected id. */
function findSelection(divisions: DivisionSummary[], id: string | null) {
  const division = divisions.find(
    (candidate) => candidate.id === id || candidate.districts.some((d) => d.id === id),
  );
  return { division, district: division?.districts.find((district) => district.id === id) };
}

export function MapExplorer({ divisions }: { divisions: DivisionSummary[] }) {
  const t = useTranslations('Map');
  const { selectedId, select } = useMapStore();
  const params = useSearchParams();
  const requestedId = params.get('district') ?? params.get('division');
  const { division, district } = findSelection(divisions, selectedId);

  // Links such as /en/map?division=BD60 or ?district=BD6091 open with that place selected.
  useEffect(() => {
    if (findSelection(divisions, requestedId).division) select(requestedId);
  }, [divisions, requestedId, select]);

  // Keep the address in step, so the current view can be shared or bookmarked.
  const handleSelect = useCallback(
    (id: string | null) => {
      select(id);
      const { pathname } = window.location;
      const level = findSelection(divisions, id).district ? 'district' : 'division';
      window.history.replaceState(null, '', id ? `${pathname}?${level}=${id}` : pathname);
    },
    [divisions, select],
  );

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-4rem)] lg:flex-row">
      <section
        aria-label={t('regionLabel')}
        className="isolate h-[56dvh] min-h-80 lg:order-2 lg:h-full lg:flex-1"
      >
        <BangladeshMap
          divisionId={division?.id ?? null}
          districtId={district?.id ?? null}
          onSelect={handleSelect}
        />
      </section>
      <aside className="stitch bg-surface p-5 lg:w-96 lg:overflow-y-auto lg:border-r-2">
        {division && district && (
          <DistrictPanel
            district={district}
            division={division}
            onClose={() => handleSelect(division.id)}
          />
        )}
        {division && !district && (
          <DivisionPanel
            division={division}
            onClose={() => handleSelect(null)}
            onSelectDistrict={handleSelect}
          />
        )}
        {!division && <DivisionList divisions={divisions} onSelect={handleSelect} />}
      </aside>
    </div>
  );
}
