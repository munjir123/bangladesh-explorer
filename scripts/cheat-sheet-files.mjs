/** What the cheat-sheet renderer and the data validator both need to know. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const TRAVEL_DIR = new URL('../data/travel/', import.meta.url);

export const LOCALES = ['bn', 'en'];
export const FORMATS = ['pdf', 'jpg'];

/** Slugs of all cheat-sheets: every file in data/travel except the shared emergency numbers. */
export const CHEAT_SHEETS = readdirSync(TRAVEL_DIR)
  .filter((file) => file.endsWith('.json') && file !== 'emergency.json')
  .map((file) => file.replace('.json', ''));

/** Changes whenever the content of a sheet does, which shows that its downloads are outdated. */
export function contentHash(slug) {
  const hash = createHash('sha256');
  for (const file of [`${slug}.json`, 'emergency.json']) {
    // Ignore line-ending differences between operating systems.
    hash.update(readFileSync(new URL(file, TRAVEL_DIR), 'utf8').replaceAll('\r\n', '\n'));
  }
  // The headings and notes around the data come from the translations.
  for (const locale of LOCALES) {
    const file = new URL(`../messages/${locale}.json`, import.meta.url);
    hash.update(JSON.stringify(JSON.parse(readFileSync(file, 'utf8')).Travel));
  }
  return hash.digest('hex').slice(0, 16);
}
