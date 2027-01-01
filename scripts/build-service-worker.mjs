/** Runs after `next build` and writes public/sw.js. See scripts/service-worker.js. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CHEAT_SHEETS } from './cheat-sheet-files.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const { polyfillFiles } = JSON.parse(read('.next/build-manifest.json'));
const staticFiles = readdirSync(new URL('.next/static/', root), { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.(js|css|woff2|png)$/.test(file))
  // Every browser that has service workers can do without the polyfills.
  .filter((file) => !polyfillFiles.includes(`static/${file}`))
  .map((file) => encodeURI(`/_next/static/${file}`));
const boundaries = readdirSync(new URL('data/geojson/', root)).map((file) => `/geojson/${file}`);

const build = {
  version: read('.next/BUILD_ID').trim(),
  assets: [...staticFiles, ...boundaries],
  pages: [
    '',
    '/map',
    '/explore',
    '/quiz',
    '/quiz/districts',
    '/travel',
    ...CHEAT_SHEETS.map((slug) => `/travel/${slug}`),
  ],
  offline: '/offline',
  locales: ['bn', 'en'],
};

writeFileSync(
  new URL('public/sw.js', root),
  `const BUILD = ${JSON.stringify(build)};\n${read('scripts/service-worker.js')}`,
);
console.log(
  `Service worker: ${build.assets.length} files, ${build.pages.length} pages a language.`,
);
