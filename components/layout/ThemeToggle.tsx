'use client';

import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';

/** Starts from the system preference; the choice is remembered by next-themes. */
export function ThemeToggle() {
  const t = useTranslations('Nav');
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={t('toggleTheme')}
      title={t('toggleTheme')}
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="grid size-11 place-items-center rounded hover:text-leaf"
    >
      {/* Both icons are rendered and CSS picks one, so server and browser markup match. */}
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current dark:hidden">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="hidden size-5 fill-current stroke-current stroke-2 dark:block"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
      </svg>
    </button>
  );
}
