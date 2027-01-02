# Bangladesh Explorer · বাংলাদেশ এক্সপ্লোরার

An open-source, bilingual (Bangla and English) interactive map and geography platform for Bangladesh.

বাংলাদেশের মানচিত্র ও ভূগোলের উন্মুক্ত, দ্বিভাষিক প্ল্যাটফর্ম।

**[Open the site · সাইটটি দেখুন](https://munjir123.github.io/bangladesh-explorer/)**

| Home (বাংলা)                                              | Map                                             |
| --------------------------------------------------------- | ----------------------------------------------- |
| ![Home page](docs/screenshots/home.jpg)                   | ![Division details](docs/screenshots/map.jpg)   |
| **Dark mode**                                             | **Quiz**                                        |
| ![Dark mode](docs/screenshots/map-dark.jpg)               | ![Outline quiz](docs/screenshots/quiz.jpg)      |
| **District on the map**                                   | **District page**                               |
| ![District on the map](docs/screenshots/map-district.jpg) | ![District page](docs/screenshots/district.jpg) |

## What works today

- Interactive map with real boundaries: open a division to see its districts, and a district to see
  its upazilas, with shareable links
- A page for each of the 64 districts, with its map, upazilas and neighbouring districts
- Outline quizzes with score tracking: all eight divisions, or ten of the 64 districts with hints
- Bangla by default, with an English switch, Bangla numerals and dark mode
- Open data: names and codes for divisions, districts, upazilas and unions, plus GeoJSON
  outlines of divisions and districts
- **Travel cheat-sheets** for nine destinations, from Cox's Bazar to Paharpur: route, steps,
  typical fares and emergency numbers on one page, free as PDF and JPG in both languages.
- **Works offline** after the first visit, and can be installed as an app: map, quizzes, cheat-sheets and
  every other page you opened

This is version 1, a foundation. See the [roadmap](#roadmap) for what is planned.

## Getting started

You need Node.js 20.9 or newer. No API keys are required.

```bash
git clone https://github.com/munjir123/bangladesh-explorer.git
cd bangladesh-explorer
npm install
npm run dev
```

Open <http://localhost:3000>. To change the site address or GitHub links, copy `.env.example` to
`.env.local`.

| Command                 | Purpose                                   |
| ----------------------- | ----------------------------------------- |
| `npm run dev`           | Development server                        |
| `npm run build`         | Production build (`npm start` to run it)  |
| `npm run lint`          | ESLint                                    |
| `npm run typecheck`     | TypeScript                                |
| `npm run format`        | Format with Prettier                      |
| `npm run data:validate` | Check data files and translations         |
| `npm run data:import`   | Rebuild the data from its official source |

## Tech stack

Next.js 16 (App Router), TypeScript, Tailwind CSS, Leaflet with react-leaflet, next-intl, Zustand.

## Project structure

```text
app/[locale]/     Pages: home, map, explore, travel, quiz, blog
app/geojson/      Publishes data/geojson at /geojson/<file>
components/       layout/, map/, quiz/ and travel/ components
data/             Open data and its sources (see data/README.md)
i18n/             Language routing
lib/              Types, data access, geometry helpers, Zustand stores
messages/         Interface text: bn.json, en.json
public/           Cheat-sheet downloads (PDF, JPG)
scripts/          Data import, validation and cheat-sheet rendering
docs/             Screenshots
```

Places to plug in your own data or keys are marked `REPLACE` in the code, and planned features are
marked `TODO(roadmap)`.

### Offline use

`npm run build` also writes `public/sw.js` from `scripts/service-worker.js`. It saves the main pages in
the visitor's language (about 1.3 MB) unless their browser asks to save data. List new pages that should
always work offline in `scripts/after-build.mjs`. It is not active in `npm run dev`. Street
map tiles are not saved, because OpenStreetMap does not allow bulk downloads.

## Deploying

### GitHub Pages

Live at **<https://munjir123.github.io/bangladesh-explorer/>**. Every push to `main` is checked and built by
the [workflow](.github/workflows/deploy.yml), which puts the finished site on the `gh-pages` branch. Do not
edit that branch; it is overwritten each time.

In a fork, start the workflow by hand once from the Actions tab. If the site does not appear, choose
**Settings → Pages → Source → Deploy from a branch → `gh-pages`**. GitHub Pages serves plain files, built
with `STATIC_EXPORT=1`, so future features that need a server, such as accounts, will not work there.

Links made with `Link` get the `/<repository>` folder by themselves. Put `BASE_PATH` from `lib/site.ts` in
front of any other address, such as a file in `public/`.

### Vercel

**From the Vercel dashboard:** import the repository at <https://vercel.com/new>. No settings are
needed, and every push is deployed.

**With GitHub Actions:** add the secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. The
[workflow](.github/workflows/deploy.yml) explains where to find them. Use one method, not both.

If you use your own domain, set `NEXT_PUBLIC_SITE_URL` in Vercel. In a fork, also set
`NEXT_PUBLIC_GITHUB_URL`. The OpenStreetMap tiles suit light traffic; switch to a hosted tile provider in
`components/map/BangladeshMap.tsx` as the site grows.

## Roadmap

Unticked items are not built yet. Contributions are welcome.

**Maps and data**

- [x] District boundaries, with a page for each
- [ ] Upazila, union and thana boundaries, with a page for each
- [ ] District population and area figures
- [ ] Topic maps: rivers, climate, disasters, population density, air quality, traffic, railways
- [ ] 3D terrain per district (Three.js or deck.gl)
- [ ] Live weather, flood and air-quality layers
- [ ] Compare two districts, historical boundaries, river animation
- [ ] Satellite time-lapse
- [ ] Public REST API and embeddable map widget

**Learning and play**

- [ ] More quizzes: map puzzle, farthest district, daily challenge
- [ ] Explorer passport, badges and a shareable journey map
- [ ] Real-time multiplayer quiz battles
- [ ] Story mode, lesson packs, printable worksheets and classroom mode

**Travel and community**

- [x] Downloadable travel cheat-sheets (nine destinations so far)
- [ ] Downloadable 3D Atlas e-book
- [x] Offline support (PWA)
- [ ] Hidden gems, community photos and custom map skins, with moderation

**Experimental**

- [ ] AI trip planner and "ask about this place"
- [ ] AR preview and WebXR / VR atlas
- [ ] Voice-guided tours and map sonification

## Contributing

Data corrections, translations, new maps and code are all welcome. Start with
[CONTRIBUTING.md](CONTRIBUTING.md).

## License

Code is released under the [MIT licence](LICENSE). Data keeps its own licence: boundaries are from the
Bangladesh Bureau of Statistics and UN OCHA under CC BY 3.0 IGO. See [data/README.md](data/README.md).
Background map © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
