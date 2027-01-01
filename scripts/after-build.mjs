/**
 * Runs after `next build`. Writes sw.js from scripts/service-worker.js and, for the static build,
 * the two files that replace what the server does: index.html (proxy.ts) and 404.html.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CHEAT_SHEETS } from './cheat-sheet-files.mjs';

const isStatic = process.env.STATIC_EXPORT === '1';
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const { polyfillFiles } = JSON.parse(read('.next/build-manifest.json'));
const staticFiles = readdirSync(new URL('.next/static/', root), { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /\.(js|css|woff2|png)$/.test(file))
  // Every browser that has service workers can do without the polyfills.
  .filter((file) => !polyfillFiles.includes(`static/${file}`))
  .map((file) => encodeURI(`${base}/_next/static/${file}`));
const boundaries = readdirSync(new URL('data/geojson/', root)).map(
  (file) => `${base}/geojson/${file}`,
);

const build = {
  base,
  slash: isStatic ? '/' : '',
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

const write = (path, text) => writeFileSync(new URL(path, root), text);
const serviceWorker = `const BUILD = ${JSON.stringify(build)};\n${read('scripts/service-worker.js')}`;
// The static build has already copied public/ to out/, hence the two places.
write(isStatic ? 'out/sw.js' : 'public/sw.js', serviceWorker);
console.log(
  `Service worker: ${build.assets.length} files, ${build.pages.length} pages a language.`,
);

if (isStatic) {
  const home = `${base}/${build.locales[0]}/`;
  write(
    'out/index.html',
    `<!doctype html><html lang="bn"><head><meta charset="utf-8"><title>Bangladesh Explorer</title>
<meta http-equiv="refresh" content="0; url=${home}"><link rel="canonical" href="${process.env.NEXT_PUBLIC_SITE_URL ?? base}/${build.locales[0]}/">
</head><body><a href="${home}">বাংলাদেশ এক্সপ্লোরার</a></body></html>\n`,
  );
  // There is one 404.html for all languages: Bangla, which sends English addresses on.
  const toEnglish = `<script>if(location.pathname.startsWith('${base}/en/'))location.replace('${base}/en/404/')</script>`;
  write('out/404.html', read('out/bn/404/index.html').replace('<head>', `<head>${toEnglish}`));
}
