'use client';

import { useTranslations } from 'next-intl';
import { useOnline } from '@/components/offline/use-online';

/** `file` is the path of the download without its extension. */
export function DownloadButtons({ file }: { file: string }) {
  const t = useTranslations('Travel');
  const tOffline = useTranslations('Offline');
  const online = useOnline();
  if (!online) return <p className="mt-2 text-muted">{tOffline('downloads')}</p>;
  return (
    <>
      <div className="mt-2 flex flex-wrap gap-3">
        <a href={`${file}.pdf`} download className="btn-primary">
          {t('downloadPdf')}
        </a>
        <a href={`${file}.jpg`} download className="btn-quiet">
          {t('downloadJpg')}
        </a>
      </div>
      <p className="mt-2 text-sm text-muted">{t('otherLanguage')}</p>
    </>
  );
}
