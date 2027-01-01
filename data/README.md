# Open data

Everything here is free to reuse. The running site also serves the boundaries at
`/geojson/divisions.geojson` and `/geojson/districts.geojson`, with CORS enabled.

| File                        | Contents                                    | Records |
| --------------------------- | ------------------------------------------- | ------- |
| `divisions.json`            | Divisions (বিভাগ)                           | 8       |
| `districts.json`            | Districts (জেলা)                            | 64      |
| `upazilas.json`             | Upazilas (উপজেলা)                           | 497     |
| `unions.json`               | Unions (ইউনিয়ন)                            | 4,541   |
| `thanas.json`               | Metropolitan thanas (থানা), **still empty** | 0       |
| `division-stats.json`       | Population and area per division            | 8       |
| `geojson/divisions.geojson` | Division outlines, simplified for the web   | 8       |
| `geojson/districts.geojson` | District outlines, simplified for the web   | 64      |

The record format is described in [`lib/types.ts`](../lib/types.ts). `id` equals the BBS geocode,
except for 2 upazilas and 151 unions in the source that have no code yet; theirs start with
`unassigned-`, and `code` is `null`.

## Sources and licences

- **Boundaries and geocodes:** Bangladesh Bureau of Statistics (BBS), published by UN OCHA as
  [COD-AB Bangladesh](https://data.humdata.org/dataset/cod-ab-bgd),
  [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Changes made here: outlines
  simplified, islets under 1 km² removed, districts merged into divisions, current spellings used. **Credit BBS and UN OCHA
  if you reuse them.**
- **Bangla names and the combined tables:**
  [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode), MIT, © 2014 Nuhil Mehdy.
- **Population:** BBS Population and Housing Census 2022, preliminary count (total 165,158,616).
  The later adjusted count is higher (about 169.8 million). Treat both population and area as sample
  values, and check them against the BBS national report before citing them.

The outlines are for learning and general reference. They are not survey-grade and do not express a
position on any boundary.

## Travel cheat-sheets

`travel/*.json` holds the routes, fares and tips, and `travel/emergency.json` the phone numbers.
Each file lists its sources. Prices were collected from search results of news and travel sites, not
from operators or an official fare table, so treat them as estimates. Corrections are very welcome.

## Updating

`npm run data:import` rebuilds the unit tables and outlines from a pinned upstream version, and
`npm run data:validate` checks them. The import overwrites manual edits to those files, so send
lasting name corrections upstream as well.
