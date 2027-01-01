'use client';

import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect } from 'react';
import { useMapStore } from '@/lib/stores/map-store';
import type { DivisionSummary } from '@/lib/types';
import { DivisionList } from './DivisionList';
import { DivisionPanel } from './DivisionPanel';

function MapLoading() {
  const t = useTranslations('Map');
  return <p className="grid h-full place-items-center bg-river text-muted">{t('loading')}</p>;
}

// Leaflet needs `window`, so the map itself is only rendered in the browser.
const BangladeshMap = dynamic(() => import('./BangladeshMap'), { ssr: false, loading: MapLoading });

export function MapExplorer({ divisions }: { divisions: DivisionSummary[] }) {
  const t = useTranslations('Map');
  const { selectedId, select } = useMapStore();
  const requestedId = useSearchParams().get('division');
  const selected = divisions.find((division) => division.id === selectedId);

  // Links such as /en/map?division=BD60 open with that division selected.
  useEffect(() => {
    if (divisions.some((division) => division.id === requestedId)) select(requestedId);
  }, [divisions, requestedId, select]);

  // Keep the address in step, so the current view can be shared or bookmarked.
  const handleSelect = useCallback(
    (id: string | null) => {
      select(id);
      const { pathname } = window.location;
      window.history.replaceState(null, '', id ? `${pathname}?division=${id}` : pathname);
    },
    [select],
  );

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-4rem)] lg:flex-row">
      <section
        aria-label={t('regionLabel')}
        className="isolate h-[56dvh] min-h-80 lg:order-2 lg:h-full lg:flex-1"
      >
        <BangladeshMap selectedId={selectedId} onSelect={handleSelect} />
      </section>
      <aside className="stitch bg-surface p-5 lg:w-96 lg:overflow-y-auto lg:border-r-2">
        {selected ? (
          <DivisionPanel division={selected} onClose={() => handleSelect(null)} />
        ) : (
          <DivisionList divisions={divisions} onSelect={handleSelect} />
        )}
      </aside>
    </div>
  );
}
