# Contributing

Thank you for helping! অবদান রাখার জন্য ধন্যবাদ! Issues and pull requests are welcome in Bangla or
English.

## Report a problem

- **Wrong name, number or boundary:** open a
  [map data correction](../../issues/new?template=map_data_correction.md), or use "Suggest a
  correction" on the map.
- **Something is broken:** open a [bug report](../../issues/new?template=bug_report.md).

Corrections need a source we can check, such as BBS, a government website or a gazette.

## Set up the project

```bash
npm install
npm run dev
```

Before opening a pull request, run the same checks as CI:

```bash
npm run data:validate && npm run format:check && npm run lint && npm run typecheck && npm run build
```

Create a branch, keep each pull request to one topic, and say where new data came from.

## Correct names or statistics

Edit the record in `data/*.json`. Each record is on its own line, so your change shows up as a
one-line diff. Do not change `id` values, because other records refer to them.

## Add a boundary layer

1. Get GeoJSON from an openly licensed source, such as
   [Humanitarian Data Exchange](https://data.humdata.org/dataset/cod-ab-bgd) or
   [geoBoundaries](https://www.geoboundaries.org/). **Do not submit GADM data:** its licence does not
   allow redistribution.
2. Simplify it. Aim for under about 300 KB per file; [mapshaper.org](https://mapshaper.org) works well.
3. Give each feature the properties `id`, `name_bn` and `name_en`, with `id` matching `data/*.json`.
4. Save it in `data/geojson/` and add the file name to `GEOJSON_FILES` in `lib/data.ts`. It is then
   served at `/geojson/<file>`.
5. Set `geojson_path` on the matching records, and add the source and licence to `data/README.md`.

## Add or update a travel cheat-sheet

1. Edit the destination's file in `data/travel`, or copy one to add a destination and list it in
   `lib/travel.ts`. Give every text in Bangla and English, name your sources, and set `collected` to
   the day you looked up the prices. If sources disagree, give a range.
   Do not add places that the authorities have closed or restricted: people share the downloads, and
   a saved file cannot warn them when the situation changes.
2. Build and start the site (`npm run build && npm start`), then run `npm run cheat-sheets` in a
   second terminal to recreate the PDF and JPG files. It needs Playwright, see
   `scripts/render-cheat-sheets.mjs`.
3. Commit the files in `public/cheat-sheets` too. `npm run data:validate` fails if they are older
   than the text. It cannot see design changes, so run step 2 after those as well.

## Translate

All interface text is in `messages/bn.json` and `messages/en.json`. Both files must have the same
keys; `npm run data:validate` checks this. Keep `{placeholders}` unchanged.

## Code style

- TypeScript strict mode, formatted with Prettier (`npm run format`).
- Put visible text in `messages/`, never in components.
- Link with `Link` from `@/i18n/navigation`, so that the language is kept.
- Read data through `lib/data.ts`, so that the JSON files can later be replaced by a database.

Contributions are released under the [MIT licence](LICENSE). Data keeps the licence of its source.
