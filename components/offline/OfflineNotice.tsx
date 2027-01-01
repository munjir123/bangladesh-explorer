'use client';

import { useTranslations } from 'next-intl';
import { useOnline } from './use-online';

/** A bar under the header while there is no connection. */
export function OfflineNotice() {
  const t = useTranslations('Offline');
  const online = useOnline();
  return (
    // Always present, because screen readers only announce changes inside an existing region.
    <div role="status" className="print:hidden">
      {!online && (
        <p className="stitch border-b-2 bg-surface px-4 py-2 text-center font-semibold">
          {t('notice')}
        </p>
      )}
    </div>
  );
}
