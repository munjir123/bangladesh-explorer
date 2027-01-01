import type messages from '../messages/en.json';
import type { Locale } from './routing';

/** Makes `t('...')` keys and locales type-checked across the app. */
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
