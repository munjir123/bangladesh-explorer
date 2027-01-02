const BUILD = {"base":"/bangladesh-explorer","slash":"/","version":"Azma6LVEq2aNY5Tqvvc2a","assets":["/bangladesh-explorer/_next/static/Azma6LVEq2aNY5Tqvvc2a/_buildManifest.js","/bangladesh-explorer/_next/static/Azma6LVEq2aNY5Tqvvc2a/_clientMiddlewareManifest.js","/bangladesh-explorer/_next/static/Azma6LVEq2aNY5Tqvvc2a/_ssgManifest.js","/bangladesh-explorer/_next/static/chunks/03ufpqllcqe77.js","/bangladesh-explorer/_next/static/chunks/0a98wkxk1ousi.js","/bangladesh-explorer/_next/static/chunks/0mhctvdel7e51.js","/bangladesh-explorer/_next/static/chunks/0pfyuxl2gacyj.js","/bangladesh-explorer/_next/static/chunks/12zzghlqdi8c5.js","/bangladesh-explorer/_next/static/chunks/18iams-4sct-7.css","/bangladesh-explorer/_next/static/chunks/1_4uf57bv1rjl.js","/bangladesh-explorer/_next/static/chunks/1fmbzbpw35_hi.js","/bangladesh-explorer/_next/static/chunks/1w998bag4a2ul.js","/bangladesh-explorer/_next/static/chunks/2cx3fn84855o9.js","/bangladesh-explorer/_next/static/chunks/2v481ngzzsf7w.css","/bangladesh-explorer/_next/static/chunks/34uj27_zmv66t.js","/bangladesh-explorer/_next/static/chunks/3l4jyj9ggx1_s.js","/bangladesh-explorer/_next/static/chunks/41ux0m5adk2qa.js","/bangladesh-explorer/_next/static/chunks/turbopack-0knpdiuo9lrdq.js","/bangladesh-explorer/_next/static/media/299cf4362b6b1571-s.0-1s2az9gs6ca.woff2","/bangladesh-explorer/_next/static/media/386dfd80ff50a4e5-s.p.0mbba7e7fye4a.woff2","/bangladesh-explorer/_next/static/media/54bc799868ede2bf-s.1hdl3ith7ac_n.woff2","/bangladesh-explorer/_next/static/media/908829679f3428f6-s.p.148dk3at45umk.woff2","/bangladesh-explorer/_next/static/media/93ebd4b64cd36f0c-s.p.0w1zwek5p97_d.woff2","/bangladesh-explorer/_next/static/media/abedba5dcd3c56a0-s.p.43mqagctl8tum.woff2","/bangladesh-explorer/_next/static/media/apple-icon.1ev8ysn82gtzz.png","/bangladesh-explorer/_next/static/media/c1adbc8f5f582ecc-s.2sqz4r3xqg91l.woff2","/bangladesh-explorer/_next/static/media/c6cf74c16165ba32-s.316uk-vshaotl.woff2","/bangladesh-explorer/_next/static/media/e131d9ecb0f018bc-s.p.0nu0d1-zq0f7n.woff2","/bangladesh-explorer/_next/static/media/e2eb92961356f776-s.p.2115tu4m4whjv.woff2","/bangladesh-explorer/_next/static/media/ebb9bd01525f6aff-s.p.2grpegx_myr9g.woff2","/bangladesh-explorer/_next/static/media/fe077642404ed562-s.p.3eswb6t44uyhi.woff2","/bangladesh-explorer/_next/static/media/layers-2x.23wrxu3xxu9-i.png","/bangladesh-explorer/_next/static/media/layers.3muxcl8sz6330.png","/bangladesh-explorer/_next/static/media/marker-icon.1le94j_pe_ih1.png","/bangladesh-explorer/geojson/districts.geojson","/bangladesh-explorer/geojson/divisions.geojson"],"pages":["","/map","/explore","/quiz","/quiz/districts","/travel","/travel/coxs-bazar","/travel/jaflong-ratargul","/travel/kuakata","/travel/paharpur","/travel/saint-martins","/travel/sixty-dome-mosque","/travel/sonargaon","/travel/sreemangal","/travel/sundarbans"],"offline":"/offline","locales":["bn","en"]};
/* global self, caches, fetch, Response, URL, setTimeout, BUILD */
/**
 * Keeps the site usable without a connection. scripts/after-build.mjs copies this file to
 * public/sw.js after every build, with the constant BUILD in front:
 *
 *   base     folder the site is served from, such as /bangladesh-explorer, or nothing
 *   slash    "/" if the addresses of pages end with one, or nothing
 *   version  changes with every build and names the cache
 *   assets   scripts, styles, fonts and map boundaries that the saved pages need
 *   pages    paths saved for every language a visitor uses, such as "/map"
 *   offline  path of the page shown instead of one that was not saved
 *   locales  languages, the default one first
 *
 * Map tiles are not saved: OpenStreetMap does not allow bulk downloads of them. The downloadable
 * PDF and JPG files are not saved either, since the cheat-sheet pages hold the same content.
 */
const PREFIX = 'bangladesh-explorer-';
const CACHE = PREFIX + BUILD.version;
/** On a connection this slow, a saved page is better than a blank screen. */
const PATIENCE_MS = 4000;

const openCache = () => caches.open(CACHE);
const localeOf = (path) => BUILD.locales.find((l) => path === `/${l}` || path.startsWith(`/${l}/`));
/** The address of a page without the folder and the final slash: /folder/bn/map/ is /bn/map. */
const toPath = (pathname) => pathname.slice(BUILD.base.length).replace(/\/$/, '') || '/';
const toUrl = (path) => `${BUILD.base}${path}${BUILD.slash}`;
// Next.js varies its responses on headers that only matter for its own data requests.
const findPage = async (path) => (await openCache()).match(toUrl(path), { ignoreVary: true });

function isPage(response) {
  const type = response.headers.get('content-type') ?? '';
  return response.ok && !response.redirected && type.startsWith('text/html');
}

async function savePage(path) {
  const response = await fetch(toUrl(path), { cache: 'no-cache' });
  if (isPage(response)) await (await openCache()).put(toUrl(path), response);
}

/** Saves the main pages of a language. The offline page goes last: it marks the set as complete. */
async function saveLanguage(locale) {
  const marker = `/${locale}${BUILD.offline}`;
  if (await findPage(marker)) return;
  await Promise.all(BUILD.pages.map((path) => savePage(`/${locale}${path}`)));
  await savePage(marker);
}

async function savedPaths(cacheName) {
  const requests = await (await caches.open(cacheName)).keys();
  return requests.map(({ url }) => toPath(new URL(url).pathname)).filter(localeOf);
}

async function install() {
  await (await openCache()).addAll(BUILD.assets);
  // After an update, bring along the pages that this visitor had already saved.
  const older = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
  const paths = new Set((await Promise.all(older.map(savedPaths))).flat());
  await Promise.all([...paths].map(savePage));
}

async function activate() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
      .map((name) => caches.delete(name)),
  );
  await self.clients.claim();
}

/** Sent by components/offline/ServiceWorker.tsx for every page that is opened. */
async function rememberVisit({ pathname, saveData }) {
  const path = toPath(BUILD.base + pathname);
  const locale = localeOf(path);
  if (!locale) return;
  if (!(await findPage(path))) await savePage(path);
  if (!saveData) await saveLanguage(locale);
}

async function respondWithAsset(request) {
  const cache = await openCache();
  const saved = await cache.match(request, { ignoreVary: true });
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

/** The network first, so that visitors with a connection always get the current page. */
async function respondWithPage(event) {
  const path = toPath(new URL(event.request.url).pathname);
  const saved = await findPage(path);
  const fromNetwork = fetch(event.request).then(async (response) => {
    if (isPage(response)) {
      const copy = response.clone();
      event.waitUntil(openCache().then((cache) => cache.put(toUrl(path), copy)));
    }
    return response;
  });
  event.waitUntil(fromNetwork.catch(() => {}));

  try {
    if (!saved) return await fromNetwork;
    const tooSlow = new Promise((resolve) => setTimeout(resolve, PATIENCE_MS, saved));
    return await Promise.race([fromNetwork, tooSlow]);
  } catch {
    if (saved) return saved;
    for (const locale of [localeOf(path), ...BUILD.locales]) {
      const offlinePage = locale && (await findPage(`/${locale}${BUILD.offline}`));
      if (!offlinePage) continue;
      // The server sends "/" on to the default language; do the same without it.
      return path === '/' ? Response.redirect(toUrl(`/${locale}`)) : offlinePage;
    }
    return Response.error();
  }
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(activate()));
self.addEventListener('message', (event) => {
  if (event.data?.type === 'visit') event.waitUntil(rememberVisit(event.data));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== self.location.origin) return;
  if (!pathname.startsWith(`${BUILD.base}/`)) return;
  if (request.mode === 'navigate') {
    // Files such as the PDFs are left to the browser.
    if (!toPath(pathname).includes('.')) event.respondWith(respondWithPage(event));
  } else if (
    pathname.startsWith(`${BUILD.base}/_next/static/`) ||
    BUILD.assets.includes(pathname)
  ) {
    event.respondWith(respondWithAsset(request));
  }
});
