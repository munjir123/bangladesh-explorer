'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { BASE_PATH } from '@/lib/site';

type NetworkInformation = { saveData?: boolean };

/** Registers public/sw.js, which saves pages for offline use, and tells it what is visited. */
export function ServiceWorker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    if (process.env.NODE_ENV !== 'production') {
      // One left over from a production build on the same port would serve outdated files.
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => registrations.forEach((registration) => registration.unregister()))
        .catch(() => {});
      return;
    }
    const register = () => {
      // Offline use is an extra, so the site carries on if the browser refuses it.
      navigator.serviceWorker
        .register(`${BASE_PATH}/sw.js`, { updateViaCache: 'none' })
        .catch(() => {});
    };
    // Wait for the page itself, which matters more on a slow connection.
    if (document.readyState === 'complete') return register();
    window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const { connection } = navigator as Navigator & { connection?: NetworkInformation };
    const visit = { type: 'visit', pathname, saveData: connection?.saveData ?? false };
    navigator.serviceWorker.ready.then(({ active }) => active?.postMessage(visit)).catch(() => {});
  }, [pathname]);

  return null;
}
