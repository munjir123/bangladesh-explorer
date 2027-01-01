'use client';

import { useTranslations } from 'next-intl';

export function RetryButton() {
  const t = useTranslations('Offline');
  return (
    <button type="button" className="btn-primary" onClick={() => window.location.reload()}>
      {t('retry')}
    </button>
  );
}
