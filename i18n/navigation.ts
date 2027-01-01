import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/** Locale-aware versions of the Next.js navigation helpers. Use these instead of next/link. */
export const { Link, usePathname } = createNavigation(routing);
