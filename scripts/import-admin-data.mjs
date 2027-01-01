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

/** The boundary file uses older spellings; the name tables use the current official ones. */
const CURRENT_NAME = {
  Barisal: 'Barishal',
  Bogra: 'Bogura',
  Brahamanbaria: 'Brahmanbaria',
  Chittagong: 'Chattogram',
  Comilla: 'Cumilla',
  Jessore: 'Jashore',
  Maulvibazar: 'Moulvibazar',
  Nawabganj: 'Chapainababganj',
};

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
const districts = toUnits(
  districtRows,
  'district',
  divisions.ids,
  'division_id',
  '/geojson/districts.geojson',
);
// TODO(roadmap: upazila maps): set geojson_path once these levels have files in data/geojson.
const upazilas = toUnits(upazilaRows, 'upazila', districts.ids, 'district_id', null);
const unions = toUnits(unionRows, 'union', upazilas.ids, 'upazilla_id', null);

write('divisions.json', lines(divisions.units));
write('districts.json', lines(districts.units));
write('upazilas.json', lines(upazilas.units));
write('unions.json', lines(unions.units));

/** Writes one boundary file, replacing upstream properties with our ids and names. */
function writeBoundaries(source, target, nameKey, units) {
  const { features } = JSON.parse(readFileSync(source, 'utf8'));
  const outlines = features.map(({ geometry, properties }) => {
    const name = CURRENT_NAME[properties[nameKey]] ?? properties[nameKey];
    const unit = units.find((candidate) => candidate.name_en === name);
    if (!unit) throw new Error(`No ${target} record for boundary "${name}"`);
    const { id, name_bn, name_en, parent_id } = unit;
    return { type: 'Feature', id, properties: { id, name_bn, name_en, parent_id }, geometry };
  });
  const attribution =
    'Bangladesh Bureau of Statistics (BBS) / UN OCHA COD-AB, CC BY 3.0 IGO. Modified.';
  write(
    `geojson/${target}.geojson`,
    `{"type":"FeatureCollection","attribution":${JSON.stringify(attribution)},` +
      `"features":${lines(outlines.sort(byId))}}`,
  );
}

// Districts are simplified for the web first and then merged into divisions, so that the two
// layers line up exactly and neighbouring districts share the same border points.
const workDir = mkdtempSync(join(tmpdir(), 'bd-geo-'));
try {
  const input = join(workDir, 'input.geojson');
  const districtFile = join(workDir, 'districts.geojson');
  const divisionFile = join(workDir, 'divisions.geojson');
  writeFileSync(input, boundaries);
  execFileSync(
    'npx',
    // prettier-ignore
    ['-y', MAPSHAPER, input, '-clean', '-simplify', 'weighted', '18%', 'keep-shapes',
     '-filter-islands', 'min-area=1km2', '-o', 'precision=0.0001', districtFile,
     '-dissolve', 'ADM1_EN', '-o', 'precision=0.0001', divisionFile],
    { stdio: ['ignore', 'ignore', 'inherit'], shell: process.platform === 'win32' },
  );
  writeBoundaries(districtFile, 'districts', 'ADM2_EN', districts.units);
  writeBoundaries(divisionFile, 'divisions', 'ADM1_EN', divisions.units);
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

console.log(
  `Imported ${divisions.units.length} divisions, ${districts.units.length} districts, ` +
    `${upazilas.units.length} upazilas, ${unions.units.length} unions.`,
);
