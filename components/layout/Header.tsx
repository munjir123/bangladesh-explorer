'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { GITHUB_URL } from '@/lib/site';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';

const NAV = [
  { href: '/', key: 'home' },
  { href: '/map', key: 'map' },
  { href: '/explore', key: 'explore' },
  { href: '/travel', key: 'travel' },
  { href: '/quiz', key: 'quiz' },
  { href: '/blog', key: 'blog' },
] as const;

const itemClass = 'flex min-h-11 items-center rounded px-3 font-medium hover:text-leaf';

export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  // Remembers the page on which the menu was opened, so that going to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const isOpen = openOn === pathname;

  return (
    <header className="relative z-50 border-b border-line bg-surface print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-4 sm:px-6">
        <Link href="/" className="mr-auto whitespace-nowrap font-display text-xl sm:text-2xl">
          {t('Site.name')}
        </Link>
        <nav
          id="main-nav"
          aria-label={t('Nav.label')}
          className={`${isOpen ? 'block' : 'hidden'} absolute inset-x-0 top-16 border-b border-line bg-surface p-3 lg:static lg:block lg:border-0 lg:p-0`}
        >
          <ul className="flex flex-col lg:flex-row">
            {NAV.map(({ href, key }) => {
              // Pages below a section, such as /explore/dhaka, keep that section highlighted.
              const isCurrent =
                pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
              return (
                <li key={key}>
                  <Link
                    href={href}
                    aria-current={pathname === href ? 'page' : isCurrent || undefined}
                    className={`${itemClass} ${isCurrent ? 'text-leaf underline decoration-dashed decoration-2 underline-offset-8' : ''}`}
                  >
                    {t(`Nav.${key}`)}
                  </Link>
                </li>
              );
            })}
            <li>
              <a href={GITHUB_URL} className={itemClass}>
                {t('Nav.github')}
              </a>
            </li>
          </ul>
        </nav>
        <LanguageSwitcher />
        <ThemeToggle />
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="main-nav"
          aria-label={t(isOpen ? 'Nav.closeMenu' : 'Nav.openMenu')}
          onClick={() => setOpenOn(isOpen ? null : pathname)}
          className="grid size-11 place-items-center rounded lg:hidden"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-6 stroke-current stroke-2">
            <path d={isOpen ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'} />
          </svg>
        </button>
      </div>
    </header>
  );
}
