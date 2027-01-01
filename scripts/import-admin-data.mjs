/**
 * Regenerates everything in /data from a pinned upstream snapshot.
 *
 *   npm run data:import
 *
 * Upstream: https://github.com/nuhil/bangladesh-geocode, which republishes the
 * official BBS / UN OCHA "COD-AB" boundaries (CC BY 3.0 IGO) with BBS geocodes
 * and Bangla names (MIT).
 *
 * WHERE TO GET OTHER / NEWER BOUNDARY DATA
 *   - Humanitarian Data Exchange: https://data.humdata.org/dataset/cod-ab-bgd
 *     (official, levels 0-4, CC BY-IGO; the best choice for upazila and union polygons)
 *   - geoBoundaries: https://www.geoboundaries.org (levels 0-4, open licences)
 *   - GADM: https://gadm.org (free for academic / non-commercial use only, and
 *     redistribution is NOT allowed, so do not commit GADM files to this repo)
 *
 * To update, change UPSTREAM_COMMIT, run the script, then `npm run data:validate`.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UPSTREAM_COMMIT = 'e92dd758953482e9e2731ac370925fdacee7b2a2';
const UPSTREAM = `https://raw.githubusercontent.com/nuhil/bangladesh-geocode/${UPSTREAM_COMMIT}`;
const MAPSHAPER = 'mapshaper@0.8.41';
const DATA_DIR = fileURLToPath(new URL('../data/', import.meta.url));

/** The boundary file uses pre-2018 spellings; the name tables use the current ones. */
const CURRENT_DIVISION_NAME = { Barisal: 'Barishal', Chittagong: 'Chattogram' };

async function fetchText(path) {
  const response = await fetch(`${UPSTREAM}/${path}`);
  if (!response.ok) throw new Error(`${response.status} while fetching ${path}`);
  return response.text();
}

async function fetchTable(name) {
  const dump = JSON.parse(await fetchText(`${name}/${name}.json`));
  return dump.find((entry) => entry.type === 'table').data;
}

const byId = (a, b) => a.id.localeCompare(b.id);
const write = (file, text) => writeFileSync(join(DATA_DIR, file), text + '\n');
/** One record per line, so that corrections show up as readable one-line diffs. */
const lines = (records) => `[\n${records.map((r) => JSON.stringify(r)).join(',\n')}\n]`;

/**
 * Converts one upstream table to our AdminUnit shape (see lib/types.ts).
 * A few recently created units have no BBS code yet; they get an
 * "unassigned-..." id so that parent/child links still work.
 */
function toUnits(rows, level, parentIds, parentKey, geojsonPath) {
  const ids = new Map();
  const units = rows.map((row) => {
    const id = row.bbs_code ?? `unassigned-${level}-${row.id}`;
    ids.set(row.id, id);
    return {
      id,
      level,
      code: row.bbs_code ?? null,
      name_bn: row.bn_name,
      name_en: row.name,
      parent_id: parentIds ? parentIds.get(row[parentKey]) : null,
      geojson_path: geojsonPath,
    };
  });
  return { ids, units: units.sort(byId) };
}

const [divisionRows, districtRows, upazilaRows, unionRows, boundaries] = await Promise.all([
  fetchTable('divisions'),
  fetchTable('districts'),
  fetchTable('upazilas'),
  fetchTable('unions'),
  fetchText('geojson/districts.geojson'),
]);

const divisions = toUnits(divisionRows, 'division', null, null, '/geojson/divisions.geojson');
// TODO(roadmap: district maps): set geojson_path once per-level files exist in data/geojson.
const districts = toUnits(districtRows, 'district', divisions.ids, 'division_id', null);
const upazilas = toUnits(upazilaRows, 'upazila', districts.ids, 'district_id', null);
const unions = toUnits(unionRows, 'union', upazilas.ids, 'upazilla_id', null);

write('divisions.json', lines(divisions.units));
write('districts.json', lines(districts.units));
write('upazilas.json', lines(upazilas.units));
write('unions.json', lines(unions.units));

// Division outlines are the upstream districts merged together and simplified for the web.
const workDir = mkdtempSync(join(tmpdir(), 'bd-geo-'));
try {
  const input = join(workDir, 'districts.geojson');
  const output = join(workDir, 'divisions.geojson');
  writeFileSync(input, boundaries);
  execFileSync(
    'npx',
    // prettier-ignore
    ['-y', MAPSHAPER, input, '-clean', '-simplify', 'weighted', '12%', 'keep-shapes',
     '-dissolve', 'ADM1_EN', '-filter-islands', 'min-area=1km2', '-o', 'precision=0.0001', output],
    { stdio: ['ignore', 'ignore', 'inherit'], shell: process.platform === 'win32' },
  );
  const collection = JSON.parse(readFileSync(output, 'utf8'));
  const features = collection.features.map(({ geometry, properties }) => {
    const name = CURRENT_DIVISION_NAME[properties.ADM1_EN] ?? properties.ADM1_EN;
    const unit = divisions.units.find((division) => division.name_en === name);
    if (!unit) throw new Error(`No division record for boundary "${name}"`);
    const { id, name_bn, name_en } = unit;
    return { type: 'Feature', id, properties: { id, name_bn, name_en }, geometry };
  });
  const attribution =
    'Bangladesh Bureau of Statistics (BBS) / UN OCHA COD-AB, CC BY 3.0 IGO. Modified.';
  write(
    'geojson/divisions.geojson',
    `{"type":"FeatureCollection","attribution":${JSON.stringify(attribution)},` +
      `"features":${lines(features.sort(byId))}}`,
  );
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

console.log(
  `Imported ${divisions.units.length} divisions, ${districts.units.length} districts, ` +
    `${upazilas.units.length} upazilas, ${unions.units.length} unions.`,
);
