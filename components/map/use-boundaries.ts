import { useCallback, useEffect, useState } from 'react';
import type { BoundaryCollection } from '@/lib/types';

/** Loads a boundary file. Pass null to wait; the file is fetched once a URL is given. */
export function useBoundaries(url: string | null) {
  const [data, setData] = useState<BoundaryCollection | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [url, attempt]);

  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((count) => count + 1);
  }, []);
  return { data, failed, retry };
}
